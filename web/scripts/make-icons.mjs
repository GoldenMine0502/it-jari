// 홈 화면 아이콘·파비콘 만들기 — public/favicon.svg, icon-192.png, icon-512.png, apple-touch-icon.png
//   npm run icons
// 로고 모양(무한대)은 src/components/Brand.tsx 의 LOGO_PATH 와 같아요 (여기는 CSS 변수를 못 써서 색을 직접 적어요).
// PNG 는 이미 devDependency 인 Playwright 의 크로미움으로 그려요. 크로미움을 안 받았으면 PW_CHANNEL=chrome.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const pub = (f) => fileURLToPath(new URL(`../public/${f}`, import.meta.url));

const C = {
  brand: '#18A673',
  brandLight: '#3CC28D',
  brandDark: '#0F6E55',
  accent: '#E0A93B',
  mist: '#EEF7F2',
};

/** @param {{ rounded: boolean }} o  rounded: 파비콘처럼 모서리를 둥글게 / false: 꽉 찬 사각(OS 가 알아서 깎음) */
function iconSvg({ rounded }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="${C.mist}"/></linearGradient>
<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="5.5" y1="24" x2="42.5" y2="24"><stop offset="0.12" stop-color="${C.brand}"/><stop offset="0.5" stop-color="${C.brandLight}"/><stop offset="0.88" stop-color="${C.accent}"/></linearGradient>
</defs>
<rect width="64" height="64" ${rounded ? 'rx="15"' : ''} fill="url(#bg)"/>
<g transform="translate(3.2 3.2) scale(1.2)">
<path d="M24 24C18.5 13 5.5 13.5 5.5 24C5.5 34.5 18.5 35 24 24C29.5 13 42.5 13.5 42.5 24C42.5 34.5 29.5 35 24 24Z" fill="none" stroke="url(#g)" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round"/>
</g>
</svg>
`;
}

writeFileSync(pub('favicon.svg'), iconSvg({ rounded: true }));

const browser = await chromium.launch(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {});
const page = await browser.newPage();
for (const [file, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  await page.setViewportSize({ width: size, height: size });
  const svg = iconSvg({ rounded: false }).replace('<svg ', `<svg width="${size}" height="${size}" `);
  await page.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await page.locator('svg').screenshot({ path: pub(file), omitBackground: false });
  console.log('wrote', file);
}
await browser.close();
console.log('wrote favicon.svg');
