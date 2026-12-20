// Curl deslizante con toalla, vista de lado: boca arriba, cabeza a la izquierda, talones sobre la toalla.
// Técnica que respeta: hombros fijos en el piso, cadera arriba en línea hombro–cadera–rodilla,
// talones apoyados que se deslizan por el piso, rodilla de ~100° (recogido) a ~20° (estirado).
// Con error: la cadera se cae al piso cuando las piernas se estiran.

import { CUERPO as C, P, suma, resta, escala, pista, ik2, limita, rad } from '../geometria.js';

const HOMBRO = P(0, 11); // centro del hombro, apoyado en el piso
const Y_TOBILLO = C.alturaTobillo + 1.5; // talón sobre la toalla (1.5 cm)
const Y_CADERA_PISO = 12.5; // cadera apoyada en el piso
const L1 = C.tronco + C.muslo; // hombro → rodilla en línea recta (cadera arriba)

const RECOGIDO = { k: 100 };
const ESTIRADO = { k: 25 };

const mov = pista([
  { t: 0, p: RECOGIDO },
  { t: 0.5, p: RECOGIDO },
  { t: 3.5, p: ESTIRADO },
  { t: 4.0, p: ESTIRADO },
  { t: 5.5, p: RECOGIDO },
  { t: 6.0, p: RECOGIDO },
]);

/** Distancia hombro → tobillo para una flexión de rodilla dada (ley de cosenos). */
const alcance = (k) => Math.sqrt(L1 ** 2 + C.espinilla ** 2 + 2 * L1 * C.espinilla * Math.cos(rad(k)));

export default {
  id: 'curl-deslizante',
  duracion: 6.0,
  vista: { x: -36, y: -6, ancho: 184, alto: 76 },
  fases: [
    { desde: 0, hasta: 0.5, texto: 'Cadera arriba, aprieta glúteos', tipo: 'pausa' },
    { desde: 0.5, hasta: 3.5, texto: 'Desliza los talones lento', tipo: 'baja' },
    { desde: 3.5, hasta: 4.0, texto: 'Sin bajar la cadera', tipo: 'pausa' },
    { desde: 4.0, hasta: 5.5, texto: 'Jala los talones hacia ti', tipo: 'sube' },
    { desde: 5.5, hasta: 6.0, texto: 'Cadera arriba, aprieta glúteos', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'isquios', nombre: 'Isquiotibiales', seg: ['cadera', 'rodillaC'], u: [0.12, 0.9], lado: -1, grosor: 4.5 },
    { id: 'gluteos', nombre: 'Glúteos', seg: ['cadera', 'medio'], u: [-0.42, 0.42], lado: 1, grosor: 4 },
  ],
  error: { texto: 'La cadera se cae', donde: 'cadera' },

  pose(t, conError = false) {
    const { k } = mov(t);
    const d = alcance(k);
    const tobillo = P(HOMBRO.x + Math.sqrt(d * d - (Y_TOBILLO - HOMBRO.y) ** 2), Y_TOBILLO);

    // Forma correcta: hombro, cadera y rodilla en línea; la rodilla dobla hacia arriba.
    let rodilla = ik2(HOMBRO, tobillo, L1, C.espinilla, 1);
    let cadera = suma(HOMBRO, escala(resta(rodilla, HOMBRO), C.tronco / L1));

    if (conError) {
      // La cadera baja hacia el piso a medida que se estiran las piernas.
      const caida = limita((1.8 * (RECOGIDO.k - k)) / (RECOGIDO.k - ESTIRADO.k), 0, 1);
      const y = cadera.y + (Y_CADERA_PISO - cadera.y) * caida * 0.95;
      cadera = P(HOMBRO.x + Math.sqrt(Math.max(0, C.tronco ** 2 - (y - HOMBRO.y) ** 2)), y);
      rodilla = ik2(cadera, tobillo, C.muslo, C.espinilla, 1);
    }

    const medio = suma(HOMBRO, escala(resta(cadera, HOMBRO), C.dorsal / C.tronco));
    const cabeza = P(-19, C.cabeza);
    const cuello = suma(HOMBRO, escala(resta(cabeza, HOMBRO), 0.45));

    // Pie en flexión (dedos arriba), apoyado en el talón.
    const talon = P(tobillo.x - 2, 1.5);
    const punta = suma(talon, P(6.5, 24));

    // Brazos en el piso a los lados, palmas abajo.
    const codo = P(30, 5);
    const muneca = P(55, 4.2);
    const mano = P(61, 4.2);

    const lejos = P(-3, 1.5);
    const activo = 0.75 + 0.25 * limita((RECOGIDO.k - k) / 80, 0, 1);

    return {
      j: {
        cabeza,
        cuello,
        hombro: HOMBRO,
        medio,
        cadera,
        rodillaC: rodilla,
        tobilloC: tobillo,
        talonC: talon,
        puntaC: punta,
        caderaL: suma(cadera, lejos),
        rodillaL: suma(rodilla, lejos),
        tobilloL: suma(tobillo, lejos),
        talonL: suma(talon, P(lejos.x, 0)),
        puntaL: suma(punta, lejos),
        hombroL: suma(HOMBRO, P(-1, 1)),
        codoC: codo,
        munecaC: muneca,
        manoC: mano,
        codoL: suma(codo, P(-1, 1)),
        munecaL: suma(muneca, P(-1, 1)),
        manoL: suma(mano, P(-1, 1)),
      },
      props: [{ tipo: 'toalla', capa: 'atras', x: tobillo.x - 16, ancho: 26 }],
      activos: { isquios: activo, gluteos: conError ? 0.35 : 0.8 },
      orden: 'boca-arriba',
    };
  },
};
