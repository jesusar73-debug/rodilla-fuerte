// Primer uso: pierna operada, unidad y aviso. Estos datos solo se guardan en el teléfono.

import { useState } from 'react';
import { cambiar } from '../estado/almacen.ts';
import { REGLAS } from '../estado/catalogo.ts';
import type { Pierna, Unidad } from '../logica/tipos.ts';
import { Marca, Pagina, Segmentos } from '../componentes/ui.tsx';

export function Bienvenida() {
  const [pierna, setPierna] = useState<Pierna>('derecha');
  const [unidad, setUnidad] = useState<Unidad>('lb');

  return (
    <Pagina conBarra={false}>
      <Marca />
      <h1 className="mt-2 text-[40px] font-extrabold">Tu rutina de rodilla</h1>
      <p className="mt-3 text-suave">
        3 días por semana, 20-25 min. Alterna la sesión A y la B, anota tus series y mira cada ejercicio animado.
      </p>

      <h2 className="mt-8 text-xl font-bold">¿Qué rodilla operaron?</h2>
      <p className="mb-3 text-sm text-suave">Esa pierna trabaja primero en los ejercicios a una pierna.</p>
      <Segmentos nombre="Pierna operada" valor={pierna} alCambiar={setPierna} opciones={[{ valor: 'derecha', texto: 'Derecha' }, { valor: 'izquierda', texto: 'Izquierda' }]} />

      <h2 className="mt-7 mb-3 text-xl font-bold">Peso en</h2>
      <Segmentos nombre="Unidad de peso" valor={unidad} alCambiar={setUnidad} opciones={[{ valor: 'lb', texto: 'Libras (lb)' }, { valor: 'kg', texto: 'Kilos (kg)' }]} />

      <div className="mt-8 rounded-2xl bg-tarjeta p-4">
        <p className="font-semibold">Antes de empezar</p>
        <p className="mt-1 text-[15px]">{REGLAS.aviso}</p>
        <p className="mt-2 text-[15px] text-suave">{REGLAS.dolor.texto}</p>
        <p className="mt-2 text-[15px] text-suave">Tus datos se quedan en este teléfono. Puedes sacar una copia en Ajustes.</p>
      </div>

      <button
        type="button"
        className="boton boton-acento mt-6 w-full text-lg"
        onClick={() => cambiar((d) => ({ ...d, ajustes: { ...d.ajustes, pierna, unidad, aceptado: true } }))}
      >
        Entendido, empezar
      </button>
    </Pagina>
  );
}
