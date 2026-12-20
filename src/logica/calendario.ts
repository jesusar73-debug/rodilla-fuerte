// Días entrenados y racha semanal.
// Racha = semanas seguidas (lunes a domingo) con al menos 3 sesiones terminadas.
// La semana actual suma si ya llegó a 3; si no, todavía no rompe la racha hasta que termine.

import { claveDia, deClave, lunesDe, sumarDias } from './fechas.ts';
import { terminadas } from './plan.ts';
import type { Sesion, TipoSesion } from './tipos.ts';

export const META_SEMANAL = 3;

export function diasEntrenados(sesiones: Sesion[]): Map<string, TipoSesion[]> {
  const m = new Map<string, TipoSesion[]>();
  for (const s of terminadas(sesiones)) m.set(s.fecha, [...(m.get(s.fecha) ?? []), s.tipo]);
  return m;
}

function sesionesPorSemana(sesiones: Sesion[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const s of terminadas(sesiones)) {
    const k = claveDia(lunesDe(deClave(s.fecha)));
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

export function sesionesEstaSemana(sesiones: Sesion[], hoy: Date = new Date()): number {
  return sesionesPorSemana(sesiones).get(claveDia(lunesDe(hoy))) ?? 0;
}

export function rachaSemanal(sesiones: Sesion[], hoy: Date = new Date()): number {
  const porSemana = sesionesPorSemana(sesiones);
  let lunes = lunesDe(hoy);
  if ((porSemana.get(claveDia(lunes)) ?? 0) < META_SEMANAL) lunes = sumarDias(lunes, -7);
  let racha = 0;
  while ((porSemana.get(claveDia(lunes)) ?? 0) >= META_SEMANAL) {
    racha++;
    lunes = sumarDias(lunes, -7);
  }
  return racha;
}

/** Celdas de un mes con la semana empezando en lunes; null = hueco antes del día 1. */
export function celdasDelMes(anio: number, mes: number): (Date | null)[] {
  const primero = new Date(anio, mes, 1);
  const hueco = (primero.getDay() + 6) % 7;
  const dias = new Date(anio, mes + 1, 0).getDate();
  return [...Array.from({ length: hueco }, () => null), ...Array.from({ length: dias }, (_, i) => new Date(anio, mes, i + 1))];
}
