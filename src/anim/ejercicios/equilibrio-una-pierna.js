// Equilibrio en una pierna, vista de FRENTE (la persona te mira).
// Apoya la pierna que trabaja (la operada), que en pantalla queda a la izquierda; la otra va levantada y doblada.
// Correcto: rodilla de apoyo sobre el pie, cadera nivelada, pequeñas correcciones del cuerpo y los brazos.
// Con error: la rodilla de apoyo se va hacia adentro y la cadera del otro lado cae.

import { P, suma, resta, rotar, pista } from '../geometria.js';

const TOBILLO = P(-9, 7); // tobillo de apoyo

const giro = (pivote, g) => (q) => suma(pivote, rotar(resta(q, pivote), g));

const error = pista([
  { t: 0, p: { v: 0 } },
  { t: 0.6, p: { v: 0 } },
  { t: 2.2, p: { v: 1 } },
  { t: 3.6, p: { v: 1 } },
  { t: 4.6, p: { v: 0 } },
  { t: 5.0, p: { v: 0 } },
]);

export default {
  id: 'equilibrio-una-pierna',
  duracion: 5.0,
  frente: true,
  grosorTronco: 30,
  vista: { x: -62, y: -8, ancho: 124, alto: 186 },
  pierna: 'cerca',
  fases: [
    { desde: 0, hasta: 1.7, texto: 'Rodilla de apoyo un poco doblada', tipo: 'pausa' },
    { desde: 1.7, hasta: 3.4, texto: 'Cadera nivelada', tipo: 'pausa' },
    { desde: 3.4, hasta: 5.0, texto: 'Mirada fija al frente', tipo: 'pausa' },
  ],
  musculos: [
    { id: 'gluteoMedio', nombre: 'Glúteo medio', seg: ['caderaC', 'rodillaC'], u: [-0.32, 0.3], lado: -1, grosor: 5 },
  ],
  error: { texto: 'La rodilla se va hacia adentro', donde: 'rodillaC' },

  pose(t, conError = false) {
    const fase = (2 * Math.PI * t) / 5;
    const v = conError ? error(t).v : 0;
    // Balanceo pequeño sobre el tobillo de apoyo; los brazos corrigen al revés.
    const balanceo = 1.1 * Math.sin(fase) + 0.4 * Math.sin(3 * fase);
    const brazos = -6 * Math.sin(fase);

    const pelvisCaida = 6 * v; // la cadera libre (lado izquierdo) cae con el error
    const caderaC = P(-9, 92);
    const caderaL = P(9, 92 - pelvisCaida);
    const cadera = P(0, 92 - pelvisCaida / 2);
    const rodillaC = P(-9.5 + 8 * v, 50);
    const rodillaL = P(10, 56 - pelvisCaida);
    const tobilloL = P(10.5, 35 - pelvisCaida);

    const inclina = -4 * v; // el tronco se va sobre la pierna de apoyo
    const r = (q) => suma(cadera, rotar(resta(q, cadera), inclina));
    const medio = r(P(0, 114 - pelvisCaida / 2));
    const hombro = r(P(0, 143 - pelvisCaida / 2));
    const cuello = r(P(0, 152 - pelvisCaida / 2));
    const cabeza = r(P(0, 163.5 - pelvisCaida / 2));
    const hombroC = r(P(-16, 141 - pelvisCaida / 2));
    const hombroL = r(P(16, 141 - pelvisCaida / 2));

    const brazo = (h, lado) => {
      const codo = suma(h, rotar(P(0, -32), lado * (24 + brazos * lado)));
      const muneca = suma(codo, rotar(P(0, -26), lado * (30 + brazos * lado)));
      const mano = suma(muneca, rotar(P(0, -4), lado * 30));
      return { codo, muneca, mano };
    };
    const bC = brazo(hombroC, -1);
    const bL = brazo(hombroL, 1);

    const g = giro(TOBILLO, balanceo);
    const j = {
      cabeza, cuello, hombro, medio, cadera,
      caderaC, rodillaC, tobilloC: TOBILLO, talonC: P(-14, 0), puntaC: P(-4, 0),
      caderaL, rodillaL, tobilloL, talonL: suma(tobilloL, P(-4, -6)), puntaL: suma(tobilloL, P(4, -7)),
      hombroC, codoC: bC.codo, munecaC: bC.muneca, manoC: bC.mano,
      hombroL, codoL: bL.codo, munecaL: bL.muneca, manoL: bL.mano,
    };
    // El pie de apoyo no se mueve; todo lo demás gira un poco sobre el tobillo.
    for (const n of Object.keys(j)) if (!['tobilloC', 'talonC', 'puntaC'].includes(n)) j[n] = g(j[n]);

    return { j, props: [], activos: { gluteoMedio: conError ? 0.3 : 0.85 } };
  },
};
