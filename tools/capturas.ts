// Capturas de la app en un teléfono simulado, con datos de ejemplo (no reales).
// Uso: con `npm run preview` corriendo, `node tools/capturas.ts [carpeta]`.

import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { nuevaSesion } from '../src/logica/plan.ts';
import type { Ejercicio, Sesion } from '../src/logica/tipos.ts';

const salida = process.argv[2] ?? 'capturas';
mkdirSync(salida, { recursive: true });
const catalogo: Ejercicio[] = JSON.parse(readFileSync(new URL('../src/data/ejercicios.json', import.meta.url), 'utf8')).ejercicios;

// 7 sesiones de ejemplo en dic-2026 (lun-mié-vie), cargas que suben poco a poco.
let s: Sesion[] = [];
[4, 7, 9, 11, 14, 16, 18].forEach((d, k) => {
  const f = new Date(2026, 11, d, 19);
  const n = nuevaSesion(s, catalogo, 'lb', f);
  for (const [id, filas] of Object.entries(n.ejercicios)) {
    const e = catalogo.find((x) => x.id === id)!;
    filas.forEach((x) => Object.assign(x, { hecho: true, valor: e.objetivo.min + (k % 3), peso: e.conPeso ? 20 + 2.5 * Math.floor(k / 2) : null }));
  }
  s.push({ ...n, fin: f.getTime() + 1_500_000, dolor: k % 3, confianza: 6 + (k % 4), hinchazon: false });
});
const datos = JSON.stringify({ ajustes: { pierna: 'derecha', unidad: 'lb', tema: 'claro', aceptado: true }, sesiones: s });

const nav = await chromium.launch();
const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
await ctx.addInitScript((d) => localStorage.setItem('rodilla-fuerte.datos.v1', d), datos);
const p = await ctx.newPage();
await p.clock.setFixedTime(new Date(2026, 11, 21, 18));
const base = 'http://localhost:4173/';
const foto = async (n: string) => {
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${salida}/${n}.png` });
  console.log('Listo', n);
};

await p.goto(base);
await p.getByRole('button', { name: 'Empezar sesión B' }).tap();
await foto('1-hoy');
await p.getByRole('button', { name: /Sentadilla a silla/ }).tap();
await p.clock.setFixedTime(new Date(2026, 11, 21, 18, 0, 1));
await foto('2-ejercicio');
await p.getByRole('button', { name: 'Marcar hecha' }).first().tap();
await p.locator('[aria-label=Series]').scrollIntoViewIfNeeded();
await p.evaluate(() => document.querySelector('[aria-label=Series]')!.scrollIntoView());
await foto('3-series-y-descanso');
await p.goto(`${base}#/cierre`);
await p.getByRole('radiogroup', { name: 'Dolor' }).getByRole('radio', { name: '2 de 10' }).tap();
await p.getByRole('radiogroup', { name: 'Confianza' }).getByRole('radio', { name: '8 de 10' }).tap();
await foto('4-cierre');
await p.goto(`${base}#/calendario`);
await foto('5-calendario');
await p.goto(`${base}#/historial/sentadilla-silla`);
await foto('6-historial');
await nav.close();
