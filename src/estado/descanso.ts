// Temporizador de descanso. Cuenta contra una hora de fin (no sumando intervalos), así sobrevive a la pantalla bloqueada.

import { useSyncExternalStore } from 'react';
import { prepararSonido } from './aviso.ts';

export const DESCANSO_SEG = 90;

let fin: number | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

export function empezarDescanso(seg = DESCANSO_SEG): void {
  prepararSonido(); // se llama desde el toque en "Marcar hecha"
  fin = Date.now() + seg * 1000;
  avisar();
}
export function sumarDescanso(seg: number): void {
  if (fin !== null) fin = Math.max(Date.now(), fin) + seg * 1000;
  avisar();
}
export function terminarDescanso(): void {
  fin = null;
  avisar();
}

export function useFinDescanso(): number | null {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => fin,
  );
}
