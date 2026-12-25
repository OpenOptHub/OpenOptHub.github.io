import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { landscapeGeometry } from '../src/lib/landscape.ts';

const brand = new URL('../public/brand/', import.meta.url);
const mark = (await readFile(new URL('openopthub-dark.svg', brand), 'utf8'))
  .replace('<svg ', '<svg x="70" y="67" width="55" height="55" ');
const { bands, rows, columns, floor, trails } = landscapeGeometry();
const paths = (list) => list.map((path) => `<path d="${path}"/>`).join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title">
  <title id="title">OpenOptHub — Advancing optimization through open science.</title>
  <defs>
    <radialGradient id="glow" cx="82%" cy="48%" r="58%"><stop stop-color="#241a45"/><stop offset="1" stop-color="#0c0d16"/></radialGradient>
    <linearGradient id="mesh" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d4c3ff"/><stop offset=".49" stop-color="#997df1"/><stop offset="1" stop-color="#5e579f"/></linearGradient>
    <linearGradient id="cover" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9579f3" stop-opacity=".12"/><stop offset="1" stop-color="#111122" stop-opacity=".6"/></linearGradient>
    <pattern id="dots" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r=".8" fill="#b9aaf1" fill-opacity=".24"/></pattern>
  </defs>
  <path fill="url(#glow)" d="M0 0h1200v630H0z"/>
  <path fill="url(#dots)" d="M623 70h577v505H623z"/>
  <path d="M32 70V32h38m1060 0h38v38M32 560v38h38m1060 0h38v-38" stroke="#55446d" fill="none"/>
  <g transform="translate(602 135) scale(.9)">
    <g fill="none" stroke="#8c80bb" stroke-opacity=".23">${paths(floor)}</g>
    <g fill="url(#cover)">${paths(bands)}</g>
    <g fill="none" stroke="url(#mesh)" stroke-width=".95" opacity=".8">${paths([...rows, ...columns])}</g>
    <g fill="none" stroke="#a5eedb" stroke-width="1.7">${paths(trails.map((trail) => trail.path))}</g>
    <g fill="#a5eedb">${trails.map(({ start, end }) => `<circle cx="${start[0]}" cy="${start[1]}" r="3"/><circle cx="${end[0]}" cy="${end[1]}" r="3"/>`).join('')}</g>
  </g>
  ${mark}
  <g fill="#f3f2fb" font-family="Space Grotesk, Arial, sans-serif">
    <text x="142" y="104" font-size="29" font-weight="680" letter-spacing="-1.6">OpenOptHub</text>
    <text x="68" y="252" font-size="75" font-weight="650" letter-spacing="-4.9">Advancing</text>
    <text x="68" y="333" font-size="75" font-weight="650" letter-spacing="-4.9">optimization</text>
    <text x="68" y="414" font-size="60" font-weight="650" letter-spacing="-3.9">through <tspan fill="#c0aeff">open science.</tspan></text>
  </g>
  <g fill="#a9abc3" font-family="JetBrains Mono, monospace" letter-spacing="1.4">
    <text x="73" y="186" font-size="16" fill="#c0aeff">OPEN OPTIMIZATION HUB</text>
    <text x="73" y="531" font-size="14">OPEN ALGORITHMS. OPEN DATA. OPEN SCIENCE.</text>
    <text x="1135" y="554" text-anchor="end" font-size="12" fill="#a5eedb">SIMULATED ILLUSTRATION</text>
  </g>
</svg>`;

await writeFile(new URL('social.svg', brand), `${svg}\n`);

const fonts = [
  ['Space Grotesk', '@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2'],
  ['JetBrains Mono', '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2'],
];
const fontStyles = await Promise.all(fonts.map(async ([name, path]) => {
  const font = await readFile(new URL(import.meta.resolve(path)));
  return `@font-face { font-family: '${name}'; font-weight: 100 900; src: url(data:font/woff2;base64,${font.toString('base64')}); }`;
}));

const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>${fontStyles.join('\n')}body{margin:0}</style>${svg}`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: fileURLToPath(new URL('social.png', brand)) });
} finally {
  await browser.close();
}
