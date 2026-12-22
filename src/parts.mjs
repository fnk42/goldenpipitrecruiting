export const SITE = 'https://goldenpipitrecruiting.com';
export const EMAIL = 'info@goldenpipitrecruiting.com';

// A small set from the free Untitled UI line icons, inlined. Not the icon library.
const PATHS = {
  arrow: '<path d="M5 12h14m0 0-7-7m7 7-7 7"/>',
  external: '<path d="M21 9V3m0 0h-6m6 0-8 8m-3-6H7.8c-1.68 0-2.52 0-3.162.327a3 3 0 0 0-1.311 1.311C3 7.28 3 8.12 3 9.8v6.4c0 1.68 0 2.52.327 3.162a3 3 0 0 0 1.311 1.311C5.28 21 6.12 21 7.8 21h6.4c1.68 0 2.52 0 3.162-.327a3 3 0 0 0 1.311-1.311C19 18.72 19 17.88 19 16.2V14"/>',
  mail: '<path d="m2 7 8.165 5.715c.661.463.992.695 1.351.784a2 2 0 0 0 .968 0c.36-.09.69-.32 1.351-.784L22 7M6.8 20h10.4c1.68 0 2.52 0 3.162-.327a3 3 0 0 0 1.311-1.311C22 17.72 22 16.88 22 15.2V8.8c0-1.68 0-2.52-.327-3.162a3 3 0 0 0-1.311-1.311C19.72 4 18.88 4 17.2 4H6.8c-1.68 0-2.52 0-3.162.327a3 3 0 0 0-1.311 1.311C2 6.28 2 7.12 2 8.8v6.4c0 1.68 0 2.52.327 3.162a3 3 0 0 0 1.311 1.311C4.28 20 5.12 20 6.8 20Z"/>',
  globe: '<path d="M2 12h20M2 12c0 5.523 4.477 10 10 10M2 12C2 6.477 6.477 2 12 2m10 10c0 5.523-4.477 10-10 10m10-10c0-5.523-4.477-10-10-10m0 0a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10m0-20a15.3 15.3 0 0 0-4 10 15.3 15.3 0 0 0 4 10"/>',
  pin: '<path d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M12 22c4-4 8-7.582 8-12a8 8 0 1 0-16 0c0 4.418 4 8 8 12Z"/>',
  briefcase: '<path d="M16 7c0-.93 0-1.395-.102-1.776a3 3 0 0 0-2.121-2.122C13.395 3 12.93 3 12 3c-.93 0-1.395 0-1.777.102a3 3 0 0 0-2.12 2.122C8 5.605 8 6.07 8 7M5.2 21h13.6c1.12 0 1.68 0 2.108-.218a2 2 0 0 0 .874-.874C22 19.48 22 18.92 22 17.8v-7.6c0-1.12 0-1.68-.218-2.108a2 2 0 0 0-.874-.874C20.48 7 19.92 7 18.8 7H5.2c-1.12 0-1.68 0-2.108.218a2 2 0 0 0-.874.874C2 8.52 2 9.08 2 10.2v7.6c0 1.12 0 1.68.218 2.108a2 2 0 0 0 .874.874C3.52 21 4.08 21 5.2 21Z"/>',
  users: '<path d="M22 21v-2a4.002 4.002 0 0 0-3-3.874M15.5 3.291a4.001 4.001 0 0 1 0 7.418M17 21c0-1.864 0-2.796-.305-3.53a4 4 0 0 0-2.164-2.165C13.796 15 12.864 15 11 15H8c-1.864 0-2.796 0-3.53.305a4 4 0 0 0-2.166 2.164C2 18.204 2 19.136 2 21M13.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
};

export const icon = (name, size = 16) =>
  `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

export const button = (href, label, kind = 'primary') => `<a class="button ${kind.split(' ').map((k, i) => (i ? k : `button-${k}`)).join(' ')}" href="${href}">${label}</a>`;
export const arrowLink = (href, label) => `<a class="link" href="${href}"><span>${label}</span>${icon('arrow')}</a>`;
export const outLink = (href, label) => `<a class="link" href="${href}" rel="noopener"><span>${label}</span>${icon('external')}</a>`;

// No lone last word, no break inside a hyphenated word. Applied to page text only, never to attributes.
export function tidy(html) {
  const blocks = /<(h1|h2|h3|p|li|dd|blockquote|label)\b([^>]*)>([\s\S]*?)<\/\1>/g;
  const joined = html.replace(blocks, (_, tag, attrs, inner) => `<${tag}${attrs}>${inner.replace(/ (?=[^ <>]+(?:<\/[a-z]+>)*\s*$)/, '&nbsp;')}</${tag}>`);
  return joined.split(/(<[^>]*>)/).map((part) => (part.startsWith('<') ? part : part.replace(/[A-Za-z]+(?:-[A-Za-z]+)+/g, '<span class="nw">$&</span>'))).join('');
}
