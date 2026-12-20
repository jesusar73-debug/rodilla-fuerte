// Zancada estática de rango corto, vista de lado (mira a la derecha).
// Pierna operada (cercana) adelante; la otra atrás, apoyada en la bola del pie.
// Técnica: tronco recto, baja vertical hasta ~75° de rodilla adelante (rango corto; nunca más de 90°),
// la rodilla de atrás queda lejos del piso. Baja en 2 s, sube en 1,5 s.
// Con error: baja de golpe y la rodilla de atrás golpea el piso.

import { CUERPO as C, P, suma, desdeVertical, pista, ik2, piePlano, pieSobreBola } from '../geometria.js';

const X_CADERA = -18;
const TOBILLO_ADELANTE = P(12, C.alturaTobillo);
const PIE_ATRAS = pieSobreBola(P(-58, 0), 55);

const ARRIBA = { y: 87 };
const ABAJO = { y: 68.3 };
const GOLPE = { y: 49.2 }; // la rodilla de atrás llega al piso

const correcto = pista([
  { t: 0, p: ARRIBA },
  { t: 0.4, p: ARRIBA },
  { t: 2.4, p: ABAJO },
  { t: 2.8, p: ABAJO },
  { t: 4.3, p: ARRIBA },
  { t: 5.0, p: ARRIBA },
]);

const deGolpe = pista([
  { t: 0, p: ARRIBA },
  { t: 0.4, p: ARRIBA },
  { t: 0.9, p: GOLPE },
  { t: 1.8, p: GOLPE },
  { t: 3.3, p: ARRIBA },
  { t: 5.0, p: ARRIBA },
]);

export default {
  id: 'zancada-corta',
  duracion: 5.0,
  vista: { x: -86, y: -8, ancho: 150, alto: 196 },
  pierna: 'cerca',
  fases: [
    { desde: 0, hasta: 0.4, texto: 'Pies separados, tronco recto', tipo: 'pausa' },
    { desde: 0.4, hasta: 2.4, texto: 'Baja vertical, lento', tipo: 'baja' },
    { desde: 2.4, hasta: 2.8, texto: 'Rango corto: la rodilla de atrás no toca', tipo: 'pausa' },
    { desde: 2.8, hasta: 4.3, texto: 'Sube empujando con la pierna de adelante', tipo: 'sube' },
    { desde: 4.3, hasta: 5.0, texto: 'Rodilla de adelante sobre el pie', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'cuadriceps', nombre: 'Cuádriceps', seg: ['cadera', 'rodillaC'], u: [0.12, 0.88], lado: 1, grosor: 4.5 },
    { id: 'gluteos', nombre: 'Glúteos', seg: ['cadera', 'medio'], u: [-0.42, 0.42], lado: 1, grosor: 6 },
  ],
  error: { texto: 'La rodilla de atrás golpea el piso', donde: 'rodillaL' },

  pose(t, conError = false) {
    const { y } = (conError ? deGolpe : correcto)(t);
    const a = 4;
    const cadera = P(X_CADERA, y);
    const caderaL = suma(cadera, P(-2.5, 1.2));
    const rodillaC = ik2(cadera, TOBILLO_ADELANTE, C.muslo, C.espinilla, 1);
    const rodillaL = ik2(caderaL, PIE_ATRAS.tobillo, C.muslo, C.espinilla, 1);
    const pieC = piePlano(TOBILLO_ADELANTE, 0);

    const medio = suma(cadera, desdeVertical(a, C.lumbar));
    const hombro = suma(medio, desdeVertical(a, C.dorsal));
    const cuello = suma(hombro, desdeVertical(a, C.cuello));
    const cabeza = suma(cuello, desdeVertical(a, C.cabeza));

    // Brazos colgando con mancuernas a los lados.
    const mano = suma(hombro, P(3, -C.brazoTotal + 0.5));
    const codo = ik2(hombro, mano, C.brazo, C.antebrazo + C.agarre, -1);
    const muneca = suma(mano, P((codo.x - mano.x) * 0.24, (codo.y - mano.y) * 0.24));
    const lejos = P(-2.5, 1.2);
    const baja = (ARRIBA.y - y) / (ARRIBA.y - ABAJO.y);

    return {
      j: {
        cabeza, cuello, hombro, medio, cadera,
        rodillaC, tobilloC: pieC.tobillo, talonC: pieC.talon, puntaC: pieC.punta,
        caderaL, rodillaL, tobilloL: PIE_ATRAS.tobillo, talonL: PIE_ATRAS.talon, bolaL: PIE_ATRAS.bola, puntaL: PIE_ATRAS.punta,
        codoC: codo, munecaC: muneca, manoC: mano,
        hombroL: suma(hombro, lejos), codoL: suma(codo, lejos), munecaL: suma(muneca, lejos), manoL: suma(mano, lejos),
      },
      props: [
        { tipo: 'mancuerna', capa: 'atras', centro: suma(mano, lejos) },
        { tipo: 'mancuerna', capa: 'frente', centro: mano },
      ],
      activos: { cuadriceps: conError ? 0.3 : 0.5 + 0.5 * baja, gluteos: conError ? 0.3 : 0.45 + 0.55 * baja },
    };
  },
};

export { GOLPE };
