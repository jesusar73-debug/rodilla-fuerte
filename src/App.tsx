import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useDatos } from './estado/almacen.ts';
import { leerRuta, useRuta } from './ruta.ts';
import { BarraPestanas } from './componentes/ui.tsx';
import { Descanso } from './componentes/Descanso.tsx';
import { Bienvenida } from './pantallas/Bienvenida.tsx';
import { Hoy } from './pantallas/Hoy.tsx';
import { Ejercicio } from './pantallas/Ejercicio.tsx';
import { Cierre } from './pantallas/Cierre.tsx';
import { Calendario } from './pantallas/Calendario.tsx';
import { Historial, HistorialEjercicio } from './pantallas/Historial.tsx';
import { Ajustes } from './pantallas/Ajustes.tsx';

const COLOR_BARRA = { claro: '#ffffff', oscuro: '#111214' };

/** Aplica el tema elegido (auto / claro / oscuro) y el color de la barra de estado. */
function useTema(tema: 'auto' | 'claro' | 'oscuro') {
  useEffect(() => {
    const raiz = document.documentElement;
    if (tema === 'auto') raiz.removeAttribute('data-tema');
    else raiz.dataset.tema = tema;
    const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
    metas.forEach((m) => {
      const esOscuro = m.media.includes('dark');
      m.content = tema === 'auto' ? (esOscuro ? COLOR_BARRA.oscuro : COLOR_BARRA.claro) : COLOR_BARRA[tema];
    });
  }, [tema]);
}

function AvisoActualizacion() {
  const {
    needRefresh: [hayNueva, setHayNueva],
    updateServiceWorker,
  } = useRegisterSW();
  if (!hayNueva) return null;
  return (
    <div role="status" className="fixed inset-x-3 top-[calc(10px+env(safe-area-inset-top,0px))] z-40 mx-auto flex max-w-xl items-center gap-2 rounded-2xl bg-tinta p-3 pl-4 text-fondo shadow-lg">
      <p className="flex-1 text-[15px] font-semibold">Hay una versión nueva.</p>
      <button type="button" className="min-h-12 rounded-xl px-3 font-semibold opacity-80" onClick={() => setHayNueva(false)}>
        Luego
      </button>
      <button type="button" className="min-h-12 rounded-xl bg-acento px-4 font-bold text-white" onClick={() => updateServiceWorker(true)}>
        Actualizar
      </button>
    </div>
  );
}

export default function App() {
  const { ajustes } = useDatos();
  const hash = useRuta();
  const ruta = leerRuta(hash);
  useTema(ajustes.tema);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [hash, ajustes.aceptado]);

  // El service worker (modo sin internet) se registra desde el primer uso, también en la bienvenida.
  if (!ajustes.aceptado)
    return (
      <>
        <Bienvenida />
        <AvisoActualizacion />
      </>
    );

  const pestana = ruta.p === 'historial-ejercicio' ? 'historial' : ruta.p;
  const conBarra = ruta.p === 'hoy' || ruta.p === 'calendario' || ruta.p === 'historial' || ruta.p === 'ajustes';
  return (
    <>
      {ruta.p === 'hoy' && <Hoy />}
      {ruta.p === 'ejercicio' && <Ejercicio id={ruta.id} />}
      {ruta.p === 'cierre' && <Cierre />}
      {ruta.p === 'calendario' && <Calendario />}
      {ruta.p === 'historial' && <Historial />}
      {ruta.p === 'historial-ejercicio' && <HistorialEjercicio id={ruta.id} />}
      {ruta.p === 'ajustes' && <Ajustes />}
      {conBarra && <BarraPestanas activa={pestana} />}
      <Descanso sobreBarra={conBarra} />
      <AvisoActualizacion />
    </>
  );
}
