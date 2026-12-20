// Puente a una pierna, vista de lado: boca arriba, cabeza a la izquierda.
// Trabaja la pierna cercana (la operada): pie plano en el piso cerca de los glúteos.
// La otra pierna va estirada, con el muslo paralelo al de la pierna que trabaja.
// Técnica: la cadera sube hasta la línea hombro–cadera–rodilla (ni más ni menos) y se sostiene 1 s.
// Con error: arquea la zona lumbar; la cadera pasa por encima de esa línea.

import { CUERPO as C, P, suma, resta, escala, largo, pista, ik2, rad } from '../geometria.js';

const HOMBRO = P(0, 11);
const TOBILLO = P(100, C.alturaTobillo); // pie de la pierna que trabaja, plano en el piso
const Y_CADERA_PISO = 12.5;
const L1 = C.tronco + C.muslo;

/** Ángulo del tronco (sobre la horizontal) en que hombro, cadera y rodilla quedan en línea. */
function anguloArriba() {
  let lo = 0;
  let hi = 60;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    const rodilla = suma(HOMBRO, P(L1 * Math.cos(rad(m)), L1 * Math.sin(rad(m))));
    // Con el ángulo m, ¿la rodilla queda más lejos del tobillo que el largo de la espinilla?
    if (largo(resta(rodilla, TOBILLO)) > C.espinilla) hi = m;
    else lo = m;
  }
  return (lo + hi) / 2;
}
const ARRIBA = anguloArriba();
const ABAJO = (Math.asin((Y_CADERA_PISO - HOMBRO.y) / C.tronco) * 180) / Math.PI;

const mov = pista([
  { t: 0, p: { b: 0 } },
  { t: 0.4, p: { b: 0 } },
  { t: 1.6, p: { b: 1 } },
  { t: 2.6, p: { b: 1 } },
  { t: 4.4, p: { b: 0 } },
  { t: 5.0, p: { b: 0 } },
]);

export default {
  id: 'puente-una-pierna',
  duracion: 5.0,
  vista: { x: -36, y: -6, ancho: 192, alto: 106 },
  pierna: 'cerca',
  fases: [
    { desde: 0, hasta: 0.4, texto: 'Talón cerca de los glúteos', tipo: 'pausa' },
    { desde: 0.4, hasta: 1.6, texto: 'Sube la cadera apretando el glúteo', tipo: 'sube' },
    { desde: 1.6, hasta: 2.6, texto: 'Pausa 1 s, cadera nivelada', tipo: 'pausa' },
    { desde: 2.6, hasta: 4.4, texto: 'Baja lento', tipo: 'baja' },
    { desde: 4.4, hasta: 5.0, texto: 'Talón cerca de los glúteos', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'gluteos', nombre: 'Glúteos', seg: ['cadera', 'medio'], u: [-0.45, 0.45], lado: 1, grosor: 6 },
    { id: 'isquios', nombre: 'Isquiotibiales', seg: ['cadera', 'rodillaC'], u: [0.15, 0.85], lado: -1, grosor: 3.5 },
  ],
  error: { texto: 'Arqueas la zona lumbar', donde: 'medio' },

  pose(t, conError = false) {
    const { b } = mov(t);
    // Con error, la cadera sube de más (unos 12° por encima de la línea).
    const extra = conError ? 12 * b : 0;
    const ang = ABAJO + (ARRIBA - ABAJO) * b + extra;
    const cadera = suma(HOMBRO, P(C.tronco * Math.cos(rad(ang)), C.tronco * Math.sin(rad(ang))));
    const rodillaC = ik2(cadera, TOBILLO, C.muslo, C.espinilla, 1);

    // Espalda: recta, o arqueada hacia arriba con el error.
    let medio = suma(HOMBRO, escala(resta(cadera, HOMBRO), C.dorsal / C.tronco));
    if (conError) medio = suma(medio, P(0, 5 * b));

    // La otra pierna estirada, paralela al muslo que trabaja.
    const dir = escala(resta(rodillaC, cadera), 1 / C.muslo);
    const caderaL = suma(cadera, P(-3, 1.5));
    const rodillaL = suma(caderaL, escala(dir, C.muslo));
    const tobilloL = suma(rodillaL, escala(dir, C.espinilla));
    const arriba = P(-dir.y, dir.x); // perpendicular, hacia los dedos
    const talonL = suma(tobilloL, suma(escala(dir, 4), escala(arriba, -5)));
    const puntaL = suma(tobilloL, suma(escala(dir, 3), escala(arriba, 18)));

    const cabeza = P(-19, C.cabeza);
    const cuello = suma(HOMBRO, escala(resta(cabeza, HOMBRO), 0.45));
    const codo = P(30, 5);
    const muneca = P(55, 4.2);
    const mano = P(61, 4.2);

    return {
      j: {
        cabeza, cuello, hombro: HOMBRO, medio, cadera,
        rodillaC, tobilloC: TOBILLO, talonC: P(TOBILLO.x - 6, 0), puntaC: P(TOBILLO.x + 20, 0),
        caderaL, rodillaL, tobilloL, talonL, puntaL,
        hombroL: suma(HOMBRO, P(-1, 1)), codoL: suma(codo, P(-1, 1)), munecaL: suma(muneca, P(-1, 1)), manoL: suma(mano, P(-1, 1)),
        codoC: codo, munecaC: muneca, manoC: mano,
      },
      props: [],
      activos: { gluteos: conError ? 0.3 : 0.45 + 0.55 * b, isquios: 0.4 + 0.3 * b },
    };
  },
};

export { HOMBRO, ARRIBA, ABAJO };
