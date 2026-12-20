// Curl nórdico asistido, vista de lado (mira a la derecha), de rodillas sobre un cojín grueso, tobillos sujetos.
// Técnica: cuerpo recto de rodillas a cabeza; se inclina hacia adelante lo más lento que pueda (3 s),
// frena con las manos en el piso y se empuja con ellas para volver.
// Con error: dobla la cadera y saca los glúteos (el muslo se queda vertical y solo baja el tronco).

import { CUERPO as C, P, suma, resta, escala, largo, desdeVertical, pista, ik2, mezcla } from '../geometria.js';

const RODILLA = P(0, 10); // sobre el cojín (4 cm) más el grosor de la rodilla
const TOBILLO = P(-C.espinilla, 8);
const MANOS_PISO = P(92, 4.2);
const COJIN = { x: -10, ancho: 22, alto: 4 };
const ANCLA = { x: -54, ancho: 22, alto: 9, y: 12 };

// m (muslo) y b (tronco) = grados de inclinación adelante; w = 1 manos en el piso
const k = (t, m, b, w = 0) => ({ t, p: { m, b, w } });
const correcto = pista([
  k(0, 0, 0),
  k(0.4, 0, 0),
  k(3.4, 55, 55),
  k(3.9, 72, 72, 1),
  k(4.4, 62, 62, 1),
  k(4.9, 40, 40, 0),
  k(5.4, 0, 0),
  k(6.0, 0, 0),
]);
const cadera = pista([
  k(0, 0, 0),
  k(0.4, 0, 0),
  k(3.4, 18, 70),
  k(3.9, 24, 82, 1),
  k(4.4, 18, 70, 1),
  k(4.9, 10, 45, 0),
  k(5.4, 0, 0),
  k(6.0, 0, 0),
]);

export default {
  id: 'curl-nordico',
  duracion: 6.0,
  vista: { x: -66, y: -8, ancho: 182, alto: 120 },
  fases: [
    { desde: 0, hasta: 0.4, texto: 'Cojín grueso, tobillos sujetos', tipo: 'pausa' },
    { desde: 0.4, hasta: 3.4, texto: 'Baja lo más lento que puedas', tipo: 'baja' },
    { desde: 3.4, hasta: 3.9, texto: 'Frena con las manos', tipo: 'pausa' },
    { desde: 3.9, hasta: 5.4, texto: 'Empuja con las manos para volver', tipo: 'sube' },
    { desde: 5.4, hasta: 6.0, texto: 'Cuerpo recto de rodillas a cabeza', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'isquios', nombre: 'Isquiotibiales', seg: ['cadera', 'rodillaC'], u: [0.1, 0.9], lado: -1, grosor: 4.5 },
  ],
  error: { texto: 'Doblas la cadera', donde: 'cadera' },

  pose(t, conError = false) {
    const { m, b, w } = (conError ? cadera : correcto)(t);
    const hip = suma(RODILLA, desdeVertical(m, C.muslo));
    const medio = suma(hip, desdeVertical(b, C.lumbar));
    const hombro = suma(medio, desdeVertical(b, C.dorsal));
    const cuello = suma(hombro, desdeVertical(b, C.cuello));
    const cabeza = suma(cuello, desdeVertical(b, C.cabeza));

    // Manos listas frente al pecho; al final de la bajada se apoyan en el piso.
    const dir = desdeVertical(b, 1);
    const frente = P(dir.y, -dir.x);
    const enPecho = suma(hombro, suma(escala(frente, 18), escala(dir, -14)));
    let mano = mezcla(enPecho, MANOS_PISO, w);
    const d = resta(mano, hombro);
    const maxBrazo = C.brazo + C.antebrazo + 3.5;
    if (largo(d) > maxBrazo) mano = suma(hombro, escala(d, maxBrazo / largo(d)));
    const codo = ik2(hombro, mano, C.brazo, C.antebrazo + 4, -1);
    const muneca = mezcla(codo, mano, 0.87);

    // Pie en punta hacia atrás, apoyado en el empeine.
    const talon = suma(TOBILLO, P(1, 6));
    const punta = suma(TOBILLO, P(-19, -4));
    const lejos = P(-2.5, 1.2);

    return {
      j: {
        cabeza, cuello, hombro, medio, cadera: hip,
        rodillaC: RODILLA, tobilloC: TOBILLO, talonC: talon, puntaC: punta,
        caderaL: suma(hip, lejos), rodillaL: suma(RODILLA, lejos), tobilloL: suma(TOBILLO, lejos), talonL: suma(talon, lejos), puntaL: suma(punta, lejos),
        codoC: codo, munecaC: muneca, manoC: mano,
        hombroL: suma(hombro, lejos), codoL: suma(codo, lejos), munecaL: suma(muneca, lejos), manoL: suma(mano, lejos),
      },
      props: [
        { tipo: 'cojin', capa: 'atras', ...COJIN },
        { tipo: 'ancla', capa: 'frente', ...ANCLA },
      ],
      activos: { isquios: conError ? 0.3 : 0.5 + 0.5 * Math.min(1, m / 55) },
    };
  },
};

export { RODILLA, MANOS_PISO };
