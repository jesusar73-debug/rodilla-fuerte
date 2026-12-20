// Aviso al terminar el descanso: vibración + pitido corto.
// Chrome en Android solo deja sonar audio después de un toque del usuario, así que el
// sonido se "prepara" al tocar (Marcar hecha, Probar aviso) y suena después.
// La vibración la puede bloquear el teléfono (modo silencio, ajustes de vibración).

import { leerDatos } from './almacen.ts';

let ctx: AudioContext | null = null;

/** Llamar dentro de un toque del usuario. */
export function prepararSonido(): void {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function pitar(): void {
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.02;
  // Dos pitidos cortos y agudos, se oyen en un gimnasio sin asustar.
  for (const [inicio, freq] of [
    [0, 880],
    [0.22, 1175],
  ] as const) {
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    vol.gain.setValueAtTime(0.0001, t0 + inicio);
    vol.gain.exponentialRampToValueAtTime(0.5, t0 + inicio + 0.02);
    vol.gain.exponentialRampToValueAtTime(0.0001, t0 + inicio + 0.18);
    osc.connect(vol).connect(ctx.destination);
    osc.start(t0 + inicio);
    osc.stop(t0 + inicio + 0.2);
  }
}

/** Devuelve si el navegador aceptó vibrar (no garantiza que el teléfono lo haga). */
export function avisarFin(): boolean {
  if (leerDatos().ajustes.sonido) pitar();
  return navigator.vibrate?.([300, 120, 300]) ?? false;
}
