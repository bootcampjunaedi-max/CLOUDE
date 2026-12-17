// node thumb.mjs thumbs.json -> vXX/THUMB_RANCANG_XX.jpg
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const root = path.resolve('.'); const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const types = { '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => { const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 });
for (const it of list) {
  const qs = new URLSearchParams({ bg: `${it.v}/thumb_bg.png`, hero: `${it.v}/thumb_hero.png`, ep: it.v.slice(1), t1: it.t1, hk: it.hk, fs: it.fs || 150, ar: it.ar || '', bp: it.bp || '', tf: it.tf || '' });
  await page.goto(`http://127.0.0.1:${server.address().port}/thumb.html?${qs}`);
  await page.waitForFunction('window.READY === true'); await new Promise(r => setTimeout(r, 300));
  const out = `${it.v}/THUMB_RANCANG_${it.v.slice(1)}.jpg`;
  await page.screenshot({ path: out, type: 'jpeg', quality: 92 }); console.log(out);
}
await browser.close(); server.close();
