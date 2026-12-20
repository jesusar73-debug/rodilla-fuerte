// Calendario mensual de días entrenados y racha semanal.

import { useState } from 'react';
import { useDatos } from '../estado/almacen.ts';
import { META_SEMANAL, celdasDelMes, diasEntrenados, rachaSemanal, sesionesEstaSemana } from '../logica/calendario.ts';
import { claveDia } from '../logica/fechas.ts';
import { Aviso, Marca, Pagina } from '../componentes/ui.tsx';

const DIAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MES = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' });

export function Calendario() {
  const { sesiones } = useDatos();
  const hoy = new Date();
  const [cursor, setCursor] = useState(() => new Date(hoy.getFullYear(), hoy.getMonth(), 1));
  const dias = diasEntrenados(sesiones);
  const racha = rachaSemanal(sesiones, hoy);
  const semana = sesionesEstaSemana(sesiones, hoy);
  const hoyClave = claveDia(hoy);

  const celdas = celdasDelMes(cursor.getFullYear(), cursor.getMonth());
  const crudo = MES.format(cursor);
  const titulo = crudo.charAt(0).toUpperCase() + crudo.slice(1);
  const mover = (n: number) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));
  const enMes = [...dias.keys()].filter((k) => k.startsWith(claveDia(cursor).slice(0, 7))).length;

  return (
    <Pagina>
      <Marca />
      <h1 className="text-[34px] font-extrabold">Calendario</h1>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-tarjeta p-4">
          <p className="num font-titulo text-[34px] leading-none font-extrabold" data-racha={racha}>
            {racha}
          </p>
          <p className="mt-1 text-[15px] font-semibold text-suave">{racha === 1 ? 'semana seguida' : 'semanas seguidas'} con 3 sesiones</p>
        </div>
        <div className="rounded-2xl bg-tarjeta p-4">
          <p className="num font-titulo text-[34px] leading-none font-extrabold" data-semana={semana}>
            {Math.min(semana, 9)}/{META_SEMANAL}
          </p>
          <p className="mt-1 text-[15px] font-semibold text-suave">sesiones esta semana</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-tarjeta p-3">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" onClick={() => mover(-1)} aria-label="Mes anterior" className="h-12 w-12 rounded-xl text-2xl text-suave active:bg-linea">
            ‹
          </button>
          <p className="font-bold">{titulo}</p>
          <button type="button" onClick={() => mover(1)} aria-label="Mes siguiente" className="h-12 w-12 rounded-xl text-2xl text-suave active:bg-linea">
            ›
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-suave" aria-hidden>
          {DIAS.map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <ol className="mt-1 grid grid-cols-7 gap-1" aria-label={titulo}>
          {celdas.map((d, i) => {
            if (!d) return <li key={`h${i}`} />;
            const k = claveDia(d);
            const tipos = dias.get(k);
            const esHoy = k === hoyClave;
            return (
              <li
                key={k}
                data-dia={k}
                data-hecho={tipos ? tipos.join('') : undefined}
                aria-label={`${d.getDate()}${tipos ? `, sesión ${tipos.join(' y ')}` : ''}${esHoy ? ' (hoy)' : ''}`}
                className={`num relative flex aspect-square flex-col items-center justify-center rounded-full text-[15px] ${tipos ? 'bg-acento font-bold text-white' : ''} ${esHoy ? 'shadow-[inset_0_0_0_2px_var(--ink)]' : ''}`}
              >
                {d.getDate()}
                {tipos && <span className="-mt-1 text-[10px] leading-none font-bold opacity-90">{tipos.join('')}</span>}
              </li>
            );
          })}
        </ol>
        <p className="mt-3 px-1 text-sm text-suave">
          {enMes} {enMes === 1 ? 'día entrenado' : 'días entrenados'} en {crudo.split(' ')[0]}. En naranja, con la sesión (A o B).
        </p>
      </div>
      <Aviso />
    </Pagina>
  );
}
