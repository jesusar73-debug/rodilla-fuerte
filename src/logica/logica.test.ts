// Pruebas de la lógica: sesión del día, progresión, calendario y respaldo.
// Corren con `npm run test:logica` (Node sin navegador).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { claveDia } from './fechas.ts';
import { ejerciciosDeSesion, hinchazonPendiente, nuevaSesion, semanaDelPrograma, seriesIniciales, siguienteTipo } from './plan.ts';
import { cargaSugerida, listoParaSubir } from './progresion.ts';
import { celdasDelMes, diasEntrenados, rachaSemanal, sesionesEstaSemana } from './calendario.ts';
import { exportar, importar } from './respaldo.ts';
import { AJUSTES_INICIALES, type Ejercicio, type Sesion } from './tipos.ts';

const catalogo: Ejercicio[] = JSON.parse(readFileSync(new URL('../data/ejercicios.json', import.meta.url), 'utf8')).ejercicios;
const ej = (id: string) => catalogo.find((e) => e.id === id)!;

/** Crea y termina una sesión en la fecha dada, con todas las series hechas con `valor`. */
function hacerSesion(sesiones: Sesion[], fecha: Date, valor?: number): Sesion[] {
  const s = nuevaSesion(sesiones, catalogo, 'lb', fecha);
  for (const filas of Object.values(s.ejercicios)) for (const f of filas) Object.assign(f, { hecho: true, ...(valor ? { valor } : {}) });
  return [...sesiones, { ...s, fin: fecha.getTime() + 25 * 60_000, dolor: 1, confianza: 8 }];
}

// ---------- Sesión del día ----------

test('la primera sesión es A y luego se alternan: A-B-A, B-A-B', () => {
  let s: Sesion[] = [];
  const tipos: string[] = [];
  // Lunes, miércoles y viernes de dos semanas (dic-2026: lunes 7).
  for (const d of [7, 9, 11, 14, 16, 18]) {
    tipos.push(siguienteTipo(s));
    s = hacerSesion(s, new Date(2026, 11, d, 19, 30));
  }
  assert.deepEqual(tipos, ['A', 'B', 'A', 'B', 'A', 'B']);
});

test('una sesión empezada y sin terminar no cambia la que toca', () => {
  let s = hacerSesion([], new Date(2026, 11, 7, 19));
  s = [...s, nuevaSesion(s, catalogo, 'lb', new Date(2026, 11, 9, 19))];
  assert.equal(s[1].tipo, 'B');
  assert.equal(siguienteTipo(s), 'B');
});

test('la semana del programa cuenta desde la semana de la primera sesión', () => {
  const s = hacerSesion([], new Date(2026, 11, 9, 19)); // miércoles
  assert.equal(semanaDelPrograma(s, new Date(2026, 11, 13)), 1); // domingo, misma semana
  assert.equal(semanaDelPrograma(s, new Date(2026, 11, 14)), 2); // lunes siguiente
  assert.equal(semanaDelPrograma(s, new Date(2027, 0, 18)), 7);
  assert.equal(semanaDelPrograma([], new Date()), 1);
});

test('el curl nórdico solo entra en la sesión B desde la semana 7', () => {
  assert.ok(!ejerciciosDeSesion('B', 6, catalogo).some((e) => e.id === 'curl-nordico'));
  assert.ok(ejerciciosDeSesion('B', 7, catalogo).some((e) => e.id === 'curl-nordico'));
  assert.deepEqual(
    ejerciciosDeSesion('A', 1, catalogo).map((e) => e.id),
    ['peso-muerto-rumano', 'step-up', 'puente-una-pierna', 'talones-una-pierna', 'equilibrio-una-pierna'],
  );
});

test('por pierna: cada serie va primero con la operada y luego con la sana', () => {
  const filas = seriesIniciales(ej('step-up'));
  assert.equal(filas.length, 6);
  assert.deepEqual(filas.map((f) => f.lado), ['operada', 'sana', 'operada', 'sana', 'operada', 'sana']);
  assert.ok(filas.every((f) => f.valor === 8 && f.peso === null && !f.hecho));
  const rdl = seriesIniciales(ej('peso-muerto-rumano'));
  assert.equal(rdl.length, 3);
  assert.equal(rdl[0].lado, undefined);
});

test('las series se llenan con el peso y las repeticiones de la última vez', () => {
  const anterior = seriesIniciales(ej('peso-muerto-rumano')).map((f) => ({ ...f, peso: 25, valor: 9, hecho: true }));
  const filas = seriesIniciales(ej('peso-muerto-rumano'), anterior);
  assert.ok(filas.every((f) => f.peso === 25 && f.valor === 9 && !f.hecho));
});

test('la fecha es el día local aunque la sesión sea de noche', () => {
  const s = nuevaSesion([], catalogo, 'lb', new Date(2026, 11, 20, 23, 30));
  assert.equal(s.fecha, '2026-12-20');
  assert.equal(claveDia(new Date(2026, 0, 5)), '2026-01-05');
});

test('la pregunta de hinchazón aparece al día siguiente y solo una vez', () => {
  const s = hacerSesion([], new Date(2026, 11, 7, 19));
  assert.equal(hinchazonPendiente(s, new Date(2026, 11, 7, 22)), undefined);
  assert.equal(hinchazonPendiente(s, new Date(2026, 11, 8, 9))?.id, s[0].id);
  s[0].hinchazon = false;
  assert.equal(hinchazonPendiente(s, new Date(2026, 11, 8, 9)), undefined);
});

// ---------- Progresión ----------

test('progresión: sube solo con 2 sesiones seguidas sobre el objetivo y desde la semana 3', () => {
  const rdl = ej('peso-muerto-rumano'); // objetivo 8-10
  let s = hacerSesion([], new Date(2026, 11, 7, 19), 11);
  assert.equal(listoParaSubir(rdl, s, 3), false, 'una sola sesión no basta');
  s = hacerSesion(s, new Date(2026, 11, 9, 19)); // B: sin peso muerto
  s = hacerSesion(s, new Date(2026, 11, 11, 19), 11);
  assert.equal(listoParaSubir(rdl, s, 3), true);
  assert.equal(listoParaSubir(rdl, s, 2), false, 'semanas 1-2 = técnica');
});

test('progresión: no sube si alguna serie quedó en el objetivo o faltó una', () => {
  const rdl = ej('peso-muerto-rumano');
  let s = hacerSesion([], new Date(2026, 11, 7, 19), 11);
  s = hacerSesion(s, new Date(2026, 11, 9, 19));
  s = hacerSesion(s, new Date(2026, 11, 11, 19), 11);
  s[2].ejercicios[rdl.id][2].valor = 10;
  assert.equal(listoParaSubir(rdl, s, 4), false);
  s[2].ejercicios[rdl.id][2] = { ...s[2].ejercicios[rdl.id][2], valor: 11, hecho: false };
  assert.equal(listoParaSubir(rdl, s, 4), false);
});

test('progresión: por pierna exige las dos piernas, y los de tiempo no cuentan', () => {
  const step = ej('step-up'); // objetivo 8
  let s = hacerSesion([], new Date(2026, 11, 7, 19), 9);
  s = hacerSesion(s, new Date(2026, 11, 9, 19));
  s = hacerSesion(s, new Date(2026, 11, 11, 19), 9);
  assert.equal(listoParaSubir(step, s, 3), true);
  s[2].ejercicios[step.id][5].valor = 8; // la sana de la 3.ª serie
  assert.equal(listoParaSubir(step, s, 3), false);
  assert.equal(listoParaSubir(ej('equilibrio-una-pierna'), s, 9), false);
});

test('carga sugerida: entre +2 y +10 % en pasos de mancuerna', () => {
  assert.equal(cargaSugerida(50, 'lb'), 52.5);
  assert.equal(cargaSugerida(100, 'lb'), 105);
  assert.equal(cargaSugerida(20, 'lb'), 22.5); // mínimo un paso
  assert.equal(cargaSugerida(30, 'kg'), 32);
  for (const p of [40, 60, 80, 120]) {
    const n = cargaSugerida(p, 'lb');
    assert.ok(n >= p * 1.02 && n <= p * 1.1, `${p} → ${n}`);
  }
});

// ---------- Calendario ----------

test('calendario: marca los días entrenados con su sesión', () => {
  let s = hacerSesion([], new Date(2026, 11, 7, 19));
  s = hacerSesion(s, new Date(2026, 11, 9, 19));
  s = [...s, nuevaSesion(s, catalogo, 'lb', new Date(2026, 11, 11, 19))]; // sin terminar: no cuenta
  const dias = diasEntrenados(s);
  assert.deepEqual([...dias.entries()], [['2026-12-07', ['A']], ['2026-12-09', ['B']]]);
});

test('calendario: el mes empieza en lunes', () => {
  const celdas = celdasDelMes(2026, 11); // dic-2026 empieza en martes
  assert.equal(celdas[0], null);
  assert.equal(celdas[1]?.getDate(), 1);
  assert.equal(celdas.filter(Boolean).length, 31);
});

test('racha semanal: semanas seguidas con 3 sesiones; la semana actual no la rompe', () => {
  let s: Sesion[] = [];
  for (const d of [30, 2, 4]) s = hacerSesion(s, new Date(2026, d === 30 ? 10 : 11, d, 19)); // semana del 30-nov
  for (const d of [7, 9, 11]) s = hacerSesion(s, new Date(2026, 11, d, 19));
  assert.equal(rachaSemanal(s, new Date(2026, 11, 12)), 2);
  assert.equal(rachaSemanal(s, new Date(2026, 11, 15)), 2, 'lunes de la semana nueva: aún no rompe');
  s = hacerSesion(s, new Date(2026, 11, 15, 19));
  assert.equal(sesionesEstaSemana(s, new Date(2026, 11, 16)), 1);
  assert.equal(rachaSemanal(s, new Date(2026, 11, 22)), 0, 'semana pasada con 1 sesión: se rompe');
  for (const d of [16, 18]) s = hacerSesion(s, new Date(2026, 11, d, 19));
  assert.equal(rachaSemanal(s, new Date(2026, 11, 19)), 3);
});

// ---------- Respaldo ----------

test('respaldo: exportar e importar devuelve los mismos datos', () => {
  let s = hacerSesion([], new Date(2026, 11, 7, 19));
  s[0].hinchazon = false;
  s = [...s, nuevaSesion(s, catalogo, 'lb', new Date(2026, 11, 9, 19))];
  const datos = { ajustes: { ...AJUSTES_INICIALES, aceptado: true, pierna: 'derecha' as const }, sesiones: s };
  const texto = exportar(datos, new Date(2026, 11, 9, 20));
  assert.equal(JSON.parse(texto).version, 1);
  assert.deepEqual(importar(texto), datos);
});

test('respaldo: rechaza archivos ajenos, dañados o de otra versión', () => {
  assert.throws(() => importar('hola'), /no es JSON/);
  assert.throws(() => importar('{"app":"otra"}'), /no es una copia de Rodilla/);
  assert.throws(() => importar('{"app":"rodilla-fuerte","version":9,"sesiones":[]}'), /versión/);
  assert.throws(() => importar('{"app":"rodilla-fuerte","version":1,"sesiones":[{"id":"x"}]}'), /dañadas/);
  const ok = importar('{"app":"rodilla-fuerte","version":1,"sesiones":[]}');
  assert.equal(ok.ajustes.unidad, 'lb');
});
