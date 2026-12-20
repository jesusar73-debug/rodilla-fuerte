// Pruebas en un teléfono simulado (390 x 844, táctil) contra el build de producción.
// Fechas fijas con page.clock: diciembre de 2026, el lunes 7 es la primera sesión.

import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { nuevaSesion } from '../src/logica/plan.ts';
import type { Datos, Ejercicio, Sesion } from '../src/logica/tipos.ts';

const catalogo: Ejercicio[] = JSON.parse(readFileSync(new URL('../src/data/ejercicios.json', import.meta.url), 'utf8')).ejercicios;
const CLAVE = 'rodilla-fuerte.datos.v1';
const dia = (d: number, h = 19) => new Date(2026, 11, d, h, 0);

/** Sesiones terminadas en las fechas dadas, con todas las series hechas (peso 25 lb y `valor`). */
function historial(fechas: Date[], valor = 9): Sesion[] {
  let s: Sesion[] = [];
  for (const f of fechas) {
    const n = nuevaSesion(s, catalogo, 'lb', f);
    for (const [id, filas] of Object.entries(n.ejercicios)) {
      const conPeso = catalogo.find((e) => e.id === id)!.conPeso;
      for (const x of filas) Object.assign(x, { hecho: true, valor, peso: conPeso ? 25 : null });
    }
    s = [...s, { ...n, fin: f.getTime() + 25 * 60_000, dolor: 1, confianza: 8, hinchazon: false }];
  }
  return s;
}

async function sembrar(page: Page, sesiones: Sesion[]) {
  const datos: Datos = { ajustes: { pierna: 'derecha', unidad: 'lb', tema: 'auto', sonido: true, aceptado: true }, sesiones };
  // Solo la primera carga: después la app manda sobre sus datos.
  await page.addInitScript(([k, v]) => {
    if (!sessionStorage.getItem('sembrado')) {
      localStorage.setItem(k, v);
      sessionStorage.setItem('sembrado', '1');
    }
  }, [CLAVE, JSON.stringify(datos)] as const);
}

test('primer uso, sesión A completa, calendario y la B al otro día', async ({ page }) => {
  await page.clock.setFixedTime(dia(7, 19));
  await page.goto('/');

  // Bienvenida: pierna derecha y libras ya marcadas.
  await expect(page.getByRole('heading', { name: 'Tu rutina de rodilla' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Derecha' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByRole('radio', { name: 'Libras (lb)' })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('button', { name: 'Entendido, empezar' }).tap();

  // Sesión del día: A, semana 1, sin nórdico.
  await expect(page.getByRole('heading', { name: 'Sesión A' })).toBeVisible();
  await expect(page.getByText('Semana 1', { exact: true })).toBeVisible();
  const lista = page.getByRole('list', { name: 'Ejercicios' });
  await expect(lista.getByRole('listitem')).toHaveCount(5);
  await page.getByRole('button', { name: 'Empezar sesión A' }).tap();
  await expect(page.getByText('0 de 25 series hechas')).toBeVisible();

  // Peso muerto rumano: subir a 10 lb, marcar las 3 series; el descanso aparece.
  await lista.getByRole('button', { name: /Peso muerto rumano/ }).tap();
  await expect(page.getByRole('heading', { name: 'Peso muerto rumano' })).toBeVisible();
  await expect(page.locator('[data-animacion="peso-muerto-rumano"] svg')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Más peso serie 1' }).tap();
  await expect(page.getByRole('textbox', { name: 'peso serie 1' })).toHaveValue('10');
  await expect(page.getByRole('textbox', { name: 'peso serie 3' })).toHaveValue('10'); // pasa a las siguientes
  await page.getByRole('button', { name: 'Más reps serie 1' }).tap();
  await expect(page.getByRole('textbox', { name: 'reps serie 1' })).toHaveValue('9');
  const marcar = page.getByRole('button', { name: 'Marcar hecha' });
  await marcar.first().tap();
  await expect(page.getByRole('timer', { name: 'Descanso' })).toContainText('1:30');
  await page.getByRole('button', { name: 'Saltar' }).tap();
  await expect(page.getByRole('timer')).toHaveCount(0);
  await marcar.first().tap();
  await marcar.first().tap();
  await expect(page.locator('[data-hecha]')).toHaveCount(3);
  await page.getByRole('button', { name: 'Saltar' }).tap();

  // Step-up: sin descanso entre la operada y la sana de la misma serie.
  await page.getByRole('button', { name: /Siguiente: Step-up/ }).tap();
  await expect(page.getByText('Serie 1 · Derecha (operada)')).toBeVisible();
  await expect(page.getByText('Serie 1 · Izquierda')).toBeVisible();
  await page.getByRole('button', { name: 'Marcar hecha' }).first().tap();
  await expect(page.getByRole('timer')).toHaveCount(0);
  await page.getByRole('button', { name: 'Marcar hecha' }).first().tap();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.getByRole('button', { name: 'Saltar' }).tap();

  // Volver a Hoy, avance guardado; terminar con la encuesta.
  await page.getByRole('button', { name: 'Hoy' }).tap();
  await expect(page.getByText('5 de 25 series hechas')).toBeVisible();
  await page.getByRole('button', { name: 'Terminar sesión' }).tap();
  const guardar = page.getByRole('button', { name: 'Guardar y terminar' });
  await expect(guardar).toBeDisabled();
  await page.getByRole('radiogroup', { name: 'Dolor' }).getByRole('radio', { name: '5 de 10' }).tap();
  await expect(page.getByRole('note')).toContainText('baja la carga');
  await page.getByRole('radiogroup', { name: 'Dolor' }).getByRole('radio', { name: '2 de 10' }).tap();
  await page.getByRole('radiogroup', { name: 'Confianza' }).getByRole('radio', { name: '8 de 10' }).tap();
  await guardar.tap();
  await expect(page.getByRole('heading', { name: 'Sesión A hecha' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Próxima: sesión B' })).toBeVisible();

  // Calendario: el lunes 7 marcado con A, 1/3 esta semana.
  await page.getByRole('link', { name: 'Calendario' }).tap();
  await expect(page.locator('[data-dia="2026-12-07"]')).toHaveAttribute('data-hecho', 'A');
  await expect(page.locator('[data-semana]')).toHaveText('1/3');

  // Historial del peso muerto: una sesión con 10 lb.
  await page.getByRole('link', { name: 'Historial' }).tap();
  await page.getByRole('button', { name: /Peso muerto rumano/ }).tap();
  await expect(page.getByRole('img', { name: /Peso más alto por sesión: 7 dic 10 lb/ })).toBeVisible();

  // Al otro día: pregunta de hinchazón y toca la B; los datos siguen tras recargar.
  await page.clock.setFixedTime(dia(8, 9));
  await page.goto('/');
  await expect(page.getByText(/¿Se hinchó la rodilla después de la sesión del lunes, 7 de diciembre\?/)).toBeVisible();
  await page.getByRole('button', { name: 'No', exact: true }).tap();
  await expect(page.getByRole('region', { name: 'Pregunta de hinchazón' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Sesión B' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Ejercicios' }).getByText('Curl nórdico asistido')).toHaveCount(0);
});

test('semana 7: entra el nórdico; racha semanal; la carga sugerida aparece', async ({ page }) => {
  // Lunes-miércoles-viernes de 6 semanas (7-dic a 15-ene): 18 sesiones, la última fue B.
  const fechas: Date[] = [];
  for (let w = 0; w < 6; w++) for (const d of [0, 2, 4]) fechas.push(new Date(2026, 11, 7 + w * 7 + d, 19));
  await sembrar(page, historial(fechas, 11));
  await page.clock.setFixedTime(new Date(2027, 0, 18, 18)); // lunes de la semana 7
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Sesión A' })).toBeVisible();
  await expect(page.getByText('Semana 7', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /Peso muerto rumano/ }).tap();
  await expect(page.locator('[data-consejo]')).toHaveText('Listo para subir: prueba 27,5 lb (+2-10 %).');
  await page.getByRole('button', { name: 'Hoy' }).tap();

  await page.getByRole('button', { name: 'Empezar sesión A' }).tap();
  await page.getByRole('button', { name: /Peso muerto rumano/ }).tap();
  await expect(page.getByRole('textbox', { name: 'peso serie 1' })).toHaveValue('25'); // lleno con lo de la última vez
  await expect(page.getByRole('textbox', { name: 'reps serie 1' })).toHaveValue('11');

  await page.goto('/#/calendario');
  await expect(page.locator('[data-racha]')).toHaveText('6');
  await expect(page.locator('[data-semana]')).toHaveText('0/3');

  // La sesión B de esta semana ya incluye el curl nórdico.
  const datos = historial([...fechas, new Date(2027, 0, 18, 19)]);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [CLAVE, JSON.stringify({ ajustes: { pierna: 'derecha', unidad: 'lb', tema: 'auto', aceptado: true }, sesiones: datos })] as const);
  await page.clock.setFixedTime(new Date(2027, 0, 20, 18)); // miércoles
  await page.goto('/#/');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Sesión B' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Ejercicios' }).getByText('Curl nórdico asistido')).toBeVisible();
  await page.getByRole('button', { name: /Curl nórdico/ }).tap();
  await expect(page.getByText(/Solo desde la semana 7\. Si arrodillarte molesta más de 3\/10/)).toBeVisible();
});

test('copia de seguridad: exportar y volver a cargar en un teléfono vacío', async ({ page, browser }) => {
  await sembrar(page, historial([dia(7), dia(9), dia(11)]));
  await page.clock.setFixedTime(dia(12, 10));
  await page.goto('/#/ajustes');
  const [descarga] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exportar copia (JSON)' }).tap()]);
  expect(descarga.suggestedFilename()).toBe('rodilla-fuerte-2026-12-12.json');
  const ruta = await descarga.path();
  const copia = JSON.parse(readFileSync(ruta, 'utf8'));
  expect(copia).toMatchObject({ app: 'rodilla-fuerte', version: 1 });
  expect(copia.sesiones).toHaveLength(3);

  // Teléfono nuevo: primer uso, luego importar.
  const otro = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p2 = await otro.newPage();
  await p2.clock.setFixedTime(dia(12, 10));
  await p2.goto('/');
  await p2.getByRole('button', { name: 'Entendido, empezar' }).tap();
  await p2.getByRole('link', { name: 'Ajustes' }).tap();
  // Un archivo ajeno se rechaza sin tocar nada.
  await p2.locator('input[type=file]').setInputFiles({ name: 'otra.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"otra"}') });
  await expect(p2.getByRole('status')).toContainText('no es una copia de Rodilla fuerte');
  p2.once('dialog', (d) => d.accept());
  await p2.locator('input[type=file]').setInputFiles(ruta);
  await expect(p2.getByRole('status')).toContainText('Copia cargada: 3 sesiones.');
  await p2.getByRole('link', { name: 'Calendario' }).tap();
  await expect(p2.locator('[data-dia="2026-12-09"]')).toHaveAttribute('data-hecho', 'B');
  await expect(p2.locator('[data-racha]')).toHaveText('1');
  await otro.close();
});

test('al terminar el descanso vibra y pita; se puede probar y apagar el pitido', async ({ page }) => {
  // Registra las llamadas a vibrar y los pitidos (osciladores que arrancan).
  await page.addInitScript(() => {
    const w = window as unknown as { avisos: string[] };
    w.avisos = [];
    navigator.vibrate = ((p: VibratePattern) => (w.avisos.push(`vibra ${String(p)}`), true)) as Navigator["vibrate"];
    const original = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...a: [number?]) {
      w.avisos.push(`pita ${this.frequency.value}`);
      return original.apply(this, a);
    };
  });
  const avisos = () => page.evaluate(() => (window as unknown as { avisos: string[] }).avisos.splice(0));
  await page.clock.install({ time: dia(7, 19) });
  await sembrar(page, []);
  await page.goto('/');
  await page.getByRole('button', { name: 'Empezar sesión A' }).tap();
  await page.getByRole('button', { name: /Peso muerto rumano/ }).tap();
  await page.getByRole('button', { name: 'Marcar hecha' }).first().tap();
  await expect(page.getByRole('timer')).toContainText('1:30');
  expect(await avisos()).toEqual([]);
  await page.clock.runFor(91_000);
  await expect(page.getByRole('timer')).toContainText('¡Listo!');
  expect(await avisos()).toEqual(['pita 880', 'pita 1175', 'vibra 300,120,300']);

  // Ajustes: sin pitido, y el botón de prueba solo vibra.
  await page.goto('/#/ajustes');
  await page.getByRole('radio', { name: 'Sin pitido' }).tap();
  await page.getByRole('button', { name: 'Probar aviso' }).tap();
  await expect(page.getByRole('status')).toContainText('Aviso enviado');
  expect(await avisos()).toEqual(['vibra 300,120,300']);
});

test('instalable: manifiesto en español con sus íconos', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel=manifest]').getAttribute('href');
  const manifiesto = await (await request.get(href!)).json();
  expect(manifiesto).toMatchObject({ name: 'Rodilla fuerte', lang: 'es', display: 'standalone', orientation: 'portrait' });
  expect(manifiesto.icons.map((i: { purpose: string }) => i.purpose)).toEqual(['any', 'any', 'maskable']);
  for (const i of manifiesto.icons) {
    const r = await request.get(i.src);
    expect(r.status(), i.src).toBe(200);
    expect(r.headers()['content-type']).toContain('image/png');
  }
});

test('funciona sin internet una vez instalada', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Entendido, empezar' }).tap();
  await page.getByRole('button', { name: /Step-up/ }).tap();
  await expect(page.locator('[data-animacion="step-up"] svg')).toBeVisible();
  // Fuentes empaquetadas: cargan sin internet.
  const fuentes = await page.evaluate(async () => {
    await document.fonts.load('800 20px Archivo');
    await document.fonts.load('400 17px "Albert Sans Variable"');
    return [...document.fonts].filter((f) => f.status === 'loaded').map((f) => `${f.family} ${f.weight}`);
  });
  expect(fuentes).toContain('Archivo 800');
  expect(fuentes.some((f) => f.startsWith('Albert Sans Variable'))).toBe(true);
  await context.setOffline(false);
});
