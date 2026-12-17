// Video za Instagram story (1080 × 1920, 30 sličica u sekundi) i slika zadnjeg kadra.
// Iz korijena repozitorija (treba Playwright i ffmpeg):  node promo/neopravdani/render-story.mjs
// Samo nekoliko kadrova za pregled:  node promo/neopravdani/render-story.mjs 0.5 2 5.2
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'story-'));
const probe = process.argv.slice(2).map((t) => Math.round(Number(t) * 30));
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
await page.goto(pathToFileURL(path.join(dir, 'story.html')).href);
await page.evaluate(() => window.spremno);
const total = await page.evaluate(() => KRAJ * FPS);

if (probe.length) {
	for (let n = 0; n < total; n++) {
		await page.evaluate((k) => kadar(k), n);
		if (probe.includes(n)) await page.screenshot({ path: path.join(os.tmpdir(), `kadar-${n}.png`) });
	}
} else {
	const pcm = path.join(tmp, 'zvuk.pcm');
	fs.writeFileSync(pcm, Buffer.from(await page.evaluate(() => zvuk()), 'base64'));
	const out = path.join(tmp, 'story.mp4');
	const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', pcm,
		'-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
		'-c:v', 'libx264', '-crf', '17', '-preset', 'veryfast', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', String(total / 30), out], { stdio: ['pipe', 'inherit', 'inherit'] });
	const done = new Promise((ok) => ff.on('close', ok));
	for (let n = 0; n < total; n++) {
		await page.evaluate((k) => kadar(k), n);
		const jpg = await page.screenshot({ type: 'jpeg', quality: 95 });
		if (!ff.stdin.write(jpg)) await new Promise((ok) => ff.stdin.once('drain', ok));
	}
	ff.stdin.end();
	if ((await done) !== 0) throw new Error('ffmpeg nije uspio');
	fs.copyFileSync(out, path.join(dir, 'neopravdani-story.mp4'));
	// Slika: četiri sekunde kasnije, kad pahulje ne stoje uz slova.
	for (let n = total; n <= total + 120; n++) await page.evaluate((k) => kadar(k), n);
	await page.screenshot({ path: path.join(dir, 'neopravdani-story.png') });
}
await browser.close();
