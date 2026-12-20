// Historial: lista de ejercicios y, por ejercicio, gráfica y tabla de cada sesión.

import { useDatos } from '../estado/almacen.ts';
import { CATALOGO, ficha, type Ficha } from '../estado/catalogo.ts';
import { deClave } from '../logica/fechas.ts';
import { terminadas } from '../logica/plan.ts';
import type { Serie, Sesion } from '../logica/tipos.ts';
import { enlace, ir, volver } from '../ruta.ts';
import { Grafica } from '../componentes/Grafica.tsx';
import { Atras, Aviso, Marca, Pagina } from '../componentes/ui.tsx';

const CORTA = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' });
const corta = (clave: string) => CORTA.format(deClave(clave)).replace('.', '');
const num = (v: number) => String(v).replace('.', ',');

/** Sesiones terminadas con al menos una serie hecha de este ejercicio, de la más vieja a la más nueva. */
function veces(id: string, sesiones: Sesion[]) {
  return terminadas(sesiones)
    .filter((s) => s.ejercicios[id]?.some((f) => f.hecho))
    .sort((a, b) => a.inicio - b.inicio)
    .map((s) => ({ s, filas: s.ejercicios[id].filter((f) => f.hecho) }));
}

/** Lo que se grafica: el peso más alto si lleva peso; si no, las mejores reps o segundos. */
function medida(e: Ficha, filas: Serie[]): number {
  if (e.conPeso && filas.some((f) => f.peso !== null)) return Math.max(...filas.map((f) => f.peso ?? 0));
  return Math.max(...filas.map((f) => f.valor));
}

function resumen(e: Ficha, filas: Serie[], unidad: string): string {
  const u = e.medida === 'segundos' ? ' s' : '';
  const lado = (f: Serie) => (f.lado === 'operada' ? 'op. ' : f.lado === 'sana' ? 'sana ' : '');
  return filas.map((f) => `${lado(f)}${f.peso !== null ? `${num(f.peso)} ${unidad} × ` : ''}${f.valor}${u}`).join(' · ');
}

export function Historial() {
  const { sesiones } = useDatos();
  const total = terminadas(sesiones).length;
  return (
    <Pagina>
      <Marca />
      <h1 className="text-[34px] font-extrabold">Historial</h1>
      <p className="mt-1 text-suave">
        {total === 0 ? 'Aún no terminas ninguna sesión.' : `${total} ${total === 1 ? 'sesión terminada' : 'sesiones terminadas'}.`}
      </p>
      {(['A', 'B'] as const).map((t) => (
        <section key={t} className="mt-6">
          <h2 className="text-lg font-bold">Sesión {t}</h2>
          <ul className="mt-2 grid gap-2">
            {CATALOGO.filter((e) => e.sesion === t)
              .sort((a, b) => a.orden - b.orden)
              .map((e) => {
                const v = veces(e.id, sesiones);
                const ultima = v[v.length - 1];
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => ir(enlace('historial', e.id))}
                      className="flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl bg-tarjeta px-4 py-2.5 text-left transition-transform duration-100 active:scale-[0.98]"
                    >
                      <span className="min-w-0">
                        <span className="block font-bold">{e.nombre}</span>
                        <span className="block text-sm text-suave">
                          {ultima ? `Última: ${corta(ultima.s.fecha)} · ${v.length} ${v.length === 1 ? 'vez' : 'veces'}` : 'Sin registros'}
                        </span>
                      </span>
                      <span aria-hidden className="text-2xl text-suave">›</span>
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
      <Aviso />
    </Pagina>
  );
}

export function HistorialEjercicio({ id }: { id: string }) {
  const { sesiones } = useDatos();
  const e = ficha(id);
  if (!e) return null;
  const v = veces(id, sesiones);
  const conPeso = e.conPeso && v.some(({ filas }) => filas.some((f) => f.peso !== null));
  const unidades = new Set(v.map(({ s }) => s.unidad));
  const unidad = conPeso ? [...unidades].join('/') : e.medida === 'segundos' ? 's' : 'reps';
  const nombre = conPeso ? 'Peso más alto por sesión' : e.medida === 'segundos' ? 'Mejor tiempo por sesión' : 'Mejores repeticiones por sesión';

  return (
    <Pagina conBarra={false}>
      <Atras alPulsar={() => volver('#/historial')} texto="Historial" />
      <h1 className="mt-1 text-[30px] font-extrabold">{e.nombre}</h1>
      {v.length === 0 ? (
        <p className="mt-3 text-suave">Todavía no hay series hechas de este ejercicio.</p>
      ) : (
        <>
          <div className="mt-4">
            <Grafica nombre={nombre} unidad={unidad} puntos={v.map(({ s, filas }) => ({ etiqueta: corta(s.fecha), valor: medida(e, filas) }))} />
          </div>
          <h2 className="mt-6 text-lg font-bold">Cada sesión</h2>
          <ol className="mt-2 grid gap-2" aria-label="Sesiones">
            {[...v].reverse().map(({ s, filas }) => (
              <li key={s.id} className="rounded-2xl bg-tarjeta px-4 py-3">
                <p className="font-bold">
                  {corta(s.fecha)} <span className="font-semibold text-suave">· semana {s.semana}</span>
                </p>
                <p className="num mt-0.5 text-[15px]">{resumen(e, filas, s.unidad)}</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </Pagina>
  );
}
