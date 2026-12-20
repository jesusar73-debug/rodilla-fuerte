// Número con botones grandes − y + (para no usar el teclado con las manos sudadas).

import { useEffect, useState } from 'react';

interface Props {
  etiqueta: string;
  valor: number | null;
  paso: number;
  min?: number;
  unidad?: string;
  alCambiar: (v: number) => void;
  desactivado?: boolean;
}

const mostrar = (v: number | null) => (v === null ? '' : String(v).replace('.', ','));

export function Paso({ etiqueta, valor, paso, min = 0, unidad, alCambiar, desactivado }: Props) {
  const [texto, setTexto] = useState(mostrar(valor));
  useEffect(() => {
    setTexto(mostrar(valor));
  }, [valor]);

  const fijar = (v: number) => alCambiar(Math.max(min, Math.round(v * 100) / 100));
  const confirmar = () => {
    const v = Number(texto.replace(',', '.'));
    if (texto.trim() !== '' && Number.isFinite(v)) fijar(v);
    else setTexto(mostrar(valor));
  };

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        className="boton !min-h-12 h-12 w-12 shrink-0 !rounded-xl !px-0 text-2xl"
        aria-label={`Menos ${etiqueta}`}
        disabled={desactivado}
        onClick={() => fijar((valor ?? 0) - paso)}
      >
        −
      </button>
      <label className="flex min-w-0 flex-1 flex-col items-center">
        <span className="sr-only">{etiqueta}</span>
        <input
          className="num w-full min-w-0 bg-transparent text-center text-[22px] font-bold outline-none"
          inputMode="decimal"
          enterKeyHint="done"
          value={texto}
          placeholder="0"
          disabled={desactivado}
          aria-label={etiqueta}
          onChange={(e) => setTexto(e.target.value)}
          onBlur={confirmar}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
        {unidad && <span className="-mt-1 text-xs font-semibold text-suave">{unidad}</span>}
      </label>
      <button
        type="button"
        className="boton !min-h-12 h-12 w-12 shrink-0 !rounded-xl !px-0 text-2xl"
        aria-label={`Más ${etiqueta}`}
        disabled={desactivado}
        onClick={() => fijar((valor ?? 0) + paso)}
      >
        +
      </button>
    </div>
  );
}
