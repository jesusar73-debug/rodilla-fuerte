// Step-up a escalón, vista de lado (mira a la derecha). Trabaja la pierna cercana: la operada.
// Técnica: escalón de 28 cm para que la rodilla empiece a ~90°; todo el pie arriba; sube empujando con la
// pierna de arriba (la de abajo solo acompaña) y baja lento, tocando el piso suave con la pierna de abajo.
// Con error: se impulsa con la pierna de abajo (se para de puntas, empuja y el tronco se tira adelante).

import { CUERPO as C, P, suma, resta, escala, largo, mezcla, desdeVertical, pista, ik2, piePlano, pieSobreBola, pieGirado } from '../geometria.js';

const ALTO_CAJA = 28;
const CAJA = { x: 8, ancho: 52 };
const TOBILLO_ARRIBA = P(25, ALTO_CAJA + C.alturaTobillo); // pie derecho, fijo sobre el escalón
const CADERA_ABAJO = P(0, 90);
const CADERA_ARRIBA = P(TOBILLO_ARRIBA.x - 2, TOBILLO_ARRIBA.y + 85.8);
const BOLA_L = P(-2, 0); // base de los dedos del pie izquierdo cuando está en el piso

// u: 0 abajo → 1 arriba · (lx, ly): tobillo izquierdo en el aire · a: tronco
// p: 1 = pie izquierdo apoyado en el piso (tal = grados de talón levantado), 0 = en el aire
const base = { tal: 0, p: 0 };
const k = (t, u, lx, ly, a, extra = {}) => ({ t, p: { u, lx, ly, a, ...base, ...extra } });
const PISO = { tal: 0, p: 1 };

const correcto = pista([
  k(0, 0, -16, 7, 14, PISO),
  k(0.4, 0, -16, 7, 14, PISO),
  k(0.7, 0.12, -16, 9, 13, { tal: 15, p: 1 }),
  k(1.0, 0.35, -18, 36, 12),
  k(1.5, 0.8, 8, 47, 7),
  k(1.9, 1, 21, 35, 4),
  k(2.4, 1, 21, 35, 4),
  k(3.0, 0.85, 8, 47, 7),
  k(3.8, 0.45, -18, 36, 12),
  k(4.8, 0, -16, 7, 14, PISO),
  k(5.5, 0, -16, 7, 14, PISO),
]);

const conImpulso = pista([
  k(0, 0, -16, 7, 14, PISO),
  k(0.4, 0, -16, 7, 14, PISO),
  k(0.75, 0.25, -16, 7, 30, { tal: 40, p: 1 }),
  k(0.95, 0.36, -4.3, 15.5, 28, { tal: 55, p: 1 }),
  k(1.2, 0.75, -18, 38, 15),
  k(1.5, 0.97, 8, 47, 8),
  k(1.9, 1, 21, 35, 4),
  k(2.4, 1, 21, 35, 4),
  k(3.0, 0.85, 8, 47, 7),
  k(3.8, 0.45, -18, 36, 12),
  k(4.8, 0, -16, 7, 14, PISO),
  k(5.5, 0, -16, 7, 14, PISO),
]);

export default {
  id: 'step-up',
  duracion: 5.5,
  vista: { x: -52, y: -8, ancho: 146, alto: 222 },
  pierna: 'cerca',
  fases: [
    { desde: 0, hasta: 0.4, texto: 'Pie completo en el escalón', tipo: 'pausa' },
    { desde: 0.4, hasta: 1.9, texto: 'Sube empujando con la pierna de arriba', tipo: 'sube' },
    { desde: 1.9, hasta: 2.4, texto: 'Arriba, cadera estirada', tipo: 'pausa' },
    { desde: 2.4, hasta: 4.8, texto: 'Baja lento, sin dejarte caer', tipo: 'baja' },
    { desde: 4.8, hasta: 5.5, texto: 'Toca el piso suave', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'cuadriceps', nombre: 'Cuádriceps', seg: ['cadera', 'rodillaC'], u: [0.12, 0.88], lado: 1, grosor: 4.5 },
    { id: 'gluteos', nombre: 'Glúteos', seg: ['cadera', 'medio'], u: [-0.42, 0.42], lado: 1, grosor: 6 },
  ],
  error: { texto: 'Te impulsas con la pierna de abajo', donde: 'tobilloL' },

  pose(t, conError = false) {
    const { u, lx, ly, a, tal, p } = (conError ? conImpulso : correcto)(t);
    const cadera = mezcla(CADERA_ABAJO, CADERA_ARRIBA, u);

    // Pie izquierdo: girando sobre la bola cuando está en el piso, libre cuando está en el aire.
    const enPiso = pieSobreBola(BOLA_L, tal).tobillo;
    let tobilloL = mezcla(P(lx, ly), enPiso, p);
    // La pierna izquierda nunca se estira de más: si no alcanza, el pie se despega un poco.
    const caderaL = suma(cadera, P(-2.5, 0));
    const alcance = C.muslo + C.espinilla - 0.2;
    const d = resta(tobilloL, caderaL);
    if (largo(d) > alcance) tobilloL = suma(caderaL, escala(d, alcance / largo(d)));
    const pieL = p > 0.01 || ly > 7.5 ? pieGirado(tobilloL, tal * p) : piePlano(tobilloL, 0);

    const pieC = piePlano(TOBILLO_ARRIBA, ALTO_CAJA);
    const rodillaC = ik2(cadera, pieC.tobillo, C.muslo, C.espinilla, 1);
    const rodillaL = ik2(caderaL, tobilloL, C.muslo, C.espinilla, 1);

    const medio = suma(cadera, desdeVertical(a, C.lumbar));
    const hombro = suma(medio, desdeVertical(a, C.dorsal));
    const cuello = suma(hombro, desdeVertical(a, C.cuello));
    const cabeza = suma(cuello, desdeVertical(a, C.cabeza));

    // Brazos sueltos a los lados, un poco adelante.
    const codo = suma(hombro, desdeVertical(180 - 8, C.brazo));
    const muneca = suma(codo, desdeVertical(180 - 22, C.antebrazo));
    const mano = suma(muneca, desdeVertical(180 - 22, 4));
    const lejos = P(-2.5, 1.2);

    return {
      j: {
        cabeza, cuello, hombro, medio, cadera,
        rodillaC, tobilloC: pieC.tobillo, talonC: pieC.talon, puntaC: pieC.punta,
        caderaL, rodillaL, tobilloL, talonL: pieL.talon, bolaL: pieL.bola, puntaL: pieL.punta,
        hombroL: suma(hombro, lejos), codoL: suma(codo, lejos), munecaL: suma(muneca, lejos), manoL: suma(mano, lejos),
        codoC: codo, munecaC: muneca, manoC: mano,
      },
      props: [{ tipo: 'caja', capa: 'atras', x: CAJA.x, ancho: CAJA.ancho, alto: ALTO_CAJA }],
      activos: { cuadriceps: 0.6 + 0.4 * (1 - u), gluteos: 0.5 + 0.5 * (1 - u) },
    };
  },
};

export { ALTO_CAJA, CAJA, TOBILLO_ARRIBA };
