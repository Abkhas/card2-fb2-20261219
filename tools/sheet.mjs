// The judge's sheet: cover fitted 768x480 on top, three 256x160 shots beneath; plus the 384x320 shrink.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const names = ['1-cover.jpg', '2-title.jpg', '3-victory.jpg', '4-defeat.jpg'];
const imgs = names.map((n) => `data:image/jpeg;base64,${readFileSync('screenshots/' + n).toString('base64')}`);
const inner = `<div style="width:768px;height:640px;background:#111">
  <img src="${imgs[0]}" style="width:768px;height:480px;display:block">
  <div style="display:flex">${imgs.slice(1).map((src) => `<img src="${src}" style="width:256px;height:160px;display:block">`).join('')}</div>
</div>`;
const browser = await chromium.launch({ executablePath: 'C:/Users/handg/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe' });
const big = await browser.newPage({ viewport: { width: 768, height: 640 } });
await big.setContent(`<body style="margin:0">${inner}</body>`);
await big.waitForTimeout(400);
await big.screenshot({ path: 'tools/_sheet.png' });
await big.close();
const small = await browser.newPage({ viewport: { width: 384, height: 320 } });
await small.setContent(`<body style="margin:0"><div style="transform:scale(0.5);transform-origin:0 0">${inner}</div></body>`);
await small.waitForTimeout(400);
await small.screenshot({ path: 'tools/_sheet-small.png' });
await small.close();
await browser.close();
console.log('sheet built');
