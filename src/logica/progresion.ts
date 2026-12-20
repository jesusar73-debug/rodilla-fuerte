// Regla de progresión: 1-2 repeticiones sobre el objetivo en dos sesiones seguidas → subir carga 2-10 %
// o pasar a la versión de una pierna. Solo desde la semana 3 (semanas 1-2 = aprender técnica).

import { terminadas } from './plan.ts';
import type { Ejercicio, Sesion, Unidad } from './tipos.ts';

export const SEMANA_SUBIR_CARGA = 3;
const SESIONES_SEGUIDAS = 2;

/** ¿Cumplió el objetivo con margen (todas las series del objetivo, cada una ≥ máx + 1)? */
function superoObjetivo(e: Ejercicio, s: Sesion): boolean {
  const filas = s.ejercicios[e.id];
  if (!filas) return false;
  const lados = e.porPierna || e.porLado ? 2 : 1;
  const hechas = filas.filter((f) => f.hecho);
  return hechas.length >= e.series * lados && hechas.every((f) => f.valor >= e.objetivo.max + 1);
}

/** Las dos últimas veces que hizo el ejercicio superó el objetivo. Los de tiempo no cuentan. */
export function listoParaSubir(e: Ejercicio, sesiones: Sesion[], semana: number): boolean {
  if (e.medida !== 'reps' || semana < SEMANA_SUBIR_CARGA) return false;
  const conEste = terminadas(sesiones)
    .filter((s) => s.ejercicios[e.id]?.some((f) => f.hecho))
    .sort((a, b) => b.inicio - a.inicio)
    .slice(0, SESIONES_SEGUIDAS);
  return conEste.length === SESIONES_SEGUIDAS && conEste.every((s) => superoObjetivo(e, s));
}

/** Paso realista de mancuernas: 2,5 lb o 1 kg. */
export const pasoDePeso = (u: Unidad) => (u === 'lb' ? 2.5 : 1);

/** Nueva carga sugerida: +5 % redondeado al paso, al menos un paso y nunca más de +10 %. */
export function cargaSugerida(peso: number, unidad: Unidad): number {
  const paso = pasoDePeso(unidad);
  const meta = Math.round((peso * 1.05) / paso) * paso;
  const tope = Math.floor((peso * 1.1) / paso) * paso;
  return Math.max(peso + paso, Math.min(meta, Math.max(tope, peso + paso)));
}
