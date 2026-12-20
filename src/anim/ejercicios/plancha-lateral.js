// Plancha lateral, vista de FRENTE: acostado sobre el lado derecho, mirando hacia ti, cabeza a la izquierda.
// Apoyos: antebrazo derecho (codo justo bajo el hombro) y los pies, uno encima del otro.
// Técnica: la cadera sube hasta dejar el cuerpo recto de cabeza a pies y se sostiene.
// Con error: la cadera cae hacia el piso.

import { CUERPO as C, P, suma, resta, escala, largo, pista, ik2, mezcla, rad, grad } from '../geometria.js';

const CODO = P(-10, 4.5);
const HOMBRO_RECTO = P(CODO.x, CODO.y + C.brazo);
const LARGO = C.tronco + C.muslo + C.espinilla; // hombro → tobillo con el cuerpo recto
const TOBILLO = P(HOMBRO_RECTO.x + Math.sqrt(LARGO ** 2 - (HOMBRO_RECTO.y - 6) ** 2), 6);
const PIERNA = C.muslo + C.espinilla;

// Ángulo de la pierna (sobre la horizontal, mirando del tobillo a la cadera): recto y con la cadera en el piso.
const CADERA_RECTA = suma(HOMBRO_RECTO, escala(resta(TOBILLO, HOMBRO_RECTO), C.tronco / LARGO));
const ANG_RECTO = grad(Math.asin((CADERA_RECTA.y - TOBILLO.y) / PIERNA));
const ANG_PISO = grad(Math.asin((9 - TOBILLO.y) / PIERNA));

const norm = (v) => escala(v, 1 / (largo(v) || 1));
const arribaDe = (u) => P(-u.y, u.x); // perpendicular, girando a la izquierda

const correcto = pista([
  { t: 0, p: { h: 0 } },
  { t: 0.4, p: { h: 0 } },
  { t: 1.4, p: { h: 1 } },
  { t: 4.3, p: { h: 1 } },
  { t: 5.0, p: { h: 0 } },
]);
const cae = pista([
  { t: 0, p: { h: 0 } },
  { t: 0.4, p: { h: 0 } },
  { t: 1.4, p: { h: 0.3 } },
  { t: 4.3, p: { h: 0.3 } },
  { t: 5.0, p: { h: 0 } },
]);

export default {
  id: 'plancha-lateral',
  duracion: 5.0,
  frente: true,
  grosorTronco: 28,
  vista: { x: -58, y: -6, ancho: 194, alto: 84 },
  fases: [
    { desde: 0, hasta: 0.4, texto: 'Codo justo debajo del hombro', tipo: 'pausa' },
    { desde: 0.4, hasta: 1.4, texto: 'Empuja la cadera hacia arriba', tipo: 'sube' },
    { desde: 1.4, hasta: 4.3, texto: 'Cuerpo recto: aguanta 20-30 s', tipo: 'pausa' },
    { desde: 4.3, hasta: 5.0, texto: 'Baja con control', tipo: 'baja' },
  ],
  musculos: [
    { id: 'abdomen', nombre: 'Abdomen lateral', seg: ['cadera', 'hombro'], u: [0.12, 0.7], lado: 1, grosor: 4 },
    { id: 'gluteoMedio', nombre: 'Glúteo medio', seg: ['caderaL', 'rodillaL'], u: [-0.28, 0.32], lado: 1, grosor: 4.5 },
  ],
  error: { texto: 'La cadera cae', donde: 'cadera' },

  pose(t, conError = false) {
    const { h } = (conError ? cae : correcto)(t);
    const ang = rad(ANG_PISO + (ANG_RECTO - ANG_PISO) * h);
    // La pierna va del tobillo a la cadera; el hombro gira sobre el codo para cerrar la cadena.
    const H = suma(TOBILLO, P(-PIERNA * Math.cos(ang), PIERNA * Math.sin(ang)));
    const S = ik2(CODO, H, C.brazo, C.tronco, 1);

    const uT = norm(resta(S, H)); // hacia la cabeza
    const nT = P(uT.y, -uT.x); // perpendicular hacia arriba (lejos del piso)
    const uL = norm(resta(TOBILLO, H)); // hacia los pies
    const nL = arribaDe(uL);

    const cadera = suma(H, escala(nT, 14));
    const hombro = suma(S, escala(nT, 14));
    const medio = mezcla(cadera, hombro, 0.45);
    const cuello = suma(hombro, escala(uT, 9));
    const cabeza = suma(hombro, escala(uT, 21));

    const caderaC = suma(H, escala(nL, 7.5));
    const tobilloC = suma(TOBILLO, escala(nL, 7.5)); // misma línea que la cadera: pierna recta
    const caderaL = suma(caderaC, escala(nL, 14));
    const tobilloL = suma(tobilloC, escala(nL, 10));
    const pie = (q) => ({ talon: suma(q, suma(escala(uL, 3), escala(nL, -3))), punta: suma(q, suma(escala(uL, 7), escala(nL, 3))) });
    const pC = pie(tobilloC);
    const pL = pie(tobilloL);

    // Brazo de abajo: antebrazo en el piso apuntando hacia ti (se ve corto). Brazo de arriba apoyado en la cadera.
    const hombroL = suma(S, escala(nT, 27));
    const manoL = suma(caderaL, escala(nL, 9));
    const codoL = ik2(hombroL, manoL, C.brazo, C.antebrazo + 4, 1);

    return {
      j: {
        cabeza, cuello, hombro, medio, cadera,
        caderaC, rodillaC: mezcla(caderaC, tobilloC, 0.5), tobilloC, talonC: pC.talon, puntaC: pC.punta,
        caderaL, rodillaL: mezcla(caderaL, tobilloL, 0.5), tobilloL, talonL: pL.talon, puntaL: pL.punta,
        hombroC: S, codoC: CODO, munecaC: P(CODO.x - 7, 4.3), manoC: P(CODO.x - 11, 4.3),
        hombroL, codoL, munecaL: mezcla(codoL, manoL, 0.87), manoL,
      },
      props: [],
      activos: { abdomen: conError ? 0.3 : 0.4 + 0.6 * h, gluteoMedio: conError ? 0.3 : 0.4 + 0.6 * h },
    };
  },
};

export { CODO, TOBILLO };
