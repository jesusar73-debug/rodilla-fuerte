// Peso muerto rumano, vista de lado (mira hacia la derecha), mancuernas en las manos.
// Técnica que respeta: rodillas suaves y casi fijas (15° → 22°), movimiento de bisagra en la cadera,
// espalda neutra (lumbar y dorsal en línea), brazos estirados y pesas sobre la mitad del pie todo el tiempo.

import { CUERPO as C, P, suma, desdeVertical, pista, ik2 } from '../geometria.js';

const TOBILLO = P(0, C.alturaTobillo);
const MEDIO_PIE = (C.punta - C.talon) / 2; // ≈ 7 cm delante del tobillo
const X_PESAS = MEDIO_PIE + 2; // la mancuerna baja vertical, sobre la mitad del pie

// s = espinilla (° adelante), k = flexión de rodilla, a = tronco (° adelante de la vertical)
const ARRIBA = { s: 5, k: 15, a: 0 };
const ABAJO = { s: -1, k: 22, a: 70 };

const mov = pista([
  { t: 0, p: ARRIBA },
  { t: 0.5, p: ARRIBA },
  { t: 3.0, p: ABAJO },
  { t: 3.4, p: ABAJO },
  { t: 5.0, p: ARRIBA },
  { t: 5.5, p: ARRIBA },
]);

export default {
  id: 'peso-muerto-rumano',
  duracion: 5.5,
  vista: { x: -62, y: -10, ancho: 150, alto: 196 },
  fases: [
    { desde: 0, hasta: 0.5, texto: 'Arriba: aprieta glúteos', tipo: 'pausa' },
    { desde: 0.5, hasta: 3.0, texto: 'Baja lento: cadera atrás', tipo: 'baja' },
    { desde: 3.0, hasta: 3.4, texto: 'Siente estirar los isquios', tipo: 'pausa' },
    { desde: 3.4, hasta: 5.0, texto: 'Sube: cadera al frente', tipo: 'sube' },
    { desde: 5.0, hasta: 5.5, texto: 'Arriba: aprieta glúteos', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'isquios', nombre: 'Isquiotibiales', seg: ['cadera', 'rodillaC'], u: [0.12, 0.9], lado: -1, grosor: 4.5 },
    { id: 'gluteos', nombre: 'Glúteos', seg: ['cadera', 'medio'], u: [-0.42, 0.42], lado: 1, grosor: 6 },
  ],
  error: { texto: 'Espalda redonda', donde: 'medio' },

  /** Postura en el segundo t. `conError` muestra la espalda redondeada. */
  pose(t, conError = false) {
    const { s, k, a } = mov(t);
    const bajada = a / ABAJO.a; // 0 arriba → 1 abajo
    // Con error: la pelvis se queda más vertical y la parte alta de la espalda se curva.
    const aL = conError ? a - 14 * bajada : a;
    const aD = conError ? a + 30 * bajada : a;

    const rodilla = suma(TOBILLO, desdeVertical(s, C.espinilla));
    const cadera = suma(rodilla, desdeVertical(-(k - s), C.muslo));
    const medio = suma(cadera, desdeVertical(aL, C.lumbar));
    const hombro = suma(medio, desdeVertical(aD, C.dorsal));
    const dirCabeza = conError ? aD + 18 * bajada : aD;
    const cuello = suma(hombro, desdeVertical(dirCabeza, C.cuello));
    const cabeza = suma(cuello, desdeVertical(dirCabeza, C.cabeza));

    // Brazo estirado: la mano queda sobre la mitad del pie, colgando bajo el hombro.
    const dx = X_PESAS - hombro.x;
    const dy = Math.sqrt(Math.max(0, C.brazoTotal ** 2 - dx * dx));
    const mano = P(X_PESAS, hombro.y - dy);
    const codo = ik2(hombro, mano, C.brazo, C.antebrazo + C.agarre, -1);
    const muneca = suma(mano, P((codo.x - mano.x) * (C.agarre / (C.antebrazo + C.agarre)), (codo.y - mano.y) * (C.agarre / (C.antebrazo + C.agarre))));

    const pie = { tobillo: TOBILLO, talon: P(-C.talon, 0), punta: P(C.punta, 0) };
    const lejos = P(-2.5, 1.2); // la pierna y el brazo del otro lado, un poco desplazados

    return {
      j: {
        cabeza,
        cuello,
        hombro,
        medio,
        cadera,
        rodillaC: rodilla,
        tobilloC: pie.tobillo,
        talonC: pie.talon,
        puntaC: pie.punta,
        rodillaL: suma(rodilla, lejos),
        tobilloL: suma(pie.tobillo, lejos),
        talonL: suma(pie.talon, P(lejos.x, 0)),
        puntaL: suma(pie.punta, P(lejos.x, 0)),
        caderaL: suma(cadera, lejos),
        hombroL: suma(hombro, lejos),
        codoC: codo,
        munecaC: muneca,
        manoC: mano,
        codoL: suma(codo, lejos),
        munecaL: suma(muneca, lejos),
        manoL: suma(mano, lejos),
      },
      props: [
        { tipo: 'mancuerna', capa: 'atras', centro: suma(mano, lejos) },
        { tipo: 'mancuerna', capa: 'frente', centro: mano },
      ],
      activos: { isquios: 0.55 + 0.45 * bajada, gluteos: 0.5 + 0.5 * (t > 3.4 && t < 5.2 ? 1 : bajada) },
    };
  },
};
