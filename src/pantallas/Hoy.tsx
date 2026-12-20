// Pantalla "Hoy": qué sesión toca, calentamiento, lista de ejercicios y empezar / terminar.

import { useDatos } from '../estado/almacen.ts';
import { anotarHinchazon, descartarSesion, empezarSesion } from '../estado/acciones.ts';
import { CALENTAMIENTO, CATALOGO, dosis, ficha } from '../estado/catalogo.ts';
import { claveDia, deClave } from '../logica/fechas.ts';
import { ejerciciosDeSesion, enCurso, esSemanaDeTecnica, hinchazonPendiente, semanaDelPrograma, siguienteTipo, terminadas } from '../logica/plan.ts';
import type { Ejercicio, Sesion } from '../logica/tipos.ts';
import { enlace, ir } from '../ruta.ts';
import { Aviso, Marca, Pagina } from '../componentes/ui.tsx';

const DIA = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });
const diaBonito = (clave: string) => DIA.format(deClave(clave));

function Avance({ filas }: { filas?: Sesion['ejercicios'][string] }) {
  if (!filas) return null;
  const hechas = filas.filter((f) => f.hecho).length;
  const todo = hechas === filas.length;
  return (
    <span className={`num shrink-0 rounded-full px-2.5 py-1 text-sm font-bold ${todo ? 'bg-ok text-sobre-ok' : hechas ? 'bg-acento/15 text-acento-tinta' : 'bg-fondo text-suave'}`}>
      {todo ? '✓ Hecho' : `${hechas}/${filas.length}`}
    </span>
  );
}

function ListaEjercicios({ ejercicios, sesion }: { ejercicios: Ejercicio[]; sesion?: Sesion }) {
  return (
    <ol className="mt-3 grid gap-2.5" aria-label="Ejercicios">
      {ejercicios.map((e, i) => (
        <li key={e.id}>
          <button
            type="button"
            onClick={() => ir(enlace('ejercicio', e.id))}
            className="flex min-h-[72px] w-full items-center gap-3 rounded-2xl bg-tarjeta px-4 py-3 text-left transition-transform duration-100 active:scale-[0.98]"
          >
            <span className="num grid h-9 w-9 shrink-0 place-items-center rounded-full bg-fondo font-titulo font-extrabold">{i + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block leading-snug font-bold">{ficha(e.id)?.nombre}</span>
              <span className="block text-[15px] text-suave">{dosis(e)}</span>
            </span>
            <Avance filas={sesion?.ejercicios[e.id]} />
          </button>
        </li>
      ))}
    </ol>
  );
}

export function Hoy() {
  const { sesiones } = useDatos();
  const actual = enCurso(sesiones);
  const hoy = claveDia();
  const hechaHoy = !actual ? terminadas(sesiones).filter((s) => s.fecha === hoy).sort((a, b) => b.inicio - a.inicio)[0] : undefined;
  const pendiente = hinchazonPendiente(sesiones);

  const tipo = actual?.tipo ?? siguienteTipo(sesiones);
  const semana = actual?.semana ?? semanaDelPrograma(sesiones);
  const ejercicios = actual ? CATALOGO.filter((e) => actual.ejercicios[e.id]).sort((a, b) => a.orden - b.orden) : ejerciciosDeSesion(tipo, semana, CATALOGO);

  const totalSeries = actual ? Object.values(actual.ejercicios).flat().length : 0;
  const seriesHechas = actual ? Object.values(actual.ejercicios).flat().filter((f) => f.hecho).length : 0;

  return (
    <Pagina>
      <Marca />
      {pendiente && (
        <section className="mb-5 rounded-2xl border-2 border-acento p-4" aria-label="Pregunta de hinchazón">
          <p className="font-bold">¿Se hinchó la rodilla después de la sesión del {diaBonito(pendiente.fecha)}?</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button type="button" className="boton" onClick={() => anotarHinchazon(pendiente.id, false)}>
              No
            </button>
            <button type="button" className="boton" onClick={() => anotarHinchazon(pendiente.id, true)}>
              Sí, se hinchó
            </button>
          </div>
        </section>
      )}

      {hechaHoy ? (
        <>
          <h1 className="text-[34px] font-extrabold">Sesión {hechaHoy.tipo} hecha</h1>
          <p className="mt-2 text-suave">
            Dolor {hechaHoy.dolor}/10 · confianza en la rodilla {hechaHoy.confianza}/10. Descansa: la próxima es la sesión {siguienteTipo(sesiones)}.
          </p>
          <h2 className="mt-7 text-xl font-bold">Próxima: sesión {siguienteTipo(sesiones)}</h2>
          <ListaEjercicios ejercicios={ejerciciosDeSesion(siguienteTipo(sesiones), semanaDelPrograma(sesiones), CATALOGO)} />
        </>
      ) : (
        <>
          <div className="flex items-end justify-between gap-3">
            <h1 className="text-[40px] font-extrabold">Sesión {tipo}</h1>
            <span className="mb-1.5 shrink-0 text-[15px] font-semibold text-suave">Semana {semana}</span>
          </div>
          <p className="mt-1 text-suave">
            {esSemanaDeTecnica(semana) ? 'Semanas 1-2: carga ligera, aprende la técnica.' : 'Sube carga solo si la técnica sale limpia.'} Descanso 60-90 s.
          </p>
          {actual && (
            <p className="num mt-3 text-[15px] font-semibold" data-avance>
              {seriesHechas} de {totalSeries} series hechas
            </p>
          )}

          {!actual && (
            <section className="mt-5 rounded-2xl bg-tarjeta p-4">
              <h2 className="text-lg font-bold">Calentamiento · {CALENTAMIENTO.minutos} min</h2>
              <ul className="mt-1.5 list-disc pl-5 text-[16px]">
                {CALENTAMIENTO.pasos.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          )}

          <h2 className="mt-6 text-xl font-bold">Ejercicios</h2>
          <ListaEjercicios ejercicios={ejercicios} sesion={actual} />

          {actual ? (
            <>
              <button type="button" className="boton boton-prim mt-6 w-full text-lg" onClick={() => ir('#/cierre')}>
                Terminar sesión
              </button>
              <button
                type="button"
                className="mt-3 min-h-12 w-full rounded-xl text-[15px] font-semibold text-suave active:bg-linea"
                onClick={() => confirm('¿Descartar esta sesión? Se borran las series anotadas hoy.') && descartarSesion(actual.id)}
              >
                Descartar sesión
              </button>
            </>
          ) : (
            <button type="button" className="boton boton-acento mt-6 w-full text-lg" onClick={empezarSesion}>
              Empezar sesión {tipo}
            </button>
          )}
        </>
      )}
      <Aviso />
    </Pagina>
  );
}
