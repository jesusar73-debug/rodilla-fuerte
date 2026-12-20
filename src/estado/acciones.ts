// Cambios sobre las sesiones (empezar, anotar series, terminar, hinchazón).

import { cambiar } from './almacen.ts';
import { CATALOGO } from './catalogo.ts';
import { nuevaSesion } from '../logica/plan.ts';
import type { Serie, Sesion } from '../logica/tipos.ts';

function enSesion(id: string, f: (s: Sesion) => Sesion) {
  cambiar((d) => ({ ...d, sesiones: d.sesiones.map((s) => (s.id === id ? f(s) : s)) }));
}

export function empezarSesion(): void {
  cambiar((d) => (d.sesiones.some((s) => s.fin === undefined) ? d : { ...d, sesiones: [...d.sesiones, nuevaSesion(d.sesiones, CATALOGO, d.ajustes.unidad)] }));
}

/** Cambia una serie. Si cambia el peso, también lo pone en las series siguientes del mismo lado que aún no se hicieron. */
export function cambiarSerie(sesionId: string, ejId: string, i: number, cambio: Partial<Serie>): void {
  enSesion(sesionId, (s) => {
    const filas = s.ejercicios[ejId].map((f, k) => {
      if (k === i) return { ...f, ...cambio };
      if (cambio.peso !== undefined && k > i && !f.hecho && f.lado === s.ejercicios[ejId][i].lado) return { ...f, peso: cambio.peso };
      return f;
    });
    return { ...s, ejercicios: { ...s.ejercicios, [ejId]: filas } };
  });
}

export function terminarSesion(sesionId: string, dolor: number, confianza: number): void {
  enSesion(sesionId, (s) => ({ ...s, fin: Date.now(), dolor, confianza }));
}

export function descartarSesion(sesionId: string): void {
  cambiar((d) => ({ ...d, sesiones: d.sesiones.filter((s) => s.id !== sesionId) }));
}

export function anotarHinchazon(sesionId: string, si: boolean): void {
  enSesion(sesionId, (s) => ({ ...s, hinchazon: si }));
}
