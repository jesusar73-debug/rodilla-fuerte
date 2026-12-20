// Barra de descanso fija abajo: cuenta regresiva grande, +15 s y saltar. Vibra y pita al terminar.

import { useEffect, useRef, useState } from 'react';
import { avisarFin } from '../estado/aviso.ts';
import { DESCANSO_SEG, sumarDescanso, terminarDescanso, useFinDescanso } from '../estado/descanso.ts';

export function Descanso({ sobreBarra = false }: { sobreBarra?: boolean }) {
  const fin = useFinDescanso();
  const [ahora, setAhora] = useState(() => Date.now());
  const vibro = useRef(false);

  useEffect(() => {
    if (fin === null) return;
    vibro.current = false;
    setAhora(Date.now());
    const id = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(id);
  }, [fin]);

  const quedan = fin === null ? 0 : Math.max(0, Math.ceil((fin - ahora) / 1000));
  const listo = fin !== null && quedan === 0;
  useEffect(() => {
    if (listo && !vibro.current) {
      vibro.current = true;
      avisarFin();
    }
    if (!listo) return;
    const id = setTimeout(terminarDescanso, 20_000); // se cierra solo a los 20 s de terminar
    return () => clearTimeout(id);
  }, [listo]);

  if (fin === null) return null;
  const mm = Math.floor(quedan / 60);
  const ss = String(quedan % 60).padStart(2, '0');
  const avance = Math.min(1, 1 - quedan / DESCANSO_SEG);

  return (
    <>
      {/* Espacio en la página para que la barra no tape lo último (botones, aviso). */}
      <div aria-hidden className="h-[120px]" />
      <div
      role="timer"
      aria-label="Descanso"
      className={`fixed inset-x-0 z-30 border-t-2 border-linea bg-fondo px-4 pt-3 ${sobreBarra ? 'bottom-[calc(64px+env(safe-area-inset-bottom,0px))] pb-3' : 'bottom-0 pb-[calc(12px+env(safe-area-inset-bottom,0px))]'}`}
    >
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-suave">{listo ? '¡Listo! Siguiente serie' : 'Descanso (60-90 s)'}</p>
          <p className={`num font-titulo text-[40px] leading-none font-extrabold ${listo ? 'text-ok' : ''}`} data-descanso={quedan}>
            {mm}:{ss}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded bg-linea">
            <div className="h-full bg-acento" style={{ width: `${(avance * 100).toFixed(1)}%` }} />
          </div>
        </div>
        {!listo && (
          <button type="button" className="boton w-[72px] !px-0" onClick={() => sumarDescanso(15)}>
            +15 s
          </button>
        )}
        <button type="button" className={`boton w-[92px] !px-0 ${listo ? 'boton-prim' : ''}`} onClick={terminarDescanso}>
          {listo ? 'Cerrar' : 'Saltar'}
        </button>
      </div>
      </div>
    </>
  );
}
