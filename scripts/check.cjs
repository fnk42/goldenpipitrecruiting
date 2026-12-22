// Layout, link, metadata, keyboard and motion checks against a locally served copy.
//   python3 -m http.server 8792 &
//   CHROME=/path/to/chrome-headless NODE_PATH=/path/with/playwright-core node scripts/check.cjs http://127.0.0.1:8792
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');

const base = process.argv[2] || 'http://127.0.0.1:8792';
const root = path.join(__dirname, '..');
const routes = [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
const all = [...routes, '/thanks/', '/404.html'];
const fails = [];
const fail = (where, what) => fails.push(`${where}: ${what}`);

function layout() {
  const out = [];
  const vis = (el) => el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('.hp,.skip');
  const lineCount = (el) => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].filter((x) => x.width).map((x) => Math.round(x.top / 6))).size; };
  const seen = new Set();
  for (const el of document.querySelectorAll('h1,h2,h3,p,li,dt,dd,blockquote,label,a,button,figcaption span,small')) {
    if (!vis(el) || seen.has(el)) continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const words = []; let n;
    while ((n = walker.nextNode())) {
      // Non-breaking spaces join words, so split on ordinary white space only.
      for (const m of n.textContent.matchAll(/[^ \t\n\r]+/g)) {
        const parts = [...m[0].matchAll(/[^\u00a0]+/g)];
        for (const part of parts) {
          const r = document.createRange(); r.setStart(n, m.index + part.index); r.setEnd(n, m.index + part.index + part[0].length);
          const rects = [...r.getClientRects()].filter((x) => x.width);
          if (!rects.length) continue;
          const tops = new Set(rects.map((x) => Math.round(x.top / 8)));
          if (rects.length > 1 && rects.at(-1).top - rects[0].top > 8) out.push(`word split "${part[0]}"`);
          words.push({ w: part[0], y: rects[0].top + rects[0].height / 2 });
        }
      }
    }
    if (words.length < 2) continue;
    const lines = [];
    for (const w of words) { const l = lines.find((x) => Math.abs(x.y - w.y) < 8); l ? l.n++ : lines.push({ y: w.y, n: 1, w: w.w }); }
    if (lines.length > 1 && lines.sort((a, b) => a.y - b.y).at(-1).n === 1) out.push(`lone word "${lines.at(-1).w}" in ${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 40)}"`);
  }
  for (const box of document.querySelectorAll('.cards,.facts,.quotes')) {
    const rows = {};
    for (const k of box.children) (rows[Math.round(k.getBoundingClientRect().top)] ??= []).push(k);
    for (const row of Object.values(rows).filter((r) => r.length > 1)) {
      const same = (values, what) => { if (values.length > 1 && Math.max(...values) - Math.min(...values) > 2) out.push(`${box.className}: ${what} differ (${values.map(Math.round).join('/')})`); };
      same(row.map((k) => k.getBoundingClientRect().height), 'card heights');
      const titles = row.map((k) => k.querySelector('h3,dt')).filter(Boolean);
      same(titles.map(lineCount), 'title line counts');
      same(row.map((k) => k.querySelector('h3 + p,dd')).filter(Boolean).map((p) => p.getBoundingClientRect().top), 'text tops');
      same(row.map((k) => k.querySelector('figcaption')).filter(Boolean).map((p) => p.getBoundingClientRect().top), 'caption tops');
    }
  }
  if (document.documentElement.scrollWidth > innerWidth) out.push(`sideways scroll ${document.documentElement.scrollWidth}px`);
  // Text contrast against the nearest solid background (WCAG AA).
  const rgb = (c) => c.match(/[\d.]+/g).map(Number);
  const lum = (c) => c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el) || el.closest('svg') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    let b = el; let bg;
    while (b) { const c = rgb(getComputedStyle(b).backgroundColor); if (c.length < 4 || c[3] > 0.9) { bg = c; break; } b = b.parentElement; }
    const st = getComputedStyle(el);
    const [x, y] = [lum(rgb(st.color)), lum(bg || [255, 255, 255])].sort((p, q) => q - p);
    const ratio = (x + 0.05) / (y + 0.05);
    const large = parseFloat(st.fontSize) >= 24 || (parseFloat(st.fontSize) >= 18.66 && +st.fontWeight >= 700);
    if (ratio < (large ? 3 : 4.5)) out.push(`contrast ${ratio.toFixed(2)} "${el.textContent.trim().slice(0, 30)}"`);
  }
  const inner = (el) => el.getBoundingClientRect();
  const marks = [...document.querySelectorAll('.marker')];
  marks.forEach((a, i) => {
    const r = inner(a); if (r.left < 0 || r.right > innerWidth) out.push(`marker ${a.textContent} off screen`);
    marks.slice(i + 1).forEach((b) => { const s = inner(b); if (r.left < s.right && s.left < r.right && r.top < s.bottom && s.top < r.bottom) out.push(`markers overlap: ${a.textContent} and ${b.textContent}`); });
  });
  return out;
}

(async () => {
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const titles = new Set(); const descriptions = new Set(); const links = new Set(); const external = new Set();

  for (const route of all) {
    for (const width of [1440, 1024, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      const res = await page.goto(base + route, { waitUntil: 'networkidle' });
      if (res.status() !== 200) fail(route, `status ${res.status()}`);
      await page.evaluate(() => document.fonts.ready);
      const at = `${route} @${width}`;
      for (const x of await page.evaluate(layout)) fail(at, x);
      if (width === 390 && await page.isVisible('.menu-toggle')) {
        await page.click('.menu-toggle');
        if (!await page.isVisible('#nav a')) fail(at, 'menu did not open');
        for (const x of await page.evaluate(layout)) fail(`${at} menu open`, x);
        await page.keyboard.press('Escape');
        if (await page.isVisible('#nav a')) fail(at, 'menu did not close with Escape');
      }
      const marks = await page.locator('[data-marker]').count();
      for (let i = 0; i < marks; i++) {
        const m = page.locator('[data-marker]').nth(i);
        await m.focus(); await page.keyboard.press('Enter');
        const id = await m.getAttribute('data-marker');
        const shown = await page.$$eval('[data-evidence]', (els) => els.filter((e) => !e.hidden).map((e) => e.dataset.evidence));
        if (shown.join() !== id) fail(at, `keyboard select ${id} showed ${shown}`);
        if (await m.evaluate((e) => getComputedStyle(e).outlineStyle) === 'none') fail(at, `no focus ring on ${id}`);
        for (const x of await page.evaluate(layout)) fail(`${at} ${id}`, x);
      }
      if (width === 1440) {
        const meta = await page.evaluate(() => ({
          title: document.title,
          description: document.querySelector('meta[name=description]')?.content,
          canonical: document.querySelector('link[rel=canonical]')?.href,
          robots: document.querySelector('meta[name=robots]')?.content || '',
          h1: document.querySelectorAll('h1').length,
          order: [...document.querySelectorAll('h1,h2,h3')].filter((h) => h.getClientRects().length).map((h) => +h.tagName[1]),
          links: [...document.querySelectorAll('a[href]')].map((a) => [a.getAttribute('href'), a.textContent.trim() || a.querySelector('img')?.alt || '']),
          svgs: [...document.querySelectorAll('svg')].filter((s) => s.getAttribute('aria-hidden') !== 'true').length,
          unnamed: [...document.querySelectorAll('button,a')].filter((e) => !(e.textContent.trim() || e.getAttribute('aria-label') || e.querySelector('img')?.alt)).length,
          motion: document.getAnimations().length,
        }));
        if (meta.h1 !== 1) fail(route, `${meta.h1} h1 headings`);
        if (meta.order[0] !== 1) fail(route, 'first heading is not the h1');
        meta.order.forEach((l, i) => i && l - meta.order[i - 1] > 1 && fail(route, `heading level jumps ${meta.order[i - 1]} to ${l}`));
        if (meta.svgs) fail(route, 'decorative svg not hidden');
        if (meta.unnamed) fail(route, 'control without a name');
        if (meta.motion) fail(route, `${meta.motion} animations with reduced motion`);
        if (routes.includes(route)) {
          if (meta.canonical !== `https://goldenpipitrecruiting.com${route}`) fail(route, `canonical ${meta.canonical}`);
          if (meta.robots.includes('noindex')) fail(route, 'production route is noindex');
          if (titles.has(meta.title)) fail(route, 'duplicate title'); titles.add(meta.title);
          if (descriptions.has(meta.description)) fail(route, 'duplicate description'); descriptions.add(meta.description);
        } else if (!meta.robots.includes('noindex')) fail(route, 'utility page is indexable');
        for (const [href, text] of meta.links) {
          if (!text || /^(here|read more|click here|learn more)$/i.test(text)) fail(route, `weak link text "${text}" ${href}`);
          if (href.startsWith('/')) links.add(href.split('#')[0]);
          else if (href.startsWith('http')) external.add(href);
          else if (!href.startsWith('mailto:') && href !== '#main') fail(route, `unexpected link ${href}`);
        }
      }
      if (errors.length) fail(at, `console: ${errors.join(' | ')}`);
      await page.close();
    }
  }

  // Motion must finish within five seconds.
  const moving = await browser.newPage();
  await moving.goto(base + '/');
  const longest = await moving.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => a.effect.getComputedTiming().endTime)));
  if (longest > 5000) fail('/', `animation runs ${longest}ms`);

  // Form: local copy is unregistered, so it must refuse to claim success. Then simulate Netlify.
  for (const [label, registered, status, expectDone] of [['unregistered', false, 200, false], ['server error', true, 404, false], ['accepted', true, 200, true]]) {
    const page = await browser.newPage();
    let posted = 0;
    await page.route('**/*', (r) => (r.request().method() === 'POST' ? (posted++, r.fulfill({ status, body: 'ok' })) : r.continue()));
    await page.goto(base + '/contact/');
    if (registered) await page.evaluate(() => document.querySelector('form').removeAttribute('data-netlify'));
    await page.click('button[type=submit]');
    if (posted) fail('form', 'empty form was sent');
    await page.fill('#name', 'Test Person'); await page.fill('#email', 'test@example.com'); await page.fill('#company', 'Example Ltd'); await page.fill('#need', 'Test only');
    await page.click('button[type=submit]');
    await page.waitForTimeout(300);
    const state = await page.evaluate(() => ({ done: !document.querySelector('.form-done').hidden, events: (window.dataLayer || []).map((e) => e.event), raw: JSON.stringify(window.dataLayer || []) }));
    if (state.done !== expectDone) fail('form', `${label}: success shown = ${state.done}`);
    if (state.events.includes('employer_enquiry_submitted') !== expectDone) fail('form', `${label}: events ${state.events}`);
    if (/Test Person|example/.test(state.raw)) fail('form', 'personal data in dataLayer');
    for (const x of await page.evaluate(layout)) fail(`/contact/ ${label}`, x);
    await page.close();
  }

  // Without JavaScript every link and all map evidence must still be readable.
  const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  await plain.goto(base + '/');
  if (!await plain.isVisible('#nav a')) fail('no-js', 'navigation hidden');
  const shownWithout = await plain.locator('[data-evidence]:visible').count();
  if (shownWithout !== await plain.locator('[data-evidence]').count()) fail('no-js', 'evidence hidden');
  await plain.close();

  // Weight and layout shift per page, on a local server (not a field measurement).
  const weights = [];
  for (const route of routes) {
    const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
    let bytes = 0; const done = [];
    p.on('response', (r) => done.push(r.body().then((b) => { bytes += b.length; }).catch(() => {})));
    await p.addInitScript(() => { window.cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
    await p.goto(base + route, { waitUntil: 'networkidle' });
    await Promise.all(done);
    const cls = await p.evaluate(() => window.cls);
    weights.push(`${route} ${Math.round(bytes / 1024)}KB shift ${cls.toFixed(3)}`);
    if (bytes > 500 * 1024) fail(route, `page weight ${bytes}`);
    if (cls > 0.1) fail(route, `layout shift ${cls}`);
    await p.close();
  }

  const page = await browser.newPage();
  for (const href of links) { const r = await page.request.get(base + href); if (r.status() !== 200) fail('link', `${href} ${r.status()}`); }
  for (const asset of ['/sitemap.xml', '/robots.txt']) { const r = await page.request.get(base + asset); if (r.status() !== 200) fail(asset, r.status()); }
  await browser.close();
  console.log(`Pages: ${all.join(' ')}\nWidths: 1440 1024 390\nInternal links: ${[...links].join(' ')}\nExternal links: ${[...external].join(' ')}\nLongest animation: ${longest}ms\nWeight: ${weights.join(', ')}`);
  console.log(fails.length ? `FAIL (${fails.length})\n${[...new Set(fails)].join('\n')}` : 'PASS');
  process.exit(fails.length ? 1 : 0);
})();
