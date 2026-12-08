/* gera os ícones a partir de um SVG, com o Chrome. Uso: node tools/icones.mjs */
import { chromium } from 'playwright';
const svg = (pad, raio) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><radialGradient id="g" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#2A2466"/><stop offset="1" stop-color="#100E24"/></radialGradient><radialGradient id="l" cx="42%" cy="36%" r="70%"><stop offset="0" stop-color="#FFF1D2"/><stop offset="1" stop-color="#FFC56E"/></radialGradient></defs>
<rect width="512" height="512" rx="${raio}" fill="url(#g)"/><g transform="translate(256 256) scale(${1 - pad}) translate(-256 -256)">
<circle cx="256" cy="246" r="176" fill="#FFC56E" opacity=".13"/><circle cx="256" cy="246" r="138" fill="url(#l)"/>
<path d="M283 128l-88 126h58l-26 116 92-134h-60z" fill="#17143A"/></g></svg>`;
const b = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
for (const [nome, t, pad, raio] of [['icon-192', 192, 0, 116], ['icon-512', 512, 0, 116], ['icon-maskable-512', 512, .2, 0], ['apple-touch-icon', 180, .06, 0]]) {
  const p = await b.newPage({ viewport: { width: t, height: t } });
  await p.setContent(`<body style="margin:0;background:transparent">${svg(pad, raio).replace('<svg ', `<svg width="${t}" height="${t}" `)}</body>`);
  await p.screenshot({ path: `icons/${nome}.png`, omitBackground: true }); await p.close();
}
await b.close();
