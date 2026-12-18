// Crop a region of one shot at 2x for an eye-check.
import { chromium } from 'playwright';
const [query, x, y, w, h, out] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: 'C:/Users/handg/AppData/Local/ms-playwright/chromium-1259/chrome-win64/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 }, deviceScaleFactor: 2 });
await page.goto(`http://localhost:53666/${query}`, { waitUntil: 'load' });
await page.waitForTimeout(1200);
await page.screenshot({ path: out, clip: { x: Number(x), y: Number(y), width: Number(w), height: Number(h) } });
console.log('zoom', out);
await browser.close();
