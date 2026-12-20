// Piezas comunes: barra de pestañas, encabezado con "atrás", aviso médico y selector segmentado.

import type { ReactNode } from 'react';
import { REGLAS } from '../estado/catalogo.ts';

const ICONOS: Record<string, ReactNode> = {
  hoy: <path d="M4 12h3l2-5 4 10 2-5h5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />,
  calendario: (
    <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <rect x="4" y="5.5" width="16" height="14" rx="3" />
      <path d="M4 10h16M9 3.5v4M15 3.5v4" />
    </g>
  ),
  historial: <path d="M5 19V11M10 19V6M15 19v-5M20 19V9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />,
  ajustes: (
    <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2.2" />
      <circle cx="9" cy="17" r="2.2" />
    </g>
  ),
};

const PESTANAS = [
  { id: 'hoy', texto: 'Hoy', hash: '#/' },
  { id: 'calendario', texto: 'Calendario', hash: '#/calendario' },
  { id: 'historial', texto: 'Historial', hash: '#/historial' },
  { id: 'ajustes', texto: 'Ajustes', hash: '#/ajustes' },
];

export function BarraPestanas({ activa }: { activa: string }) {
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-linea bg-fondo/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-4">
        {PESTANAS.map((p) => {
          const on = p.id === activa;
          return (
            <li key={p.id}>
              <a
                href={p.hash}
                aria-current={on ? 'page' : undefined}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 text-[13px] font-semibold transition-transform duration-100 active:scale-95 ${on ? 'text-acento-tinta' : 'text-suave'}`}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" aria-hidden>
                  {ICONOS[p.id]}
                </svg>
                {p.texto}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Pagina({ children, conBarra = true }: { children: ReactNode; conBarra?: boolean }) {
  return (
    <main
      className={`mx-auto max-w-xl px-4 pt-[calc(14px+env(safe-area-inset-top,0px))] ${conBarra ? 'pb-[calc(96px+env(safe-area-inset-bottom,0px))]' : 'pb-[calc(150px+env(safe-area-inset-bottom,0px))]'}`}
    >
      {children}
    </main>
  );
}

export function Atras({ alPulsar, texto = 'Atrás' }: { alPulsar: () => void; texto?: string }) {
  return (
    <button type="button" onClick={alPulsar} className="-ml-2 flex min-h-12 items-center gap-1 rounded-xl px-2 font-semibold text-suave active:bg-linea">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
        <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {texto}
    </button>
  );
}

export function Aviso() {
  return <p className="mt-8 border-t border-linea pt-4 text-sm text-suave">{REGLAS.aviso}</p>;
}

export function Marca() {
  return (
    <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-suave">
      <i className="block h-3 w-3 rounded-full bg-acento" />
      Rodilla fuerte
    </p>
  );
}

interface Opcion<T extends string> {
  valor: T;
  texto: string;
}
export function Segmentos<T extends string>({ nombre, opciones, valor, alCambiar }: { nombre: string; opciones: Opcion<T>[]; valor: T; alCambiar: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={nombre} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${opciones.length}, minmax(0, 1fr))` }}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="radio"
          aria-checked={o.valor === valor}
          className={`boton !px-2 ${o.valor === valor ? 'boton-prim' : ''}`}
          onClick={() => alCambiar(o.valor)}
        >
          {o.texto}
        </button>
      ))}
    </div>
  );
}

/** Escala 0-10 con botones grandes (dolor, confianza). */
export function Escala({ nombre, valor, alCambiar, malo }: { nombre: string; valor?: number; alCambiar: (v: number) => void; malo?: (v: number) => boolean }) {
  return (
    <div role="radiogroup" aria-label={nombre} className="grid grid-cols-6 gap-2">
      {Array.from({ length: 11 }, (_, v) => {
        const on = v === valor;
        const rojo = on && malo?.(v);
        return (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${v} de 10`}
            className={`boton num !min-h-[52px] !px-0 text-lg ${on ? (rojo ? '!border-error !bg-error !text-white' : 'boton-prim') : ''}`}
            onClick={() => alCambiar(v)}
          >
            {v}
          </button>
        );
      })}
    </div>
  );
}
