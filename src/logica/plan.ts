// Qué sesión toca, en qué semana va y qué series se anotan.

import { claveDia, deClave, diasEntre, lunesDe } from './fechas.ts';
import type { Ejercicio, Lado, Serie, Sesion, TipoSesion } from './tipos.ts';

export const terminadas = (sesiones: Sesion[]) => sesiones.filter((s) => s.fin !== undefined);
export const enCurso = (sesiones: Sesion[]) => sesiones.find((s) => s.fin === undefined);

/** A y B se alternan siempre: la primera es A y luego la contraria a la última terminada. */
export function siguienteTipo(sesiones: Sesion[]): TipoSesion {
  const hechas = terminadas(sesiones);
  if (hechas.length === 0) return 'A';
  const ultima = hechas.reduce((a, b) => (b.inicio > a.inicio ? b : a));
  return ultima.tipo === 'A' ? 'B' : 'A';
}

/** Semana del programa: la semana (lunes a domingo) de la primera sesión es la 1. */
export function semanaDelPrograma(sesiones: Sesion[], hoy: Date = new Date()): number {
  if (sesiones.length === 0) return 1;
  const primera = sesiones.reduce((a, b) => (b.fecha < a.fecha ? b : a)).fecha;
  const dias = diasEntre(lunesDe(deClave(primera)), hoy);
  return Math.max(1, Math.floor(dias / 7) + 1);
}

/** Ejercicios de la sesión en orden; el nórdico solo aparece desde su semana. */
export function ejerciciosDeSesion(tipo: TipoSesion, semana: number, catalogo: Ejercicio[]): Ejercicio[] {
  return catalogo
    .filter((e) => e.sesion === tipo && (e.desdeSemana ?? 1) <= semana)
    .sort((a, b) => a.orden - b.orden);
}

export function esSemanaDeTecnica(semana: number): boolean {
  return semana <= 2;
}

/** Última vez que hizo ese ejercicio (sesión terminada más reciente que lo tenga). */
export function ultimaVez(ejId: string, sesiones: Sesion[]): Serie[] | undefined {
  const hechas = terminadas(sesiones)
    .filter((s) => s.ejercicios[ejId]?.some((x) => x.hecho))
    .sort((a, b) => b.inicio - a.inicio);
  return hechas[0]?.ejercicios[ejId];
}

/**
 * Series para anotar, ya llenas con lo de la última vez (para no usar el teclado con las manos sudadas).
 * En ejercicios por pierna o por lado, cada serie va primero con la operada y luego con la sana.
 */
export function seriesIniciales(e: Ejercicio, anterior?: Serie[]): Serie[] {
  const lados: (Lado | undefined)[] = e.porPierna || e.porLado ? ['operada', 'sana'] : [undefined];
  const filas: Serie[] = [];
  for (let i = 0; i < e.series; i++) {
    for (const lado of lados) {
      const previa = anterior?.find((x, k) => x.lado === lado && Math.floor(k / lados.length) === i) ?? anterior?.find((x) => x.lado === lado);
      filas.push({
        ...(lado ? { lado } : {}),
        peso: e.conPeso ? (previa?.peso ?? null) : null,
        valor: previa?.valor ?? e.objetivo.min,
        hecho: false,
      });
    }
  }
  return filas;
}

export function nuevaSesion(sesiones: Sesion[], catalogo: Ejercicio[], unidad: Sesion['unidad'], ahora: Date = new Date()): Sesion {
  const tipo = siguienteTipo(sesiones);
  const semana = semanaDelPrograma(sesiones, ahora);
  const ejercicios: Record<string, Serie[]> = {};
  for (const e of ejerciciosDeSesion(tipo, semana, catalogo)) ejercicios[e.id] = seriesIniciales(e, ultimaVez(e.id, sesiones));
  return { id: `s${ahora.getTime()}`, fecha: claveDia(ahora), inicio: ahora.getTime(), tipo, semana, unidad, ejercicios };
}

/** Sesión terminada más reciente, de un día anterior, sin respuesta sobre hinchazón. */
export function hinchazonPendiente(sesiones: Sesion[], hoy: Date = new Date()): Sesion | undefined {
  const hoyClave = claveDia(hoy);
  const ultima = terminadas(sesiones).sort((a, b) => b.inicio - a.inicio)[0];
  return ultima && ultima.hinchazon === undefined && ultima.fecha < hoyClave ? ultima : undefined;
}
