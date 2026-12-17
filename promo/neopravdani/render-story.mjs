// Instagram story (1080 × 1920): slika i kratki video bez zvuka, da se u Instagramu doda pjesma.
// Iz korijena repozitorija (treba Playwright i ffmpeg):  node promo/neopravdani/render-story.mjs
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(pathToFileURL(path.join(dir, 'story.html')).href);
await page.evaluate(() => window.spremno);
const total = await page.evaluate(() => KRAJ * FPS);
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-',
	'-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
	'-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-movflags', '+faststart', path.join(dir, 'neopravdani-story.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
const done = new Promise((ok) => ff.on('close', ok));
for (let n = 0; n < total; n++) {
	await page.evaluate((k) => kadar(k), n);
	if (!ff.stdin.write(await page.screenshot({ type: 'jpeg', quality: 95 }))) await new Promise((ok) => ff.stdin.once('drain', ok));
}
ff.stdin.end();
if ((await done) !== 0) throw new Error('ffmpeg nije uspio');
await page.screenshot({ path: path.join(dir, 'neopravdani-story.png') });
await browser.close();
