import { FACEBOOK_URL } from '../lib/catalog.js';

export const STAR = `<svg class="star" viewBox="0 0 80 80" aria-hidden="true"><path d="M40 2 43.4 36.6 40 40 36.6 36.6ZM40 78 36.6 43.4 40 40 43.4 43.4ZM2 40 36.6 36.6 40 40 36.6 43.4ZM78 40 43.4 43.4 40 40 43.4 36.6Z"/><path opacity=".72" d="M14 14 38 34 40 40 34 38ZM66 66 42 46 40 40 46 42ZM66 14 46 38 40 40 42 34ZM14 66 34 42 40 40 38 46Z"/></svg>`;

const NAV = [
  ['/#packages', 'Packages'],
  ['/rooms', 'Rooms'],
  ['/track', 'Track booking'],
];

/** A photo in two sizes, so phones don't download the desktop one. */
export const photo = (name, alt, { sizes = '100vw', eager = false, className = '' } = {}) =>
  `<img${className ? ` class="${className}"` : ''} src="/img/${name}-1000.webp" srcset="/img/${name}-560.webp 560w, /img/${name}-1000.webp 1000w" sizes="${sizes}" width="1000" height="563" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;

export function layout({ path, title, description, body, script, head = '', noindex = false, bare = false }, siteUrl) {
  const url = siteUrl + (path === '/' ? '/' : path);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#0b1120">
${noindex ? '<meta name="robots" content="noindex">' : ''}
${siteUrl && !noindex ? `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="AuroHeim">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${siteUrl}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="AuroHeim: Where Golden Dawn Meets Nordic Calm">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/federo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/hanken-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css">
${script ? `<script type="module" src="/js/${script}"></script>` : ''}
${head}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/" aria-label="AuroHeim home">${STAR}<span>AuroHeim</span></a>
    ${bare ? '' : `<nav aria-label="Main">${NAV.map(([href, label]) => `<a href="${href}"${href === path ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <a class="btn btn-small" href="/booking"${path === '/booking' ? ' aria-current="page"' : ''}>Book</a>`}
  </div>
</header>
<main id="main">
${body}
</main>
${bare ? '' : `<footer class="site-footer">
  <div class="wrap">
    <p class="brand">${STAR}<span>AuroHeim</span></p>
    <p>Patience Corner Generosity, Rosario Village<br>Iyam, Lucena City</p>
    <ul>
      <li><a href="/booking">Book a date</a></li>
      <li><a href="/track">Track booking</a></li>
      <li><a href="${FACEBOOK_URL}" target="_blank" rel="noopener">Facebook</a></li>
      <li><a href="/admin" rel="nofollow">Staff sign-in</a></li>
    </ul>
  </div>
</footer>`}
</body>
</html>
`;
}
