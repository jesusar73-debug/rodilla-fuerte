// Servidor local mínimo para ver la vista previa en el navegador (solo 127.0.0.1).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const puerto = Number(process.env.PORT ?? 5180);

createServer(async (req, res) => {
  const ruta = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const archivo = normalize(join(raiz, ruta.endsWith('/') ? `${ruta}index.html` : ruta));
  if (!archivo.startsWith(normalize(raiz))) return res.writeHead(403).end();
  try {
    const datos = await readFile(archivo);
    res.writeHead(200, { 'content-type': tipos[extname(archivo)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(datos);
  } catch {
    res.writeHead(404).end('No encontrado');
  }
}).listen(puerto, '127.0.0.1', () => console.log(`Vista previa en http://127.0.0.1:${puerto}/`));
