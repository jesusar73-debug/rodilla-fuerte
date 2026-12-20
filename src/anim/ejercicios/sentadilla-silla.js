// Sentadilla a silla con peso (mancuerna al pecho), vista de lado (mira a la derecha).
// Técnica: cadera atrás y abajo hasta rozar la silla con la rodilla a ~90° (no más), pecho arriba,
// pies planos; baja en 2,5 s, roza sin sentarse y sube en 1,5 s.
// Con error: se deja caer sentado en la silla, se relaja y se levanta con impulso del tronco.

import { CUERPO as C, P, suma, desdeVertical, pista, ik2, piePlano } from '../geometria.js';

const TOBILLO = P(0, C.alturaTobillo);
const SILLA = { x: -12, profundidad: 42, asiento: 49, respaldo: 98 };

const ARRIBA = { s: 4, k: 8, a: 4 };
const ABAJO = { s: 22, k: 90, a: 38 };
const SENTADO = { s: 18, k: 92, a: 10 };

const correcto = pista([
  { t: 0, p: ARRIBA },
  { t: 0.4, p: ARRIBA },
  { t: 2.9, p: ABAJO },
  { t: 3.3, p: ABAJO },
  { t: 4.8, p: ARRIBA },
  { t: 5.5, p: ARRIBA },
]);

const deGolpe = pista([
  { t: 0, p: ARRIBA },
  { t: 0.4, p: ARRIBA },
  { t: 1.0, p: SENTADO },
  { t: 2.3, p: { ...SENTADO, a: 4 } },
  { t: 2.9, p: { ...SENTADO, a: 52 } },
  { t: 3.8, p: ARRIBA },
  { t: 5.5, p: ARRIBA },
]);

export default {
  id: 'sentadilla-silla',
  duracion: 5.5,
  vista: { x: -66, y: -8, ancho: 150, alto: 196 },
  fases: [
    { desde: 0, hasta: 0.4, texto: 'Pies planos, pecho arriba', tipo: 'pausa' },
    { desde: 0.4, hasta: 2.9, texto: 'Cadera atrás y abajo, lento', tipo: 'baja' },
    { desde: 2.9, hasta: 3.3, texto: 'Roza la silla (~90°), no te sientes', tipo: 'pausa' },
    { desde: 3.3, hasta: 4.8, texto: 'Sube empujando el piso', tipo: 'sube' },
    { desde: 4.8, hasta: 5.5, texto: 'Rodillas en dirección de los pies', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'cuadriceps', nombre: 'Cuádriceps', seg: ['cadera', 'rodillaC'], u: [0.12, 0.88], lado: 1, grosor: 4.5 },
    { id: 'gluteos', nombre: 'Glúteos', seg: ['cadera', 'medio'], u: [-0.42, 0.42], lado: 1, grosor: 6 },
  ],
  error: { texto: 'Te dejas caer en la silla', donde: 'cadera' },

  pose(t, conError = false) {
    const { s, k, a } = (conError ? deGolpe : correcto)(t);
    const rodilla = suma(TOBILLO, desdeVertical(s, C.espinilla));
    const cadera = suma(rodilla, desdeVertical(-(k - s), C.muslo));
    const medio = suma(cadera, desdeVertical(a, C.lumbar));
    const hombro = suma(medio, desdeVertical(a, C.dorsal));
    const cuello = suma(hombro, desdeVertical(a, C.cuello));
    const cabeza = suma(cuello, desdeVertical(a, C.cabeza));

    // Mancuerna al pecho: manos delante del pecho, codos abajo.
    const dir = desdeVertical(a, 1);
    const frente = P(dir.y, -dir.x);
    const mano = suma(hombro, suma(P(frente.x * 15, frente.y * 15), P(-dir.x * 12, -dir.y * 12)));
    const codo = ik2(hombro, mano, C.brazo, C.antebrazo + 4, -1);
    const muneca = suma(mano, P((codo.x - mano.x) * 0.13, (codo.y - mano.y) * 0.13));

    const pie = piePlano(TOBILLO, 0);
    const lejos = P(-2.5, 1.2);
    const sube = (k - ARRIBA.k) / (ABAJO.k - ARRIBA.k);

    return {
      j: {
        cabeza, cuello, hombro, medio, cadera,
        rodillaC: rodilla, tobilloC: pie.tobillo, talonC: pie.talon, puntaC: pie.punta,
        caderaL: suma(cadera, lejos), rodillaL: suma(rodilla, lejos), tobilloL: suma(pie.tobillo, lejos),
        talonL: P(pie.talon.x + lejos.x, 0), puntaL: P(pie.punta.x + lejos.x, 0),
        codoC: codo, munecaC: muneca, manoC: mano,
        hombroL: suma(hombro, lejos), codoL: suma(codo, lejos), munecaL: suma(muneca, lejos), manoL: suma(mano, lejos),
      },
      props: [
        { tipo: 'silla', capa: 'atras', ...SILLA },
        { tipo: 'goblet', capa: 'frente', centro: suma(mano, P(1, -4)) },
      ],
      activos: { cuadriceps: conError ? 0.3 : 0.5 + 0.5 * sube, gluteos: conError ? 0.3 : 0.45 + 0.55 * sube },
    };
  },
};

export { SILLA };
