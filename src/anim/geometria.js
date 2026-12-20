// Geometría de la figura: medidas del cuerpo, vectores, cinemática inversa y curvas de tiempo.
// Mundo en "centímetros" de una persona de ~175 cm, eje y hacia ARRIBA, piso en y = 0.
// Funciones puras: sin DOM, para usarlas también en las pruebas.

/** Largos de segmento (proporciones antropométricas clásicas para 175 cm). */
export const CUERPO = {
  espinilla: 43, // rodilla → tobillo
  muslo: 43, // cadera → rodilla
  lumbar: 22, // cadera → mitad de la espalda
  dorsal: 28, // mitad de la espalda → hombro
  brazo: 33, // hombro → codo
  antebrazo: 26, // codo → muñeca
  agarre: 8, // muñeca → centro de la mano
  alturaTobillo: 7,
  talon: 6, // tobillo → talón (hacia atrás)
  punta: 20, // tobillo → punta del pie (hacia adelante)
  cuello: 9,
  cabeza: 11.5, // radio
};
CUERPO.tronco = CUERPO.lumbar + CUERPO.dorsal;
CUERPO.brazoTotal = CUERPO.brazo + CUERPO.antebrazo + CUERPO.agarre;

export const rad = (g) => (g * Math.PI) / 180;
export const grad = (r) => (r * 180) / Math.PI;
export const P = (x, y) => ({ x, y });
export const suma = (a, b) => P(a.x + b.x, a.y + b.y);
export const resta = (a, b) => P(a.x - b.x, a.y - b.y);
export const escala = (a, k) => P(a.x * k, a.y * k);
export const largo = (a) => Math.hypot(a.x, a.y);
export const mezcla = (a, b, k) => P(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
export const limita = (v, a, b) => Math.min(b, Math.max(a, v));

/** Vector de largo L inclinado `g` grados respecto a la vertical (positivo = hacia +x). */
export const desdeVertical = (g, L) => P(L * Math.sin(rad(g)), L * Math.cos(rad(g)));

/** Vector de largo L hacia ABAJO, inclinado `g` grados (positivo = hacia +x). */
export const haciaAbajo = (g, L) => P(L * Math.sin(rad(g)), -L * Math.cos(rad(g)));

/** Gira un vector `g` grados (positivo = antihorario, con y hacia arriba). */
export const rotar = (v, g) => {
  const c = Math.cos(rad(g));
  const s = Math.sin(rad(g));
  return P(v.x * c - v.y * s, v.x * s + v.y * c);
};

/**
 * Pie de lado, mirando a +x. `bola` = base de los dedos, apoyada en el piso.
 * `talonArriba` = grados que se levanta el talón girando sobre la bola (0 = pie plano).
 */
export function pieSobreBola(bola, talonArriba = 0) {
  const g = -talonArriba;
  return {
    tobillo: suma(bola, rotar(P(-14, 7), g)),
    talon: suma(bola, rotar(P(-20, 0), g)),
    bola,
    punta: suma(bola, P(6, 0)),
  };
}

/** Pie colgado del tobillo, con el talón girado `talonArriba` grados hacia arriba. */
export function pieGirado(tobillo, talonArriba = 0) {
  const g = -talonArriba;
  return {
    tobillo,
    talon: suma(tobillo, rotar(P(-6, -7), g)),
    bola: suma(tobillo, rotar(P(14, -7), g)),
    punta: suma(tobillo, rotar(P(20, -7), g)),
  };
}

/** Pie plano a partir del tobillo (talón atrás, punta adelante), en un piso a altura `piso`. */
export const piePlano = (tobillo, piso = tobillo.y - 7) => ({
  tobillo,
  talon: P(tobillo.x - 6, piso),
  punta: P(tobillo.x + 20, piso),
});

/**
 * Cinemática inversa de 2 huesos: articulación intermedia entre `a` y `b`.
 * `lado` = +1 dobla hacia la izquierda del vector a→b, −1 hacia la derecha.
 */
export function ik2(a, b, l1, l2, lado) {
  const d = resta(b, a);
  const dist = limita(largo(d), Math.abs(l1 - l2) + 1e-6, l1 + l2 - 1e-6);
  const base = Math.atan2(d.y, d.x);
  const alfa = Math.acos(limita((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1));
  const ang = base + lado * alfa;
  return suma(a, P(l1 * Math.cos(ang), l1 * Math.sin(ang)));
}

/** Ángulo interior en `b` (grados) entre b→a y b→c. 180 = recto. */
export function anguloEn(a, b, c) {
  const u = resta(a, b);
  const v = resta(c, b);
  const cos = (u.x * v.x + u.y * v.y) / (largo(u) * largo(v));
  return grad(Math.acos(limita(cos, -1, 1)));
}

/** Inclinación (grados) del vector a→b respecto a la vertical hacia arriba. */
export const inclinacion = (a, b) => grad(Math.atan2(b.x - a.x, b.y - a.y));

const suave = (k) => 0.5 - 0.5 * Math.cos(Math.PI * k);

/**
 * Curva de parámetros por claves de tiempo (segundos), con transición suave.
 * La última clave debe ser igual a la primera para que el bucle no salte.
 */
export function pista(claves) {
  return (t) => {
    for (let i = 0; i < claves.length - 1; i++) {
      const a = claves[i];
      const b = claves[i + 1];
      if (t >= a.t && t <= b.t) {
        const k = b.t === a.t ? 1 : suave((t - a.t) / (b.t - a.t));
        const r = {};
        for (const n of Object.keys(a.p)) r[n] = a.p[n] + (b.p[n] - a.p[n]) * k;
        return r;
      }
    }
    return { ...claves[claves.length - 1].p };
  };
}

/** Fase en curso para un tiempo dado. */
export const faseEn = (fases, t) => fases.find((f) => t >= f.desde && t < f.hasta) ?? fases[fases.length - 1];
