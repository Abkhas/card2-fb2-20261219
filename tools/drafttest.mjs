// Victory -> draft -> next stall flow, in the browser.
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: 'C:/Users/handg/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:53666/?shot=victory&seed=1', { waitUntil: 'load' });
await page.waitForTimeout(800);
const draft = await page.$('[data-relic]');
if (!draft) { console.log('FAIL no draft card'); process.exit(1); }
await draft.click();
await page.waitForTimeout(700);
const rival = await page.$eval('.rivalname', (n) => n.innerText).catch(() => 'none');
const relicCount = await page.$$eval('.rivalname', () => 0);
console.log(`draft->table rival=${rival.split('\n')[0]} errors=${errors.length}`);
if (errors.length) console.log(errors.join('\n'));
await browser.close();
process.exitCode = errors.length || !rival.includes('TAN') ? 1 : 0;
