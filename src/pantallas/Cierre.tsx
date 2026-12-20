// Al terminar: dolor y confianza en la rodilla (0-10). La hinchazón se pregunta al día siguiente en "Hoy".

import { useEffect, useState } from 'react';
import { useDatos } from '../estado/almacen.ts';
import { terminarSesion } from '../estado/acciones.ts';
import { REGLAS } from '../estado/catalogo.ts';
import { terminarDescanso } from '../estado/descanso.ts';
import { enCurso } from '../logica/plan.ts';
import { ir, volver } from '../ruta.ts';
import { Atras, Escala, Pagina } from '../componentes/ui.tsx';

export function Cierre() {
  const { sesiones } = useDatos();
  const actual = enCurso(sesiones);
  const [dolor, setDolor] = useState<number>();
  const [confianza, setConfianza] = useState<number>();
  // En la encuesta final el descanso solo estorba.
  useEffect(() => {
    terminarDescanso();
  }, []);

  if (!actual) {
    return (
      <Pagina conBarra={false}>
        <Atras alPulsar={() => ir('#/', true)} texto="Hoy" />
        <p className="mt-4">No hay una sesión en curso.</p>
      </Pagina>
    );
  }

  const filas = Object.values(actual.ejercicios).flat();
  const hechas = filas.filter((f) => f.hecho).length;
  const max = REGLAS.dolor.maxDurante;

  return (
    <Pagina conBarra={false}>
      <Atras alPulsar={() => volver('#/')} />
      <h1 className="mt-1 text-[32px] font-extrabold">Terminar sesión {actual.tipo}</h1>
      <p className="num mt-1 text-suave">
        {hechas} de {filas.length} series hechas.
      </p>

      <h2 className="mt-7 text-xl font-bold">Dolor durante la sesión</h2>
      <p className="mb-3 text-[15px] text-suave">0 = nada, 10 = el peor. Hasta {max}/10 está bien si se calma en 24 h sin hinchazón.</p>
      <Escala nombre="Dolor" valor={dolor} alCambiar={setDolor} malo={(v) => v > max} />
      {dolor !== undefined && dolor > max && (
        <p className="mt-3 rounded-xl bg-error/12 px-3.5 py-3 text-[15px] font-semibold" role="note">
          Más de {max}/10: la próxima vez baja la carga o el rango. Si se repite o la rodilla se hincha, consulta a tu ortopedista o fisioterapeuta.
        </p>
      )}

      <h2 className="mt-7 text-xl font-bold">Confianza en la rodilla</h2>
      <p className="mb-3 text-[15px] text-suave">0 = ninguna, 10 = total.</p>
      <Escala nombre="Confianza" valor={confianza} alCambiar={setConfianza} />

      <button
        type="button"
        className="boton boton-acento mt-8 w-full text-lg"
        disabled={dolor === undefined || confianza === undefined}
        onClick={() => {
          terminarSesion(actual.id, dolor!, confianza!);
          terminarDescanso();
          ir('#/', true);
        }}
      >
        Guardar y terminar
      </button>
      <p className="mt-3 text-center text-sm text-suave">Mañana te preguntaré si la rodilla se hinchó.</p>
    </Pagina>
  );
}
