// Tipos de datos de la app. Todo vive solo en el teléfono (localStorage) y en las copias JSON que él exporte.

export type TipoSesion = 'A' | 'B';
export type Pierna = 'derecha' | 'izquierda';
export type Unidad = 'lb' | 'kg';
export type Lado = 'operada' | 'sana';
export type Tema = 'auto' | 'claro' | 'oscuro';

export interface Ajustes {
  /** Pierna operada; la que trabaja primero. */
  pierna: Pierna;
  unidad: Unidad;
  tema: Tema;
  /** Pitido al terminar el descanso. */
  sonido: boolean;
  /** Aceptó el aviso de primer uso. */
  aceptado: boolean;
}

export interface Serie {
  /** Solo en ejercicios por pierna o por lado. Va primero la operada. */
  lado?: Lado;
  /** Carga en la unidad de la sesión; null si el ejercicio es sin peso. */
  peso: number | null;
  /** Repeticiones o segundos, según el ejercicio. */
  valor: number;
  hecho: boolean;
}

export interface Sesion {
  id: string;
  /** Día local AAAA-MM-DD (no UTC). */
  fecha: string;
  /** Marca de tiempo de inicio y de fin (ms). Sin fin = en curso. */
  inicio: number;
  fin?: number;
  tipo: TipoSesion;
  semana: number;
  /** Unidad en que se anotaron los pesos de esta sesión. */
  unidad: Unidad;
  ejercicios: Record<string, Serie[]>;
  /** Encuesta al terminar (0-10). */
  dolor?: number;
  confianza?: number;
  /** Se pregunta al día siguiente; undefined = aún sin respuesta. */
  hinchazon?: boolean;
}

export interface Datos {
  ajustes: Ajustes;
  sesiones: Sesion[];
}

/** Lo que la app usa del archivo de ejercicios. */
export interface Ejercicio {
  id: string;
  nombre: string;
  sesion: TipoSesion;
  orden: number;
  series: number;
  medida: 'reps' | 'segundos';
  objetivo: { min: number; max: number };
  porPierna?: boolean;
  porLado?: boolean;
  conPeso: boolean;
  desdeSemana?: number;
  animacion: string;
}

export const AJUSTES_INICIALES: Ajustes = { pierna: 'derecha', unidad: 'lb', tema: 'auto', sonido: true, aceptado: false };
