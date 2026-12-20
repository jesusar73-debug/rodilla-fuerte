// Ejercicios (JSON empaquetado en la app) y sus animaciones.

import json from '../data/ejercicios.json';
import type { Ejercicio } from '../logica/tipos.ts';
import rdl from '../anim/ejercicios/peso-muerto-rumano.js';
import curl from '../anim/ejercicios/curl-deslizante.js';
import stepUp from '../anim/ejercicios/step-up.js';
import puente from '../anim/ejercicios/puente-una-pierna.js';
import talones from '../anim/ejercicios/talones-una-pierna.js';
import equilibrio from '../anim/ejercicios/equilibrio-una-pierna.js';
import sentadilla from '../anim/ejercicios/sentadilla-silla.js';
import zancada from '../anim/ejercicios/zancada-corta.js';
import plancha from '../anim/ejercicios/plancha-lateral.js';
import nordico from '../anim/ejercicios/curl-nordico.js';

/** Ficha completa: lo que usa la lógica más los textos de técnica. */
export interface Ficha extends Ejercicio {
  equipo?: string[];
  musculos?: string[];
  tempo?: string;
  indicaciones: string[];
  errorComun: string;
  nota?: string;
  alternativa?: string;
  planB?: { cuando: string; texto: string; ejercicio?: string };
}

export interface DefAnimacion {
  id: string;
  duracion: number;
  frente?: boolean;
  fases: { desde: number; hasta: number; texto: string; tipo: 'pausa' | 'baja' | 'sube' }[];
  musculos: { id: string; nombre: string }[];
  error: { texto: string; donde: string };
}

export const DATOS_EJERCICIOS = json;
export const CATALOGO = json.ejercicios as unknown as Ficha[];
export const REGLAS = json.reglas;
export const CALENTAMIENTO = json.calentamiento;

export const ANIMACIONES: Record<string, DefAnimacion> = Object.fromEntries(
  [rdl, curl, stepUp, puente, talones, equilibrio, sentadilla, zancada, plancha, nordico].map((d) => [d.id, d as unknown as DefAnimacion]),
);

export const ficha = (id: string) => CATALOGO.find((e) => e.id === id);

export function dosis(e: Ejercicio): string {
  const o = e.objetivo.min === e.objetivo.max ? `${e.objetivo.min}` : `${e.objetivo.min}-${e.objetivo.max}`;
  const u = e.medida === 'segundos' ? ' s' : '';
  const extra = e.porPierna ? ' por pierna' : e.porLado ? ' por lado' : '';
  return `${e.series} × ${o}${u}${extra}`;
}
