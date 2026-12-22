// Writes the static pages, sitemap and robots file. Run: node src/build.mjs
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { icon, button, arrowLink, outLink, tidy, EMAIL, SITE } from './parts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = [];
for (const file of ['./pages-core.mjs', './pages-trust.mjs']) {
  if (existsSync(new URL(file, import.meta.url))) pages.push(...(await import(file)).default);
}
const NAV = [['/hire-talent/', 'Hire talent'], ['/client-results/', 'Client results'], ['/about/', 'About'], ['/contact/', 'Contact']]
  .filter(([href]) => pages.some((p) => p.path === href));

const logo = `<img src="/images/logo-trim.png" alt="Golden Pipit Recruiting" width="90" height="64">`;

function layout(p) {
  const current = (href) => (href === p.path ? ' aria-current="page"' : '');
  const head = p.index === false
    ? `<meta name="robots" content="noindex">`
    : `<link rel="canonical" href="${SITE}${p.path}">`;
  return `<!doctype html>
<html lang="en-GB" data-brand="golden-pipit">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.description}">
${head}
<link rel="icon" href="/images/logo-trim.png">
<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/website.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="header"><div class="shell navigation">
<a class="brand" href="/">${logo}</a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu">${icon('menu', 24)}</button>
<nav id="nav" aria-label="Main">${NAV.map(([h, l]) => `<a href="${h}"${current(h)}>${l}</a>`).join('')}${p.path === '/contact/' ? '' : button('/contact/', 'Discuss a hire', 'primary header-cta')}</nav>
</div></header>
<main id="main">
${tidy(p.body)}
</main>
<footer><div class="shell footer-inner">
<a class="brand" href="/">${logo}</a>
<div class="footer-links">
<a href="mailto:${EMAIL}" data-contact="email">${EMAIL}</a>
${outLink('https://www.linkedin.com/company/golden-pipit-recruiting/', 'LinkedIn')}
${p.path === '/contact/' ? '' : outLink('https://goldenpipitcareers.com/', 'Looking for work?')}
</div>
<small>© 2026 Golden Pipit Recruiting</small>
</div></footer>
<script src="/site.js" defer></script>
</body>
</html>
`;
}

for (const p of pages) {
  const out = join(root, p.file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, layout(p));
}
const routes = pages.filter((p) => p.index !== false).map((p) => p.path);
writeFileSync(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `<url><loc>${SITE}${r}</loc></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages; ${routes.length} in sitemap.`);
