// Writes the finished website into dist/. Vercel runs this on every deploy.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { layout } from '../site/layout.js';
import home from '../site/pages/home.js';
import rooms from '../site/pages/rooms.js';
import booking from '../site/pages/booking.js';
import track from '../site/pages/track.js';
import admin from '../site/pages/admin.js';
import notFound from '../site/pages/404.js';

const root = new URL('../', import.meta.url);
const at = (path) => new URL(path, root);

// Link previews on Facebook need full addresses. Vercel provides the domain during a build.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = (process.env.SITE_URL || (host ? `https://${host}` : '')).replace(/\/$/, '');

export async function build() {
  await rm(at('dist'), { recursive: true, force: true });
  await mkdir(at('dist'), { recursive: true });
  await cp(at('site/static'), at('dist'), { recursive: true });
  for (const shared of ['catalog.js', 'rules.js']) await cp(at(`lib/${shared}`), at(`dist/js/${shared}`));

  const pages = [home, rooms, booking, track, admin, notFound].map((page) => page(siteUrl));
  for (const page of pages) {
    const file = page.path === '/' ? 'index' : page.path.slice(1);
    await writeFile(at(`dist/${file}.html`), layout(page, siteUrl));
  }

  await writeFile(at('dist/robots.txt'), `User-agent: *\nDisallow: /api/\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`);
  if (siteUrl) {
    const urls = pages.filter((p) => !p.noindex).map((p) => `<url><loc>${siteUrl}${p.path}</loc></url>`).join('');
    await writeFile(at('dist/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
  }
  return pages.length;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(`Built ${await build()} pages into dist/`);
