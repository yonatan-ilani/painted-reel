// usage: node render.mjs [--stills 1,4,8]   -> build/stills.jpg (one tile per time)  |  build/video.mp4 (silent; build.sh adds sound)
import { chromium } from 'playwright';
import { spawn, execFileSync } from 'child_process';
import { mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'fs';
import { fileURLToPath } from 'url';
const here = fileURLToPath(new URL('.', import.meta.url)), FPS = 24, i = process.argv.indexOf('--stills');
mkdirSync(here + 'build', { recursive: true });
// Draw WebGL on the graphics chip. Without these flags headless Chromium falls back to a software renderer, about 60x slower.
// On a machine without Metal (Linux, CI) set REEL_GL_ARGS, e.g. REEL_GL_ARGS="--use-angle=swiftshader --enable-unsafe-swiftshader".
const gl = process.env.REEL_GL_ARGS ? process.env.REEL_GL_ARGS.split(' ') : ['--headless=new', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: gl });
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
await page.goto('file://' + here + 'index.html?render=1');
await page.waitForFunction('window.READY', null, { timeout: 120000 });
console.log('renderer:', await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'), e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; }));
const frame = async t => Buffer.from((await page.evaluate(t => { seek(t); return document.getElementById('c').toDataURL('image/jpeg', .95); }, t)).split(',')[1], 'base64');
if (i > 0) {
  for (const f of readdirSync(here + 'build')) if (/^s\d\d\.jpg$/.test(f)) unlinkSync(here + 'build/' + f);
  const ts = process.argv[i + 1].split(',').map(Number);
  for (const [n, t] of ts.entries()) writeFileSync(`${here}build/s${String(n).padStart(2, '0')}.jpg`, await frame(t));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', here + 'build/s%02d.jpg', '-vf', `scale=360:-1,tile=${Math.min(ts.length, 8)}x${Math.ceil(ts.length / 8)}`, '-frames:v', '1', here + 'build/stills.jpg']);
} else {
  const dur = await page.evaluate('window.DUR');
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', here + 'build/video.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < Math.round(dur * FPS); f++) ff.stdin.write(await frame(f / FPS));
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
}
await browser.close();
