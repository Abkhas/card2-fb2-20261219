// Click through a whole duel in Chromium: pick cards, play lanes, spin, guard, order, end turns.
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: 'C:/Users/handg/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const errors = [];
page.on('pageerror', (err) => errors.push(err.message));
page.on('console', (msg) => { if (msg.type() === 'error' && !msg.text().includes('favicon')) errors.push(msg.text()); });
await page.goto('http://localhost:53666/', { waitUntil: 'load' });
await page.waitForTimeout(500);
await page.click('#play');
await page.waitForTimeout(600);

let turns = 0;
for (let step = 0; step < 400; step += 1) {
  if (await page.$('#again')) break;
  if (await page.$('[data-relic]')) break;
  if (await page.$('#endturn')) {
    const option = await page.$('[data-option]:not([disabled])');
    if (option) await option.click();
    const card = await page.$('[data-card]');
    if (card) {
      await card.click();
      const lane = await page.$('[data-lane-click="1"]');
      if (lane) await lane.click();
    }
    const spin = await page.$('#spin:not([disabled])');
    if (spin) await spin.click();
    const guard = await page.$('[data-guard="0"]');
    if (guard) await guard.click();
    await page.click('#endturn');
    turns += 1;
    await page.waitForTimeout(700);
  } else {
    break;
  }
}
const shot = await page.$('.bigword');
const word = shot ? await shot.innerText() : 'no ending';
console.log(`playtest turns=${turns} ending=${word} errors=${errors.length}`);
if (errors.length) console.log(errors.join('\n'));
await page.screenshot({ path: 'tools/_playtest-end.png' });
await browser.close();
process.exitCode = errors.length ? 1 : 0;
