// Genera los PNG del ícono (192, 512 y "maskable") a partir de public/icons/icon.svg con Chromium de Playwright.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const svg = await readFile(new URL('../public/icons/icon.svg', import.meta.url), 'utf8');
const navegador = await chromium.launch();
const pagina = await navegador.newPage();
async function png(tam, archivo, { maskable = false } = {}) {
  await pagina.setViewportSize({ width: tam, height: tam });
  // Maskable: fondo completo y el dibujo dentro de la zona segura (80 %).
  const cuerpo = maskable
    ? `<div style="width:${tam}px;height:${tam}px;background:#15171a;display:grid;place-items:center"><div style="width:${tam * 0.8}px;height:${tam * 0.8}px">${svg}</div></div>`
    : `<div style="width:${tam}px;height:${tam}px">${svg}</div>`;
  await pagina.setContent(`<html><body style="margin:0;background:transparent">${cuerpo}</body></html><style>svg{width:100%;height:100%;display:block}</style>`);
  await pagina.screenshot({ path: fileURLToPath(new URL(`../public/icons/${archivo}`, import.meta.url)), omitBackground: !maskable });
  console.log('Listo', archivo);
}
await png(192, 'icon-192.png');
await png(512, 'icon-512.png');
await png(512, 'maskable-512.png', { maskable: true });
await navegador.close();
