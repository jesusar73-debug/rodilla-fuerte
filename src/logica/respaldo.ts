// Copia de seguridad en JSON. Formato fijo, versión 1. Los pesos van en la unidad de cada sesión (campo unidad).

import { AJUSTES_INICIALES, type Datos, type Serie, type Sesion } from './tipos.ts';

export const APP = 'rodilla-fuerte';
export const VERSION_RESPALDO = 1;

export interface Respaldo {
  app: typeof APP;
  version: number;
  exportado: string;
  ajustes: Datos['ajustes'];
  sesiones: Sesion[];
}

export function exportar(datos: Datos, ahora: Date = new Date()): string {
  const r: Respaldo = { app: APP, version: VERSION_RESPALDO, exportado: ahora.toISOString(), ajustes: datos.ajustes, sesiones: datos.sesiones };
  return JSON.stringify(r, null, 2);
}

export function nombreDeArchivo(ahora: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `rodilla-fuerte-${ahora.getFullYear()}-${p(ahora.getMonth() + 1)}-${p(ahora.getDate())}.json`;
}

const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
const esFecha = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

function serieValida(f: unknown): f is Serie {
  const s = f as Serie;
  return !!s && typeof s === 'object' && (s.peso === null || num(s.peso)) && num(s.valor) && typeof s.hecho === 'boolean' && (s.lado === undefined || s.lado === 'operada' || s.lado === 'sana');
}

function sesionValida(x: unknown): x is Sesion {
  const s = x as Sesion;
  return (
    !!s && typeof s === 'object' && typeof s.id === 'string' && esFecha(s.fecha) && num(s.inicio) && (s.fin === undefined || num(s.fin)) &&
    (s.tipo === 'A' || s.tipo === 'B') && num(s.semana) && (s.unidad === 'lb' || s.unidad === 'kg') &&
    !!s.ejercicios && typeof s.ejercicios === 'object' && Object.values(s.ejercicios).every((fs) => Array.isArray(fs) && fs.every(serieValida)) &&
    (s.dolor === undefined || num(s.dolor)) && (s.confianza === undefined || num(s.confianza)) && (s.hinchazon === undefined || typeof s.hinchazon === 'boolean')
  );
}

/** Lee una copia. Lanza un error con un mensaje en español si el archivo no sirve. */
export function importar(texto: string): Datos {
  let r: Partial<Respaldo>;
  try {
    r = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es una copia válida (no es JSON).');
  }
  if (!r || r.app !== APP) throw new Error('Este archivo no es una copia de Rodilla fuerte.');
  if (r.version !== VERSION_RESPALDO) throw new Error(`Copia de una versión que esta app no conoce (${String(r.version)}).`);
  if (!Array.isArray(r.sesiones) || !r.sesiones.every(sesionValida)) throw new Error('La copia tiene sesiones dañadas. No se cambió nada.');
  const a = (r.ajustes ?? {}) as Partial<Datos['ajustes']>;
  return {
    ajustes: {
      pierna: a.pierna === 'izquierda' ? 'izquierda' : 'derecha',
      unidad: a.unidad === 'kg' ? 'kg' : 'lb',
      tema: a.tema === 'claro' || a.tema === 'oscuro' ? a.tema : AJUSTES_INICIALES.tema,
      sonido: a.sonido !== false,
      aceptado: true,
    },
    sesiones: r.sesiones,
  };
}
