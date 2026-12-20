// Rutas con # (funcionan en GitHub Pages y con el botón Atrás de Android).

import { useSyncExternalStore } from 'react';

export type Ruta =
  | { p: 'hoy' }
  | { p: 'ejercicio'; id: string }
  | { p: 'cierre' }
  | { p: 'calendario' }
  | { p: 'historial' }
  | { p: 'historial-ejercicio'; id: string }
  | { p: 'ajustes' };

export function leerRuta(hash: string = location.hash): Ruta {
  const [a, b] = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  if (a === 'ejercicio' && b) return { p: 'ejercicio', id: b };
  if (a === 'historial' && b) return { p: 'historial-ejercicio', id: b };
  if (a === 'cierre' || a === 'calendario' || a === 'historial' || a === 'ajustes') return { p: a };
  return { p: 'hoy' };
}

export const enlace = (...partes: string[]) => `#/${partes.map(encodeURIComponent).join('/')}`;

/** Navega dentro de la app. Las entradas creadas aquí llevan {app:true} para que "Atrás" sepa volver. */
export function ir(hash: string, reemplazar = false): void {
  if (reemplazar) history.replaceState(history.state, '', hash);
  else history.pushState({ app: true }, '', hash);
  dispatchEvent(new HashChangeEvent('hashchange'));
}

/** Volver a la pantalla anterior si se llegó desde la app; si no (enlace directo), ir a la ruta dada. */
export function volver(alterna = '#/'): void {
  if (history.state?.app) history.back();
  else ir(alterna, true);
}

export function useRuta(): string {
  return useSyncExternalStore(
    (o) => {
      addEventListener('hashchange', o);
      return () => removeEventListener('hashchange', o);
    },
    () => location.hash,
  );
}
