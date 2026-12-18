// Real renders of the game: open each state in Chromium at 1024x640 and save the JPEGs.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';

const shots = JSON.parse(readFileSync('shots.json', 'utf8'));
const base = process.env.BASE || 'http://localhost:8080/';
const browser = await chromium.launch({ executablePath: 'C:/Users/handg/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 1 });
page.on('console', (msg) => { if (msg.type() === 'error') console.log('PAGE ERROR', msg.text()); });
page.on('pageerror', (err) => console.log('PAGE EXCEPTION', err.message));
for (const shot of shots) {
  await page.goto(base + shot.query, { waitUntil: 'load' });
  await page.waitForTimeout(1400);
  await page.screenshot({ path: `screenshots/${shot.name}`, type: 'jpeg', quality: 88 });
  console.log('shot', shot.name);
}
await browser.close();
