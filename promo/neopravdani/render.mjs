// Slike za karticu igre Neopravdani i za dijeljenje linka, u temu.
// Pokretanje iz korijena repozitorija (treba Playwright):  node promo/neopravdani/render.mjs
import { chromium } from 'playwright';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, '../../druga-perspektiva/assets/images');
const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--allow-file-access-from-files'] });
for (const [name, width, height, query, file = 'naslovna.html'] of [
	['igra-neopravdani', 1200, 750, ''],
	['igra-neopravdani-zima', 1200, 750, '?zima'],
	['podijeli-neopravdani', 1200, 630, ''],
	['igra-rijecle', 1200, 750, '', '../rijecle/naslovna.html'],
	['igra-rijecle-zima', 1200, 750, '?zima', '../rijecle/naslovna.html'],
]) {
	const page = await browser.newPage({ viewport: { width, height } });
	await page.goto(pathToFileURL(path.join(dir, file)).href + query);
	await page.waitForFunction(() => document.title === 'gotovo');
	await page.screenshot({ path: path.join(out, name + '.png') });
}
await browser.close();
