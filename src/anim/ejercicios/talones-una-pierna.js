// Elevación de talón a una pierna, vista de lado (mira a la derecha), una mano en la pared.
// Trabaja la pierna cercana (la operada): rodilla estirada, todo el cuerpo sube girando sobre la bola del pie.
// La otra pierna va doblada hacia atrás. Sube en 1 s, pausa arriba, baja en 2,5 s.
// Con error: rebota abajo con rango corto y rápido.

import { CUERPO as C, P, suma, resta, desdeVertical, haciaAbajo, pista, ik2, pieSobreBola, largo } from '../geometria.js';

const BOLA = P(14, 0);
const ALTO = 35; // grados de talón arriba (el tobillo sube ~8 cm)
const PARED = { x: 60, ancho: 9, alto: 190 };
const MANO_PARED = P(PARED.x - 4.2, 118);

const correcto = pista([
  { t: 0, p: { g: 0 } },
  { t: 0.4, p: { g: 0 } },
  { t: 1.4, p: { g: ALTO } },
  { t: 1.9, p: { g: ALTO } },
  { t: 4.4, p: { g: 0 } },
  { t: 5.0, p: { g: 0 } },
]);

// Rebotes cortos: tres subidas rápidas de poca altura.
const rebote = pista([
  { t: 0, p: { g: 0 } },
  { t: 0.4, p: { g: 0 } },
  { t: 0.8, p: { g: 14 } },
  { t: 1.1, p: { g: 2 } },
  { t: 1.5, p: { g: 14 } },
  { t: 1.8, p: { g: 2 } },
  { t: 2.2, p: { g: 14 } },
  { t: 2.5, p: { g: 2 } },
  { t: 2.9, p: { g: 14 } },
  { t: 3.2, p: { g: 2 } },
  { t: 3.6, p: { g: 14 } },
  { t: 3.9, p: { g: 0 } },
  { t: 5.0, p: { g: 0 } },
]);

export default {
  id: 'talones-una-pierna',
  duracion: 5.0,
  vista: { x: -66, y: -8, ancho: 150, alto: 196 },
  pierna: 'cerca',
  fases: [
    { desde: 0, hasta: 0.4, texto: 'Rodilla estirada', tipo: 'pausa' },
    { desde: 0.4, hasta: 1.4, texto: 'Sube lo más alto que puedas', tipo: 'sube' },
    { desde: 1.4, hasta: 1.9, texto: 'Arriba, aguanta', tipo: 'pausa' },
    { desde: 1.9, hasta: 4.4, texto: 'Baja lento, 2-3 s', tipo: 'baja' },
    { desde: 4.4, hasta: 5.0, texto: 'La mano solo da equilibrio', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'pantorrilla', nombre: 'Pantorrilla', seg: ['rodillaC', 'tobilloC'], u: [0.08, 0.62], lado: -1, grosor: 4.5 },
  ],
  error: { texto: 'Rebotas con rango corto', donde: 'tobilloC' },

  pose(t, conError = false) {
    const { g } = (conError ? rebote : correcto)(t);
    const pie = pieSobreBola(BOLA, g);
    // Pierna cercana estirada (3° de flexión), cuerpo casi vertical, inclinado un poco hacia la pared.
    const rodilla = suma(pie.tobillo, desdeVertical(3, C.espinilla));
    const cadera = suma(rodilla, desdeVertical(0, C.muslo));
    const a = 3;
    const medio = suma(cadera, desdeVertical(a, C.lumbar));
    const hombro = suma(medio, desdeVertical(a, C.dorsal));
    const cuello = suma(hombro, desdeVertical(a, C.cuello));
    const cabeza = suma(cuello, desdeVertical(a, C.cabeza));

    // Mano cercana apoyada en la pared; el codo dobla hacia abajo.
    const codo = ik2(hombro, MANO_PARED, C.brazo, C.antebrazo + 4, -1);
    const dirAnte = resta(MANO_PARED, codo);
    const muneca = suma(codo, P((dirAnte.x * C.antebrazo) / largo(dirAnte), (dirAnte.y * C.antebrazo) / largo(dirAnte)));

    // Pierna izquierda doblada hacia atrás, colgando de la cadera.
    const lejos = P(-2.5, 1.2);
    const caderaL = suma(cadera, lejos);
    const rodillaL = suma(caderaL, haciaAbajo(6, C.muslo));
    const tobilloL = suma(rodillaL, haciaAbajo(-80, C.espinilla));
    // Con la espinilla hacia atrás, el talón queda arriba y los dedos apuntan atrás y abajo.
    const talonL = suma(tobilloL, P(1, 6));
    const puntaL = suma(tobilloL, P(-17, -8));

    // Brazo lejano suelto.
    const hombroL = suma(hombro, lejos);
    const codoL = suma(hombroL, haciaAbajo(6, C.brazo));
    const munecaL = suma(codoL, haciaAbajo(14, C.antebrazo));

    return {
      j: {
        cabeza, cuello, hombro, medio, cadera,
        rodillaC: rodilla, tobilloC: pie.tobillo, talonC: pie.talon, bolaC: pie.bola, puntaC: pie.punta,
        caderaL, rodillaL, tobilloL, talonL, puntaL,
        codoC: codo, munecaC: muneca, manoC: MANO_PARED,
        hombroL, codoL, munecaL, manoL: suma(munecaL, haciaAbajo(14, 4)),
      },
      props: [{ tipo: 'pared', capa: 'atras', ...PARED }],
      activos: { pantorrilla: 0.5 + 0.5 * (g / ALTO) },
    };
  },
};

export { BOLA, ALTO };
