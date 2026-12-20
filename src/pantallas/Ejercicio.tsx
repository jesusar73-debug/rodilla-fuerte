// Pantalla de un ejercicio: animación, registro de series y técnica.

import { useDatos } from '../estado/almacen.ts';
import { cambiarSerie } from '../estado/acciones.ts';
import { ANIMACIONES, CATALOGO, dosis, ficha, type Ficha } from '../estado/catalogo.ts';
import { empezarDescanso, terminarDescanso } from '../estado/descanso.ts';
import { enCurso, esSemanaDeTecnica, semanaDelPrograma, ultimaVez } from '../logica/plan.ts';
import { cargaSugerida, listoParaSubir, pasoDePeso } from '../logica/progresion.ts';
import type { Ajustes, Serie, Sesion } from '../logica/tipos.ts';
import { enlace, ir, volver } from '../ruta.ts';
import { Animacion } from '../componentes/Animacion.tsx';
import { Paso } from '../componentes/Paso.tsx';
import { Atras, Pagina } from '../componentes/ui.tsx';

const otra = (p: Ajustes['pierna']) => (p === 'derecha' ? 'izquierda' : 'derecha');
const may = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function nombreLado(e: Ficha, f: Serie, pierna: Ajustes['pierna']): string {
  if (!f.lado) return '';
  const p = f.lado === 'operada' ? pierna : otra(pierna);
  if (e.porLado) return `Lado ${p === 'derecha' ? 'derecho' : 'izquierdo'}`;
  return f.lado === 'operada' ? `${may(p)} (operada)` : may(p);
}

function lineaPierna(e: Ficha, frente: boolean, pierna: Ajustes['pierna']): string | null {
  if (e.porLado) return `Empieza apoyado en el lado de tu pierna operada (${pierna}). Luego cambia de lado.`;
  if (!e.porPierna) return null;
  if (frente) return `De frente: la pierna de apoyo es la operada (${pierna}). Luego cambia.`;
  return `La pierna cercana es la que trabaja: empieza con la operada (${pierna}). Luego cambia.`;
}

function Series({ e, sesion, ajustes }: { e: Ficha; sesion: Sesion; ajustes: Ajustes }) {
  const filas = sesion.ejercicios[e.id];
  const unidadValor = e.medida === 'segundos' ? 's' : 'reps';

  const marcar = (i: number) => {
    const f = filas[i];
    cambiarSerie(sesion.id, e.id, i, { hecho: !f.hecho });
    if (f.hecho) return terminarDescanso();
    // Sin descanso entre la pierna operada y la sana de la misma serie.
    const sig = filas[i + 1];
    if (sig && f.lado === 'operada' && sig.lado === 'sana') terminarDescanso();
    else empezarDescanso();
  };

  return (
    <section className="mt-6" aria-label="Series">
      <h2 className="text-xl font-bold">Series</h2>
      <ol className="mt-3 grid gap-2.5">
        {filas.map((f, i) => {
          const n = f.lado ? Math.floor(i / 2) + 1 : i + 1;
          const lado = nombreLado(e, f, ajustes.pierna);
          return (
            <li key={i} data-serie={i} data-hecha={f.hecho || undefined} className={`rounded-2xl p-3 ${f.hecho ? 'bg-ok/12' : 'bg-tarjeta'}`}>
              <p className="mb-2 flex items-baseline justify-between gap-2 px-1 font-bold">
                <span>
                  Serie {n}
                  {lado && <span className="font-semibold text-suave"> · {lado}</span>}
                </span>
              </p>
              <div className={`grid gap-2 ${e.conPeso ? 'grid-cols-2' : 'grid-cols-1'}`}>
                {e.conPeso && (
                  <Paso
                    etiqueta={`peso serie ${n}${lado ? ` ${lado}` : ''}`}
                    valor={f.peso}
                    paso={pasoDePeso(sesion.unidad)}
                    unidad={sesion.unidad}
                    alCambiar={(v) => cambiarSerie(sesion.id, e.id, i, { peso: v })}
                  />
                )}
                <Paso
                  etiqueta={`${unidadValor} serie ${n}${lado ? ` ${lado}` : ''}`}
                  valor={f.valor}
                  paso={e.medida === 'segundos' ? 5 : 1}
                  unidad={unidadValor}
                  alCambiar={(v) => cambiarSerie(sesion.id, e.id, i, { valor: v })}
                />
              </div>
              <button
                type="button"
                aria-pressed={f.hecho}
                className={`boton mt-2 w-full ${f.hecho ? '!border-ok !bg-ok !text-sobre-ok' : ''}`}
                onClick={() => marcar(i)}
              >
                {f.hecho ? '✓ Hecha' : 'Marcar hecha'}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function Ejercicio({ id }: { id: string }) {
  const { sesiones, ajustes } = useDatos();
  const e = ficha(id);
  const def = e && ANIMACIONES[e.animacion];
  if (!e || !def) {
    return (
      <Pagina conBarra={false}>
        <Atras alPulsar={() => volver('#/')} />
        <p className="mt-4">No encontré ese ejercicio.</p>
      </Pagina>
    );
  }

  const actual = enCurso(sesiones);
  const enEsta = actual?.ejercicios[e.id] ? actual : undefined;
  const semana = actual?.semana ?? semanaDelPrograma(sesiones);
  const linea = lineaPierna(e, !!def.frente, ajustes.pierna);

  const ultimoPeso = ultimaVez(e.id, sesiones)?.find((f) => f.peso !== null)?.peso ?? null;
  const subir = listoParaSubir(e, sesiones, semana);
  const consejo = esSemanaDeTecnica(semana)
    ? 'Semana de técnica: usa carga ligera.'
    : subir
      ? e.conPeso && ultimoPeso
        ? `Listo para subir: prueba ${String(cargaSugerida(ultimoPeso, enEsta?.unidad ?? ajustes.unidad)).replace('.', ',')} ${enEsta?.unidad ?? ajustes.unidad} (+2-10 %).`
        : 'Listo para subir: pasa a la versión más difícil (por ejemplo, a una pierna).'
      : null;

  // Siguiente ejercicio de la sesión en curso.
  const orden = enEsta ? CATALOGO.filter((x) => enEsta.ejercicios[x.id]).sort((a, b) => a.orden - b.orden) : [];
  const sig = orden[orden.findIndex((x) => x.id === e.id) + 1];

  return (
    <Pagina conBarra={false}>
      <Atras alPulsar={() => volver('#/')} texto="Hoy" />
      <h1 className="mt-1 text-[30px] font-extrabold">{e.nombre}</h1>
      <p className="mt-1 font-semibold text-suave">
        Sesión {e.sesion} · {dosis(e)}
      </p>
      {linea && <p className="mt-1 text-[15px] text-suave">{linea}</p>}
      {consejo && (
        <p className={`mt-3 rounded-xl px-3.5 py-2.5 text-[15px] font-semibold ${subir ? 'bg-ok/12 text-ok' : 'bg-tarjeta'}`} data-consejo>
          {consejo}
        </p>
      )}

      <div className="mt-4">
        <Animacion def={def} />
      </div>

      {enEsta && <Series e={e} sesion={enEsta} ajustes={ajustes} />}

      <section className="mt-7" aria-label="Técnica">
        <h2 className="text-xl font-bold">Técnica</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {def.musculos.map((m) => (
            <span key={m.id} className="flex items-center gap-2 rounded-full bg-tarjeta px-3 py-1.5 text-[15px] font-semibold">
              <i className="block h-2.5 w-2.5 rounded-full bg-acento" />
              {m.nombre}
            </span>
          ))}
        </div>
        <ol className="mt-3 list-decimal pl-6 text-[17px]">
          {e.indicaciones.map((c) => (
            <li key={c} className="my-1.5">
              {c}
            </li>
          ))}
        </ol>
        {e.nota && <p className="mt-3 text-[15px] text-suave">{e.nota}</p>}
        {(e.desdeSemana || e.planB) && (
          <p className="mt-3 rounded-xl bg-tarjeta px-3.5 py-3 text-[15px] font-semibold">
            {e.desdeSemana ? `Solo desde la semana ${e.desdeSemana}. ` : ''}
            {e.planB ? `${e.planB.cuando}: ${e.planB.texto.charAt(0).toLowerCase()}${e.planB.texto.slice(1)}.` : ''}
          </p>
        )}
        {e.alternativa && <p className="mt-3 text-[15px] text-suave">Alternativa: {e.alternativa}.</p>}
        <div className="mt-3 flex gap-2.5 rounded-xl px-3.5 py-3" style={{ background: 'color-mix(in srgb, var(--error) 12%, var(--bg))' }}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden className="mt-1 shrink-0">
            <path d="M3 3l12 12M15 3L3 15" stroke="var(--error)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <p>
            <strong className="text-error">Evita:</strong> {e.errorComun}
          </p>
        </div>
      </section>

      {enEsta && (
        <button
          type="button"
          className="boton boton-prim mt-7 w-full text-lg"
          onClick={() => (sig ? ir(enlace('ejercicio', sig.id), true) : ir('#/cierre', true))}
        >
          {sig ? `Siguiente: ${ficha(sig.id)?.nombre}` : 'Terminar sesión'}
        </button>
      )}
    </Pagina>
  );
}
