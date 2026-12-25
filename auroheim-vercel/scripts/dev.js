// Local preview: npm run dev, then open http://localhost:3000
// Bookings are kept in memory and disappear when this stops, unless .env.local has Redis keys.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
if (existsSync(`${root}.env.local`)) process.loadEnvFile(`${root}.env.local`);
const { build } = await import('./build.js');
await build();

const API = {};
for (const name of ['availability', 'bookings', 'booking', 'admin/session', 'admin/bookings']) {
  API[`/api/${name}`] = await import(`../api/${name}.js`);
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const config = JSON.parse(await readFile(`${root}vercel.json`, 'utf8'));
const pageHeaders = Object.fromEntries(config.headers[0].headers.map((h) => [h.key, h.value]));

async function answer(req) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) {
    const handler = API[url.pathname]?.[req.method];
    if (!handler) return new Response('Not found', { status: API[url.pathname] ? 405 : 404 });
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    return handler(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
  }
  const path = normalize(decodeURIComponent(url.pathname));
  if (path.endsWith('.html')) return new Response(null, { status: 308, headers: { Location: path.replace(/(index)?\.html$/, '') + url.search } });
  const file = path === '/' ? '/index.html' : extname(path) ? path : `${path}.html`;
  for (const [name, status] of [[file, 200], ['/404.html', 404]]) {
    for (const dir of ['site/static', 'dist']) {
      const full = `${root}${dir}${name}`;
      if (existsSync(full)) return new Response(await readFile(full), { status, headers: { ...pageHeaders, 'Content-Type': TYPES[extname(name)] || 'application/octet-stream' } });
    }
  }
}

const port = Number(process.env.PORT) || 3000;
createServer(async (req, res) => {
  try {
    const response = await answer(req);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.writeHead(500).end('Server error');
  }
}).listen(port, () => console.log(`AuroHeim is running at http://localhost:${port}`));
