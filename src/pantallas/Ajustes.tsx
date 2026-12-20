// Ajustes: pierna operada, unidad, tema, aviso del descanso y copia de seguridad (exportar / importar JSON).

import { useRef, useState } from 'react';
import { avisarFin, prepararSonido } from '../estado/aviso.ts';
import { cambiar, leerDatos, reemplazar, useDatos } from '../estado/almacen.ts';
import { exportar, importar, nombreDeArchivo } from '../logica/respaldo.ts';
import type { Ajustes as TAjustes } from '../logica/tipos.ts';
import { Aviso, Marca, Pagina, Segmentos } from '../componentes/ui.tsx';

export function Ajustes() {
  const { ajustes, sesiones } = useDatos();
  const archivo = useRef<HTMLInputElement>(null);
  const [prueba, setPrueba] = useState<string>();
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string }>();
  const poner = <K extends keyof TAjustes>(k: K, v: TAjustes[K]) => cambiar((d) => ({ ...d, ajustes: { ...d.ajustes, [k]: v } }));

  const descargar = () => {
    const blob = new Blob([exportar(leerDatos())], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreDeArchivo();
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setMensaje({ ok: true, texto: 'Copia descargada. Guárdala en Drive o en tu correo.' });
  };

  const cargar = async (f?: File) => {
    if (!f) return;
    try {
      const nuevos = importar(await f.text());
      const n = nuevos.sesiones.length;
      if (!confirm(`¿Reemplazar tus datos por la copia? Tiene ${n} ${n === 1 ? 'sesión' : 'sesiones'}. Lo que hay ahora en el teléfono se pierde.`)) return;
      reemplazar(nuevos);
      setMensaje({ ok: true, texto: `Copia cargada: ${n} ${n === 1 ? 'sesión' : 'sesiones'}.` });
    } catch (err) {
      setMensaje({ ok: false, texto: (err as Error).message });
    } finally {
      if (archivo.current) archivo.current.value = '';
    }
  };

  return (
    <Pagina>
      <Marca />
      <h1 className="text-[34px] font-extrabold">Ajustes</h1>

      <h2 className="mt-6 mb-3 text-lg font-bold">Pierna operada</h2>
      <Segmentos nombre="Pierna operada" valor={ajustes.pierna} alCambiar={(v) => poner('pierna', v)} opciones={[{ valor: 'derecha', texto: 'Derecha' }, { valor: 'izquierda', texto: 'Izquierda' }]} />

      <h2 className="mt-6 mb-1 text-lg font-bold">Peso en</h2>
      <p className="mb-3 text-sm text-suave">Las sesiones ya hechas se quedan en su unidad.</p>
      <Segmentos nombre="Unidad de peso" valor={ajustes.unidad} alCambiar={(v) => poner('unidad', v)} opciones={[{ valor: 'lb', texto: 'Libras (lb)' }, { valor: 'kg', texto: 'Kilos (kg)' }]} />

      <h2 className="mt-6 mb-3 text-lg font-bold">Apariencia</h2>
      <Segmentos
        nombre="Apariencia"
        valor={ajustes.tema}
        alCambiar={(v) => poner('tema', v)}
        opciones={[
          { valor: 'auto', texto: 'Auto' },
          { valor: 'claro', texto: 'Claro' },
          { valor: 'oscuro', texto: 'Oscuro' },
        ]}
      />

      <h2 className="mt-6 mb-1 text-lg font-bold">Aviso al terminar el descanso</h2>
      <p className="mb-3 text-sm text-suave">Siempre vibra (si el teléfono lo permite). El pitido es opcional.</p>
      <Segmentos nombre="Pitido" valor={ajustes.sonido ? 'si' : 'no'} alCambiar={(v) => poner('sonido', v === 'si')} opciones={[{ valor: 'si', texto: 'Con pitido' }, { valor: 'no', texto: 'Sin pitido' }]} />
      <button
        type="button"
        className="boton mt-2.5 w-full"
        onClick={() => {
          prepararSonido();
          const ok = avisarFin();
          setPrueba(
            ok
              ? 'Aviso enviado. Si no vibró, quita el modo silencio y revisa Ajustes del teléfono → Sonido y vibración.'
              : 'Este navegador no permite vibrar. Te queda el pitido.',
          );
        }}
      >
        Probar aviso
      </button>
      {prueba && (
        <p role="status" className="mt-2 text-[15px] text-suave">
          {prueba}
        </p>
      )}

      <h2 className="mt-8 text-lg font-bold">Copia de seguridad</h2>
      <p className="mt-1 mb-3 text-[15px] text-suave">
        Tus datos solo están en este teléfono ({sesiones.length} {sesiones.length === 1 ? 'sesión' : 'sesiones'}). Saca una copia de vez en cuando.
      </p>
      <div className="grid gap-2.5">
        <button type="button" className="boton boton-prim w-full" onClick={descargar}>
          Exportar copia (JSON)
        </button>
        <label className="toque boton w-full">
          Importar copia
          <input ref={archivo} type="file" accept="application/json,.json" className="sr-only" onChange={(e) => cargar(e.target.files?.[0])} />
        </label>
      </div>
      {mensaje && (
        <p role="status" className={`mt-3 rounded-xl px-3.5 py-3 text-[15px] font-semibold ${mensaje.ok ? 'bg-ok/12' : 'bg-error/12 text-error'}`}>
          {mensaje.texto}
        </p>
      )}

      <Aviso />
      <p className="mt-2 text-sm text-suave">Versión {__APP_VERSION__}</p>
    </Pagina>
  );
}
