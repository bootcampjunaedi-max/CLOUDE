// node render.mjs v09 [preview t1 t2 ...] | [frames] ; serves this folder and screenshots each frame
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = path.resolve('.');
const [, , v, mode = 'frames', ...rest] = process.argv;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
});
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text()); });
page.on('pageerror', e => console.log('PAGEERR', e.message));
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/index.html?v=${v}`);
await page.waitForFunction('window.READY === true', { timeout: 60000 });
const total = await page.evaluate('window.TOTAL');

if (mode === 'preview') {
  fs.mkdirSync(`${v}/preview`, { recursive: true });
  for (const ts of rest) {
    await page.evaluate(t => window.renderAt(t), parseFloat(ts));
    await page.screenshot({ path: `${v}/preview/t${parseFloat(ts).toFixed(2).padStart(6, '0')}.jpg`, type: 'jpeg', quality: 88 });
  }
} else {
  const lo = parseInt(rest[0] || '0'), hi = Math.min(parseInt(rest[1] || '999999'), Math.round(total * 30));
  fs.mkdirSync(`${v}/frames`, { recursive: true });
  const t0 = Date.now();
  for (let f = lo; f < hi; f++) {
    const fn = `${v}/frames/${String(f).padStart(5, '0')}.jpg`;
    if (fs.existsSync(fn)) continue;
    await page.evaluate(t => window.renderAt(t), f / 30);
    await page.screenshot({ path: fn, type: 'jpeg', quality: 93, optimizeForSpeed: true });
    if (f % 150 === 0) console.log('frame', f, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
}
await browser.close(); server.close();
console.log('done', total);
