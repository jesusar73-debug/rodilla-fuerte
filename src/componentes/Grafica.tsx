// Gráfica de línea simple (una serie): una marca por sesión, línea de 2 px, puntos de 8 px,
// rejilla tenue y etiqueta del valor al tocar un punto. La tabla de abajo sirve de vista en texto.

import { useState } from 'react';

export interface Punto {
  etiqueta: string; // fecha corta
  valor: number;
}

const AN = 340;
const AL = 180;
const M = { izq: 40, der: 14, arr: 26, aba: 28 };

export function Grafica({ puntos, unidad, nombre }: { puntos: Punto[]; unidad: string; nombre: string }) {
  const [sel, setSel] = useState<number | null>(puntos.length - 1);
  if (puntos.length === 0) return null;

  // Escala con números redondos (pasos de 1, 2, 2,5, 5, 10…) y como mucho 5 marcas.
  const vals = puntos.map((p) => p.valor);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const enteros = vals.every(Number.isInteger);
  const paso = [0.5, 1, 2, 2.5, 5, 10, 20, 25, 50, 100].filter((k) => !enteros || Number.isInteger(k)).find((k) => (Math.ceil(max / k) - Math.floor(min / k)) * k <= k * 4) ?? 100;
  let lo = Math.max(0, Math.floor(min / paso) * paso);
  let hi = Math.ceil(max / paso) * paso;
  if (hi === lo) {
    lo = Math.max(0, lo - paso);
    hi += paso;
  }
  const w = AN - M.izq - M.der;
  const h = AL - M.arr - M.aba;
  const x = (i: number) => M.izq + (puntos.length === 1 ? w / 2 : (i / (puntos.length - 1)) * w);
  const y = (v: number) => M.arr + h - ((v - lo) / (hi - lo)) * h;
  const fmt = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');
  const lineas = Array.from({ length: Math.round((hi - lo) / paso) + 1 }, (_, i) => lo + i * paso);
  const d = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.valor).toFixed(1)}`).join('');
  const s = sel !== null && puntos[sel] ? sel : null;

  return (
    <figure className="m-0 rounded-2xl bg-tarjeta p-2">
      <svg viewBox={`0 0 ${AN} ${AL}`} className="block h-auto w-full" role="img" aria-label={`${nombre}: ${puntos.map((p) => `${p.etiqueta} ${fmt(p.valor)} ${unidad}`).join(', ')}`}>
        {lineas.map((v, i) => (
          <g key={i}>
            <line x1={M.izq} x2={AN - M.der} y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="1" />
            <text x={M.izq - 6} y={y(v) + 4} textAnchor="end" fontSize="11" fill="var(--muted)" className="num">
              {fmt(v)}
            </text>
          </g>
        ))}
        <text x={M.izq} y={AL - 8} fontSize="11" fill="var(--muted)">
          {puntos[0].etiqueta}
        </text>
        {puntos.length > 1 && (
          <text x={AN - M.der} y={AL - 8} fontSize="11" fill="var(--muted)" textAnchor="end">
            {puntos[puntos.length - 1].etiqueta}
          </text>
        )}
        <path d={d} fill="none" stroke="var(--acento)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {puntos.map((p, i) => (
          <g key={i} onClick={() => setSel(i)} style={{ cursor: 'pointer' }}>
            <circle cx={x(i)} cy={y(p.valor)} r="16" fill="transparent" />
            <circle cx={x(i)} cy={y(p.valor)} r={i === s ? 5.5 : 4} fill="var(--acento)" stroke="var(--card)" strokeWidth="2" />
          </g>
        ))}
        {s !== null && (
          <text
            x={Math.min(Math.max(x(s), M.izq + 30), AN - M.der - 30)}
            y={y(puntos[s].valor) - 11}
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="var(--ink)"
            className="num"
          >
            {fmt(puntos[s].valor)} {unidad}
          </text>
        )}
      </svg>
      <figcaption className="px-2 pb-1 text-sm text-suave">{nombre}. Toca un punto para ver su valor.</figcaption>
    </figure>
  );
}
