// Animación del ejercicio (motor SVG propio) con texto de la fase, barra de ritmo y botón para ver el error.

import { useEffect, useRef, useState } from 'react';
import { crearAnimacion } from '../anim/motor.js';
import type { DefAnimacion } from '../estado/catalogo.ts';

type Fase = DefAnimacion['fases'][number];

interface Control {
  reproducir(): void;
  pausar(): void;
  ir(seg: number): void;
  mostrarError(si: boolean): void;
  destruir(): void;
  readonly reproduciendo: boolean;
}

export function Animacion({ def }: { def: DefAnimacion }) {
  const escena = useRef<HTMLDivElement>(null);
  const aguja = useRef<HTMLDivElement>(null);
  const control = useRef<Control | null>(null);
  const [fase, setFase] = useState<Fase>(def.fases[0]);
  const [andando, setAndando] = useState(true);
  const [conError, setConError] = useState(false);

  useEffect(() => {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = crearAnimacion(escena.current!, def, {
      alCambiarFase: (f: object) => setFase(f as Fase),
      alAvanzar: (t: number) => {
        if (aguja.current) aguja.current.style.left = `calc(${((t / def.duracion) * 100).toFixed(2)}% - 2px)`;
      },
    }) as Control;
    control.current = c;
    setConError(false);
    if (quieto) {
      c.pausar();
      c.ir(def.duracion * 0.5);
      setAndando(false);
    } else setAndando(true);
    return () => {
      c.destruir();
      control.current = null;
    };
  }, [def]);

  const alternar = () => {
    const c = control.current;
    if (!c) return;
    if (c.reproduciendo) c.pausar();
    else c.reproducir();
    setAndando(c.reproduciendo);
  };
  const verError = () => {
    const si = !conError;
    setConError(si);
    control.current?.mostrarError(si);
  };

  const dur = Math.round((fase.hasta - fase.desde) * 10) / 10;
  return (
    <div className="overflow-hidden rounded-3xl bg-tarjeta">
      <div ref={escena} className="px-2.5 pt-1" data-animacion={def.id} />
      <p
        className={`flex min-h-[2.6em] items-center gap-2.5 px-4 pt-2 font-titulo text-[20px] font-bold leading-tight ${conError ? 'text-error' : ''}`}
        aria-live="polite"
      >
        <span>{conError ? `Error: ${def.error.texto.toLowerCase()}` : fase.texto}</span>
        {!conError && fase.tipo !== 'pausa' && (
          <b className="font-sans text-sm font-semibold whitespace-nowrap text-suave">{String(dur).replace('.', ',')} s</b>
        )}
      </p>
      <div className="relative mx-4 mt-2 flex h-2.5 gap-[3px]" aria-hidden>
        {def.fases.map((f, i) => (
          <span
            key={i}
            className="rounded-[5px]"
            style={{
              flex: f.hasta - f.desde,
              background: f.tipo === 'baja' ? 'color-mix(in srgb, var(--acento) 45%, var(--line))' : f.tipo === 'sube' ? 'var(--fig)' : 'var(--line)',
            }}
          />
        ))}
        <div ref={aguja} className="absolute -top-1 h-[18px] w-1 rounded-sm bg-acento shadow-[0_0_0_2px_var(--card)]" />
      </div>
      <div className="mx-4 mt-2 flex flex-wrap gap-3.5 text-sm text-suave" aria-hidden>
        <span><i className="mr-1.5 inline-block h-2 w-3.5 rounded align-middle" style={{ background: 'color-mix(in srgb, var(--acento) 45%, var(--line))' }} />Lento</span>
        <span><i className="mr-1.5 inline-block h-2 w-3.5 rounded align-middle" style={{ background: 'var(--fig)' }} />Más rápido</span>
        <span><i className="mr-1.5 inline-block h-2 w-3.5 rounded align-middle" style={{ background: 'var(--line)' }} />Pausa</span>
      </div>
      <div className="grid grid-cols-2 gap-2.5 p-4">
        <button type="button" className="boton boton-prim" onClick={alternar}>
          {andando ? 'Pausa' : 'Reproducir'}
        </button>
        <button
          type="button"
          className={`boton ${conError ? '!border-error !bg-error !text-white' : ''}`}
          aria-pressed={conError}
          onClick={verError}
        >
          {conError ? 'Ver lo correcto' : 'Ver el error'}
        </button>
      </div>
    </div>
  );
}
