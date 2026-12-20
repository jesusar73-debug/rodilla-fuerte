// Fechas en hora LOCAL del teléfono. Nunca toISOString(): en Florida (UTC-5) una sesión de noche caería al día siguiente.

export function claveDia(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dia}`;
}

export function deClave(clave: string): Date {
  const [y, m, d] = clave.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function sumarDias(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

/** Lunes de la semana de esa fecha (la semana empieza en lunes). */
export function lunesDe(d: Date): Date {
  return sumarDias(d, -((d.getDay() + 6) % 7));
}

/** Días enteros entre dos fechas locales (ignora horas y cambios de horario). */
export function diasEntre(a: Date, b: Date): number {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / 86_400_000);
}
