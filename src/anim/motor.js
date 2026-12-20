// Dibuja y reproduce en bucle una animación de ejercicio en SVG.
// Sin dependencias. Los colores salen de variables CSS (--fig, --fig-lejos, --musculo, --metal, --toalla, --piso, --error).

import { resta, largo, P, suma, escala } from './geometria.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, padre) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (padre) padre.appendChild(e);
  return e;
};
const f = (n) => n.toFixed(2);
// El mundo tiene y hacia arriba; el SVG hacia abajo.
const pt = (p) => `${f(p.x)},${f(-p.y)}`;

const GROSOR = { tronco: 22, cuello: 9, brazo: 10, antebrazo: 8, muslo: 15, espinilla: 11, pie: 6.5 };

/** Contorno de un músculo en forma de lente pegado al lado anterior (+1) o posterior (−1) de un segmento. */
function lente(a, b, m, ancho) {
  const d = resta(b, a);
  const L = largo(d) || 1;
  const u = escala(d, 1 / L);
  const n = P(-u.y, u.x); // normal hacia la izquierda de a→b
  const pasos = 12;
  const borde = [];
  const interior = [];
  for (let i = 0; i <= pasos; i++) {
    const s = i / pasos;
    const k = m.u[0] + (m.u[1] - m.u[0]) * s;
    const base = suma(a, escala(u, k * L));
    const panza = Math.sin(Math.PI * s);
    borde.push(suma(base, escala(n, m.lado * (ancho / 2 + m.grosor * panza - 1.5))));
    interior.push(suma(base, escala(n, m.lado * ancho * 0.08)));
  }
  const pts = [...borde, ...interior.reverse()];
  return `M${pts.map(pt).join('L')}Z`;
}

/**
 * Crea la animación dentro de `contenedor`.
 * @param {HTMLElement} contenedor
 * @param {object} def  definición del ejercicio (pose, fases, vista, musculos…)
 * @param {{ alCambiarFase?: (fase: object) => void, alAvanzar?: (t: number) => void }} [op]
 */
export function crearAnimacion(contenedor, def, op = {}) {
  const v = def.vista;
  const svg = el('svg', {
    viewBox: `${v.x} ${-(v.y + v.alto)} ${v.ancho} ${v.alto}`,
    role: 'img',
    'aria-label': `Animación: ${def.id.replaceAll('-', ' ')}`,
    class: 'anim',
  });
  contenedor.appendChild(svg);

  // Piso
  el('rect', { x: v.x, y: 0, width: v.ancho, height: -v.y + 1, fill: 'var(--piso)' }, svg);
  el('line', { x1: v.x, y1: 0, x2: v.x + v.ancho, y2: 0, stroke: 'var(--piso-linea)', 'stroke-width': 1 }, svg);
  const sombra = el('ellipse', { fill: 'var(--sombra)', ry: 2.2 }, svg);

  // Nada del cuerpo se dibuja bajo el piso: lo que toca el suelo se ve apoyado.
  const idClip = `piso-${Math.random().toString(36).slice(2, 8)}`;
  const clip = el('clipPath', { id: idClip }, el('defs', {}, svg));
  el('rect', { x: v.x, y: -(v.y + v.alto), width: v.ancho, height: v.y + v.alto }, clip);
  const figura = el('g', { 'clip-path': `url(#${idClip})` }, svg);
  const capa = (nombre) => el('g', { 'data-capa': nombre }, figura);
  const gAtras = capa('atras');
  const gLejos = capa('lejos');
  const gTronco = capa('tronco');
  const gMusc = capa('musculos');
  const gCerca = capa('cerca');
  const gFrente = capa('frente');
  const gError = capa('error');

  const linea = (padre, color, ancho) =>
    el('polyline', { fill: 'none', stroke: color, 'stroke-width': ancho, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, padre);

  // El brazo cercano lleva un borde del color del fondo para separarse del tronco y del muslo.
  const conBorde = (padre, color, ancho, borde) =>
    borde ? [linea(padre, 'var(--halo, var(--bg))', ancho + 3), linea(padre, color, ancho)] : linea(padre, color, ancho);

  const miembros = (padre, color, lado) => ({
    brazo: conBorde(padre, color, GROSOR.brazo, lado === 'C'),
    antebrazo: conBorde(padre, color, GROSOR.antebrazo, lado === 'C'),
    mano: el('circle', { r: 4.2, fill: color }, padre),
    muslo: linea(padre, color, GROSOR.muslo),
    espinilla: linea(padre, color, GROSOR.espinilla),
    pie: el('polygon', { fill: color, stroke: color, 'stroke-width': 4, 'stroke-linejoin': 'round' }, padre),
    lado,
  });

  // De frente las dos piernas y brazos se ven igual de cerca; de lado, los del otro lado van más claros.
  const lejos = miembros(gLejos, def.frente ? 'var(--fig)' : 'var(--fig-lejos)', 'L');
  const tronco = linea(gTronco, 'var(--fig)', def.grosorTronco ?? GROSOR.tronco);
  const cuello = linea(gTronco, 'var(--fig)', GROSOR.cuello);
  const cabeza = el('circle', { r: 11.5, fill: 'var(--fig)' }, gTronco);
  const nariz = el('circle', { r: 2.6, fill: 'var(--fig)', visibility: def.frente ? 'hidden' : 'visible' }, gTronco);
  const cerca = miembros(gCerca, 'var(--fig)', 'C');

  const musculos = def.musculos.map((m) => ({
    m,
    path: el('path', { fill: 'var(--musculo)', stroke: 'var(--musculo-borde)', 'stroke-width': 0.8 }, m.seg[1].endsWith('C') ? gCerca : gMusc),
  }));

  const props = [];
  const marca = el('g', { visibility: 'hidden' }, gError);
  const anillo = el('circle', { r: 17, fill: 'none', stroke: 'var(--error)', 'stroke-width': 2.4, 'stroke-dasharray': '5 3.5' }, marca);
  const cruz = el('path', { stroke: 'var(--error)', 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' }, marca);

  function crearProp(p) {
    const padre = p.capa === 'frente' ? gFrente : gAtras;
    if (p.tipo === 'mancuerna') {
      const g = el('g', {}, padre);
      el('circle', { r: 7.5, fill: 'var(--metal)' }, g);
      el('circle', { r: 3.4, fill: 'none', stroke: 'var(--metal-brillo)', 'stroke-width': 1.4 }, g);
      return { g, actualizar: (q) => g.setAttribute('transform', `translate(${pt(q.centro)})`) };
    }
    if (p.tipo === 'caja') {
      const g = el('g', {}, padre);
      const r = el('rect', { rx: 1.5, fill: 'var(--caja)' }, g);
      const borde = el('rect', { height: 3, rx: 1.5, fill: 'var(--caja-borde)' }, g);
      return {
        g,
        actualizar: (q) => {
          for (const [k, v] of [['x', q.x], ['y', -q.alto], ['width', q.ancho], ['height', q.alto]]) r.setAttribute(k, f(v));
          for (const [k, v] of [['x', q.x], ['y', -q.alto], ['width', q.ancho]]) borde.setAttribute(k, f(v));
        },
      };
    }
    if (p.tipo === 'silla') {
      // Asiento, respaldo y patas, de lado. q.x = borde delantero del asiento.
      const g = el('g', {}, padre);
      const asiento = el('rect', { height: 4, rx: 1.5, fill: 'var(--caja)' }, g);
      const respaldo = el('rect', { width: 4, rx: 1.5, fill: 'var(--caja)' }, g);
      const patas = el('path', { stroke: 'var(--caja-borde)', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none' }, g);
      return {
        g,
        actualizar: (q) => {
          const x0 = q.x - q.profundidad;
          for (const [k, v] of [['x', x0], ['y', -q.asiento], ['width', q.profundidad]]) asiento.setAttribute(k, f(v));
          for (const [k, v] of [['x', x0], ['y', -q.respaldo], ['height', q.respaldo - q.asiento]]) respaldo.setAttribute(k, f(v));
          patas.setAttribute('d', `M${f(x0 + 2)},${f(-q.asiento)}V0M${f(q.x - 2)},${f(-q.asiento)}V0`);
        },
      };
    }
    if (p.tipo === 'goblet') {
      // Mancuerna vertical sostenida al pecho, de lado.
      const g = el('g', {}, padre);
      el('rect', { x: -2, y: -6, width: 4, height: 12, fill: 'var(--metal)' }, g);
      el('rect', { x: -7.5, y: -12, width: 15, height: 6, rx: 1.5, fill: 'var(--metal)' }, g);
      el('rect', { x: -7.5, y: 6, width: 15, height: 6, rx: 1.5, fill: 'var(--metal)' }, g);
      return { g, actualizar: (q) => g.setAttribute('transform', `translate(${pt(q.centro)})`) };
    }
    if (p.tipo === 'cojin' || p.tipo === 'ancla') {
      const r = el('rect', { rx: p.tipo === 'cojin' ? 2 : 3, fill: p.tipo === 'cojin' ? 'var(--toalla)' : 'var(--metal)' }, padre);
      return { g: r, actualizar: (q) => { for (const [k, v] of [['x', q.x], ['y', -(q.y ?? 0) - q.alto], ['width', q.ancho], ['height', q.alto]]) r.setAttribute(k, f(v)); } };
    }
    if (p.tipo === 'pared') {
      const r = el('rect', { fill: 'var(--caja)' }, padre);
      return { g: r, actualizar: (q) => { for (const [k, v] of [['x', q.x], ['y', -q.alto], ['width', q.ancho], ['height', q.alto]]) r.setAttribute(k, f(v)); } };
    }
    if (p.tipo === 'toalla') {
      const r = el('rect', { y: -1.6, height: 1.6, rx: 0.8, fill: 'var(--toalla)' }, padre);
      return { g: r, actualizar: (q) => { r.setAttribute('x', f(q.x)); r.setAttribute('width', f(q.ancho)); } };
    }
    return { g: null, actualizar: () => {} };
  }

  const set = (e, nombre, valor) => e.setAttribute(nombre, valor);
  const poli = (e, ...ps) => {
    const v = ps.map(pt).join(' ');
    for (const x of Array.isArray(e) ? e : [e]) set(x, 'points', v);
  };

  function dibujarMiembros(m, j) {
    const s = m.lado;
    const cadera = j[`cadera${s}`] ?? j.cadera;
    const hombro = j[`hombro${s}`] ?? j.hombro;
    poli(m.brazo, hombro, j[`codo${s}`]);
    poli(m.antebrazo, j[`codo${s}`], j[`muneca${s}`]);
    set(m.mano, 'cx', f(j[`mano${s}`].x));
    set(m.mano, 'cy', f(-j[`mano${s}`].y));
    poli(m.muslo, cadera, j[`rodilla${s}`]);
    poli(m.espinilla, j[`rodilla${s}`], j[`tobillo${s}`]);
    const bola = j[`bola${s}`];
    poli(m.pie, j[`talon${s}`], j[`tobillo${s}`], ...(bola ? [bola] : []), j[`punta${s}`]);
  }

  let conError = false;
  let faseActual = null;

  function dibujar(t) {
    const pose = def.pose(t, conError);
    const j = pose.j;

    dibujarMiembros(lejos, j);
    dibujarMiembros(cerca, j);
    poli(tronco, j.cadera, j.medio, j.hombro);
    poli(cuello, j.hombro, j.cuello);
    set(cabeza, 'cx', f(j.cabeza.x));
    set(cabeza, 'cy', f(-j.cabeza.y));
    // Nariz: indica hacia dónde mira (perpendicular al eje cuello → cabeza).
    const eje = resta(j.cabeza, j.cuello);
    const L = largo(eje) || 1;
    const frente = P(eje.y / L, -eje.x / L);
    const n = suma(j.cabeza, escala(frente, 11.5));
    set(nariz, 'cx', f(n.x));
    set(nariz, 'cy', f(-n.y));

    // Sombra bajo el cuerpo
    const xs = [j.talonC.x, j.puntaC.x, j.cadera.x, j.hombro.x, j.cabeza.x];
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    set(sombra, 'cx', f((x0 + x1) / 2));
    set(sombra, 'cy', '0.6');
    set(sombra, 'rx', f((x1 - x0) / 2 + 6));

    for (const { m, path } of musculos) {
      const a = j[m.seg[0]];
      const b = j[m.seg[1]];
      const ancho = m.seg[1].startsWith('tobillo') ? GROSOR.espinilla : m.seg[1].startsWith('rodilla') ? GROSOR.muslo : def.grosorTronco ?? GROSOR.tronco;
      set(path, 'd', lente(a, b, m, ancho));
      const act = conError ? 0.25 : pose.activos?.[m.id] ?? 1;
      set(path, 'opacity', f(0.35 + 0.65 * act));
    }

    pose.props.forEach((p, i) => {
      if (!props[i]) props[i] = crearProp(p);
      props[i].actualizar(p);
    });

    if (conError) {
      const c = j[def.error.donde];
      set(anillo, 'cx', f(c.x));
      set(anillo, 'cy', f(-c.y));
      const cx = c.x + 19;
      const cy = -c.y - 19;
      set(cruz, 'd', `M${f(cx - 4)},${f(cy - 4)}L${f(cx + 4)},${f(cy + 4)}M${f(cx + 4)},${f(cy - 4)}L${f(cx - 4)},${f(cy + 4)}`);
    }

    const fase = def.fases.find((x) => t >= x.desde && t < x.hasta) ?? def.fases[def.fases.length - 1];
    if (fase !== faseActual) {
      faseActual = fase;
      op.alCambiarFase?.(fase);
    }
    op.alAvanzar?.(t);
  }

  // --- Reproducción ---
  let t = 0;
  let corriendo = false;
  let ultimo = 0;
  let raf = 0;
  let visible = true;

  function cuadro(ahora) {
    if (!corriendo) return;
    const dt = ultimo ? Math.min(0.1, (ahora - ultimo) / 1000) : 0;
    ultimo = ahora;
    t = (t + dt) % def.duracion;
    dibujar(t);
    raf = requestAnimationFrame(cuadro);
  }

  const arrancar = () => {
    if (corriendo || !visible) return;
    corriendo = true;
    ultimo = 0;
    raf = requestAnimationFrame(cuadro);
  };
  const detener = () => {
    corriendo = false;
    cancelAnimationFrame(raf);
  };

  // Ahorra batería: se detiene cuando no está en pantalla.
  let quiere = true;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && quiere) arrancar();
    else detener();
  });
  io.observe(svg);

  dibujar(0);

  return {
    reproducir() { quiere = true; arrancar(); },
    pausar() { quiere = false; detener(); },
    get reproduciendo() { return quiere; },
    ir(seg) { t = ((seg % def.duracion) + def.duracion) % def.duracion; dibujar(t); },
    get tiempo() { return t; },
    mostrarError(si) {
      conError = si;
      marca.setAttribute('visibility', si ? 'visible' : 'hidden');
      svg.classList.toggle('con-error', si);
      dibujar(t);
    },
    destruir() { detener(); io.disconnect(); svg.remove(); },
  };
}
