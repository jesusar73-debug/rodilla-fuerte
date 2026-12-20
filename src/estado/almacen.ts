// Datos de la app en localStorage. Un solo objeto; cualquier cambio se guarda al momento.

import { useSyncExternalStore } from 'react';
import { AJUSTES_INICIALES, type Datos } from '../logica/tipos.ts';

const CLAVE = 'rodilla-fuerte.datos.v1';

function cargar(): Datos {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (!crudo) return { ajustes: { ...AJUSTES_INICIALES }, sesiones: [] };
    const d = JSON.parse(crudo) as Partial<Datos>;
    return { ajustes: { ...AJUSTES_INICIALES, ...d.ajustes }, sesiones: Array.isArray(d.sesiones) ? d.sesiones : [] };
  } catch {
    return { ajustes: { ...AJUSTES_INICIALES }, sesiones: [] };
  }
}

let datos: Datos = cargar();
const oyentes = new Set<() => void>();

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch {
    // Sin almacenamiento (modo privado o lleno): la app sigue, pero no guarda.
  }
}

export function cambiar(f: (d: Datos) => Datos): void {
  datos = f(datos);
  guardar();
  for (const o of oyentes) o();
}

export function reemplazar(nuevos: Datos): void {
  cambiar(() => nuevos);
}

export function useDatos(): Datos {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => datos,
  );
}

export const leerDatos = () => datos;
