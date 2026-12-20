// Mide los ángulos de cada animación y revisa que la técnica cumpla las metas.
// Uso: npm run medir
import rdl from '../src/anim/ejercicios/peso-muerto-rumano.js';
import curl from '../src/anim/ejercicios/curl-deslizante.js';
import stepUp, { ALTO_CAJA, CAJA, TOBILLO_ARRIBA } from '../src/anim/ejercicios/step-up.js';
import puente from '../src/anim/ejercicios/puente-una-pierna.js';
import talones, { BOLA } from '../src/anim/ejercicios/talones-una-pierna.js';
import equilibrio from '../src/anim/ejercicios/equilibrio-una-pierna.js';
import sentadilla, { SILLA } from '../src/anim/ejercicios/sentadilla-silla.js';
import zancada from '../src/anim/ejercicios/zancada-corta.js';
import plancha, { CODO } from '../src/anim/ejercicios/plancha-lateral.js';
import nordico, { RODILLA } from '../src/anim/ejercicios/curl-nordico.js';
import { anguloEn, inclinacion, CUERPO, largo, resta } from '../src/anim/geometria.js';

let fallas = 0;
const revisa = (ok, texto) => {
  if (!ok) fallas++;
  console.log(`  ${ok ? 'OK ' : 'MAL'} ${texto}`);
};
const r1 = (n) => Math.round(n * 10) / 10;

function muestras(def) {
  const ts = [0, 0.25, 0.5, 0.75].map((k) => k * def.duracion);
  for (const fz of def.fases) ts.push(fz.desde);
  return [...new Set(ts.map(r1))].sort((a, b) => a - b);
}

// --- Peso muerto rumano ---
console.log('\nPeso muerto rumano');
const medioPie = (CUERPO.punta - CUERPO.talon) / 2;
let maxTronco = 0;
let minFlex = 999;
let maxFlex = 0;
for (const t of muestras(rdl)) {
  const { j } = rdl.pose(t);
  const flex = 180 - anguloEn(j.cadera, j.rodillaC, j.tobilloC);
  const tronco = inclinacion(j.cadera, j.hombro);
  const espinilla = inclinacion(j.tobilloC, j.rodillaC);
  const lumbarVsDorsal = Math.abs(inclinacion(j.cadera, j.medio) - inclinacion(j.medio, j.hombro));
  maxTronco = Math.max(maxTronco, tronco);
  minFlex = Math.min(minFlex, flex);
  maxFlex = Math.max(maxFlex, flex);
  console.log(
    `  t=${t.toFixed(1)}s  rodilla ${r1(flex)}°  tronco ${r1(tronco)}°  espinilla ${r1(espinilla)}°  ` +
      `cadera x ${r1(j.cadera.x)}  pesa x ${r1(j.manoC.x)} y ${r1(j.manoC.y)}  rodilla y ${r1(j.rodillaC.y)}`,
  );
  revisa(lumbarVsDorsal < 0.01, 'espalda neutra (lumbar y dorsal en línea)');
  revisa(Math.abs(j.manoC.x - medioPie) <= 4, 'pesa sobre la mitad del pie (±4 cm)');
  revisa(Math.abs(espinilla) <= 8, 'espinilla casi vertical (≤8°)');
}
revisa(minFlex >= 12 && maxFlex <= 25, `rodilla suave y casi fija: ${r1(minFlex)}° → ${r1(maxFlex)}° (meta 12-25°)`);
revisa(maxTronco >= 45 && maxTronco <= 75, `tronco abajo ${r1(maxTronco)}° (meta 45-75°)`);
const abajo = rdl.pose(3.2).j;
revisa(abajo.manoC.y < abajo.rodillaC.y, `pesas abajo bajo la rodilla (${r1(abajo.manoC.y)} < ${r1(abajo.rodillaC.y)})`);
const conErr = rdl.pose(3.2, true).j;
const curva = Math.abs(inclinacion(conErr.cadera, conErr.medio) - inclinacion(conErr.medio, conErr.hombro));
revisa(curva > 20, `versión con error sí se ve redonda (${r1(curva)}° de curva)`);

// --- Curl deslizante ---
console.log('\nCurl deslizante con toalla');
let minK = 999;
let maxK = 0;
for (const t of muestras(curl)) {
  const { j } = curl.pose(t);
  const flex = 180 - anguloEn(j.cadera, j.rodillaC, j.tobilloC);
  // Altura de la cadera contra la línea hombro → rodilla (0 = en línea).
  const k = (j.cadera.x - j.hombro.x) / (j.rodillaC.x - j.hombro.x);
  const yLinea = j.hombro.y + (j.rodillaC.y - j.hombro.y) * k;
  const desvio = j.cadera.y - yLinea;
  minK = Math.min(minK, flex);
  maxK = Math.max(maxK, flex);
  console.log(
    `  t=${t.toFixed(1)}s  rodilla ${r1(flex)}°  cadera y ${r1(j.cadera.y)}  rodilla y ${r1(j.rodillaC.y)}  ` +
      `talón x ${r1(j.talonC.x)}  desvío cadera ${r1(desvio)}`,
  );
  revisa(desvio >= -0.5, 'cadera no cae bajo la línea hombro–rodilla');
  revisa(Math.abs(j.talonC.y - 1.5) < 0.01, 'talón sobre la toalla, en el piso');
  revisa(j.cadera.y >= 12.5, 'cadera no atraviesa el piso');
}
revisa(maxK >= 90 && maxK <= 110, `recogido ${r1(maxK)}° (meta 90-110°)`);
revisa(minK >= 10 && minK <= 30, `estirado ${r1(minK)}° (meta 10-30°)`);
const e = curl.pose(2.0, true).j;
const b = curl.pose(2.0).j;
revisa(e.cadera.y < b.cadera.y - 2, `versión con error: la cadera sí cae (${r1(e.cadera.y)} vs ${r1(b.cadera.y)})`);

const flexion = (j, s) => 180 - anguloEn(j[`cadera${s}`] ?? j.cadera, j[`rodilla${s}`], j[`tobillo${s}`]);
const huesos = (j, s) => {
  const c = j[`cadera${s}`] ?? j.cadera;
  return Math.max(Math.abs(largo(resta(j[`rodilla${s}`], c)) - CUERPO.muslo), Math.abs(largo(resta(j[`tobillo${s}`], j[`rodilla${s}`])) - CUERPO.espinilla));
};
const cada = (def, fn, error = false) => {
  for (let t = 0; t < def.duracion; t += 0.05) fn(def.pose(t, error).j, t);
};

// --- Step-up ---
console.log('\nStep-up a escalón');
{
  const ini = stepUp.pose(0).j;
  const top = stepUp.pose(2.0).j;
  console.log(`  rodilla derecha al empezar ${r1(flexion(ini, 'C'))}°, arriba ${r1(flexion(top, 'C'))}°`);
  revisa(flexion(ini, 'C') >= 85 && flexion(ini, 'C') <= 95, 'rodilla a ~90° al empezar (85-95°)');
  revisa(flexion(top, 'C') <= 10, 'arriba la pierna queda casi estirada (≤10°)');
  for (const err of [false, true]) {
    let peorHueso = 0;
    let choca = false;
    cada(stepUp, (j) => {
      peorHueso = Math.max(peorHueso, huesos(j, 'C'), huesos(j, 'L'));
      // El pie izquierdo no atraviesa el escalón (salvo cuando está apoyado encima).
      for (const q of [j.talonL, j.puntaL, j.tobilloL]) if (q.x > CAJA.x + 0.5 && q.x < CAJA.x + CAJA.ancho && q.y < ALTO_CAJA - 0.5) choca = true;
      if (Math.hypot(j.tobilloC.x - TOBILLO_ARRIBA.x, j.tobilloC.y - TOBILLO_ARRIBA.y) > 0.01) choca = true;
    }, err);
    revisa(peorHueso < 0.3, `${err ? 'con error: ' : ''}huesos sin estirarse (máx. ${r1(peorHueso)} cm)`);
    revisa(!choca, `${err ? 'con error: ' : ''}el pie no atraviesa el escalón y el derecho no se mueve`);
  }
  const e = stepUp.pose(0.85, true).j;
  revisa(e.talonL.y > 4, `con error: el talón de abajo se despega (${r1(e.talonL.y)} cm)`);
}

// --- Puente a una pierna ---
console.log('\nPuente a una pierna');
{
  const abajo = puente.pose(0).j;
  const arriba = puente.pose(2.0).j;
  const enLinea = (j) => {
    const k = (j.cadera.x - j.hombro.x) / (j.rodillaC.x - j.hombro.x);
    return j.cadera.y - (j.hombro.y + (j.rodillaC.y - j.hombro.y) * k);
  };
  console.log(`  cadera abajo ${r1(abajo.cadera.y)} → arriba ${r1(arriba.cadera.y)} cm; rodilla arriba ${r1(flexion(arriba, 'C'))}°`);
  revisa(Math.abs(enLinea(arriba)) < 1, `arriba: hombro, cadera y rodilla en línea (desvío ${r1(enLinea(arriba))} cm)`);
  revisa(flexion(arriba, 'C') >= 80 && flexion(arriba, 'C') <= 100, 'rodilla de apoyo ~90° arriba');
  revisa(abajo.cadera.y >= 12.4, 'abajo la cadera toca el piso sin atravesarlo');
  const muslos = Math.abs(inclinacion(arriba.cadera, arriba.rodillaC) - inclinacion(arriba.caderaL, arriba.rodillaL));
  revisa(muslos < 0.5, 'la pierna libre va paralela al muslo que trabaja');
  let peor = 0;
  cada(puente, (j) => (peor = Math.max(peor, huesos(j, 'C'))));
  revisa(peor < 0.3, `pie fijo en el piso sin estirar huesos (máx. ${r1(peor)} cm)`);
  revisa(enLinea(puente.pose(2.0, true).j) > 5, 'con error: la cadera sube de más (lumbar arqueada)');
}

// --- Elevación de talones ---
console.log('\nElevación de talones a una pierna');
{
  let maxFlex = 0;
  let bola = 0;
  cada(talones, (j) => {
    maxFlex = Math.max(maxFlex, flexion(j, 'C'));
    bola = Math.max(bola, Math.hypot(j.bolaC.x - BOLA.x, j.bolaC.y - BOLA.y));
  });
  const arriba = talones.pose(1.6).j;
  console.log(`  talón arriba ${r1(arriba.talonC.y)} cm, tobillo sube ${r1(arriba.tobilloC.y - CUERPO.alturaTobillo)} cm`);
  revisa(maxFlex <= 8, `rodilla estirada todo el tiempo (máx. ${r1(maxFlex)}°)`);
  revisa(bola < 0.01, 'gira sobre la bola del pie sin deslizarse');
  revisa(arriba.tobilloC.y - CUERPO.alturaTobillo >= 6, 'sube alto (tobillo ≥ 6 cm)');
  const baja = talones.fases.find((f) => f.tipo === 'baja');
  revisa(baja.hasta - baja.desde >= 2 && baja.hasta - baja.desde <= 3, 'baja en 2-3 s');
  let maxErr = 0;
  cada(talones, (j) => (maxErr = Math.max(maxErr, j.tobilloC.y - CUERPO.alturaTobillo)), true);
  revisa(maxErr < 4, `con error: rango corto (${r1(maxErr)} cm)`);
}

// --- Equilibrio ---
console.log('\nEquilibrio en una pierna (de frente)');
{
  let peorPelvis = 0;
  let peorRodilla = 0;
  cada(equilibrio, (j) => {
    peorPelvis = Math.max(peorPelvis, Math.abs(inclinacion(j.caderaC, j.caderaL) - 90));
    peorRodilla = Math.max(peorRodilla, Math.abs(j.rodillaC.x - (j.caderaC.x + j.tobilloC.x) / 2));
  });
  revisa(peorPelvis < 2, `cadera nivelada (máx. ${r1(peorPelvis)}° de inclinación)`);
  revisa(peorRodilla < 2, `rodilla sobre la línea cadera–pie (máx. ${r1(peorRodilla)} cm)`);
  const e = equilibrio.pose(3.0, true).j;
  revisa(e.rodillaC.x - (e.caderaC.x + e.tobilloC.x) / 2 > 5, 'con error: la rodilla se va hacia adentro');
}

// --- Sentadilla a silla ---
console.log('\nSentadilla a silla');
{
  let maxFlex = 0;
  let peorHueso = 0;
  cada(sentadilla, (j) => {
    maxFlex = Math.max(maxFlex, flexion(j, 'C'));
    peorHueso = Math.max(peorHueso, huesos(j, 'C'));
  });
  const abajo = sentadilla.pose(3.1).j;
  const gluteo = abajo.cadera.y - 11; // borde de abajo del cuerpo
  console.log(`  rodilla máx. ${r1(maxFlex)}°; cadera abajo y ${r1(abajo.cadera.y)}; asiento ${SILLA.asiento}`);
  revisa(maxFlex >= 85 && maxFlex <= 91, 'baja hasta ~90° de rodilla y no más');
  revisa(Math.abs(gluteo - SILLA.asiento) <= 4, `roza la silla sin sentarse (${r1(gluteo - SILLA.asiento)} cm)`);
  revisa(abajo.cadera.x < SILLA.x && abajo.cadera.x > SILLA.x - SILLA.profundidad, 'la cadera queda sobre el asiento');
  revisa(Math.abs(abajo.manoC.x - 7) < 10, `mancuerna cerca de la mitad del pie (x ${r1(abajo.manoC.x)})`);
  revisa(peorHueso < 0.3, 'huesos sin estirarse');
}

// --- Zancada corta ---
console.log('\nZancada estática de rango corto');
{
  let maxFlex = 0;
  let minRodillaAtras = 999;
  let peor = 0;
  cada(zancada, (j) => {
    maxFlex = Math.max(maxFlex, flexion(j, 'C'));
    minRodillaAtras = Math.min(minRodillaAtras, j.rodillaL.y);
    peor = Math.max(peor, huesos(j, 'C'), huesos(j, 'L'));
  });
  console.log(`  rodilla adelante máx. ${r1(maxFlex)}°; rodilla de atrás mín. ${r1(minRodillaAtras)} cm del piso`);
  revisa(maxFlex >= 65 && maxFlex <= 90, 'rango corto: rodilla adelante entre 65° y 90°');
  revisa(minRodillaAtras > 20, 'la rodilla de atrás queda lejos del piso (>20 cm)');
  revisa(peor < 0.3, 'huesos sin estirarse');
  let minErr = 999;
  cada(zancada, (j) => (minErr = Math.min(minErr, j.rodillaL.y)), true);
  revisa(minErr < 8.5, `con error: la rodilla de atrás llega al piso (${r1(minErr)} cm)`);
}

// --- Plancha lateral ---
console.log('\nPlancha lateral (de frente)');
{
  const arriba = plancha.pose(2.5).j;
  const recta = Math.abs(inclinacion(arriba.cadera, arriba.hombro) - inclinacion(arriba.tobilloC, arriba.caderaC));
  const brazo = inclinacion(CODO, arriba.hombroC);
  console.log(`  arriba: cuerpo ${r1(recta)}° de quiebre; brazo de apoyo ${r1(brazo)}° de la vertical`);
  revisa(recta < 3, 'arriba el cuerpo queda recto de hombro a pies');
  revisa(Math.abs(brazo) < 6, 'codo justo debajo del hombro');
  const err = plancha.pose(2.5, true).j;
  revisa(arriba.caderaC.y - err.caderaC.y > 6, `con error: la cadera cae (${r1(arriba.caderaC.y - err.caderaC.y)} cm)`);
}

// --- Curl nórdico ---
console.log('\nCurl nórdico asistido');
{
  let peorLinea = 0;
  let manosPiso = false;
  cada(nordico, (j, t) => {
    peorLinea = Math.max(peorLinea, Math.abs(inclinacion(RODILLA, j.cadera) - inclinacion(j.cadera, j.hombro)));
    if (t > 3.6 && t < 4.6 && j.manoC.y < 6) manosPiso = true;
  });
  const abajo = nordico.pose(3.4).j;
  console.log(`  inclinación al frenar ${r1(inclinacion(RODILLA, abajo.hombro))}°`);
  revisa(peorLinea < 0.5, 'cuerpo recto de rodillas a cabeza (sin doblar la cadera)');
  revisa(manosPiso, 'frena con las manos en el piso');
  const lenta = nordico.fases.find((f) => f.tipo === 'baja');
  revisa(lenta.hasta - lenta.desde >= 3, 'la bajada dura 3 s o más');
  const e = nordico.pose(3.4, true).j;
  revisa(Math.abs(inclinacion(RODILLA, e.cadera) - inclinacion(e.cadera, e.hombro)) > 30, 'con error: dobla la cadera');
}

// Bucle sin saltos: el primer y el último cuadro son iguales.
for (const def of [rdl, curl, stepUp, puente, talones, equilibrio, sentadilla, zancada, plancha, nordico]) {
  const a = def.pose(0).j;
  const z = def.pose(def.duracion - 1e-6).j;
  const salto = Math.max(...Object.keys(a).map((n) => Math.hypot(a[n].x - z[n].x, a[n].y - z[n].y)));
  revisa(salto < 0.05, `${def.id}: bucle sin salto (${r1(salto)} cm)`);
  revisa(def.duracion >= 4 && def.duracion <= 6, `${def.id}: dura ${def.duracion} s (meta 4-6 s)`);
}

console.log(fallas ? `\n${fallas} revisiones fallaron` : '\nTodo en orden');
process.exit(fallas ? 1 : 0);
