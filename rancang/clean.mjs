// node clean.mjs v11 out_dir t1 t2 ... -> frame 3D bersih (tanpa teks/overlay) untuk thumbnail
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import puppeteer from 'puppeteer-core';
const root = path.resolve('.'); const [, , v, out, ...ts] = process.argv;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => { const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res); }).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--hide-scrollbars'] });
const page = await browser.newPage(); await page.setViewport({ width: 1080, height: 1920 });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?v=${v}`);
await page.waitForFunction('window.READY === true', { timeout: 60000 });
fs.mkdirSync(out, { recursive: true });
for (const t of ts) { await page.evaluate(t => { window.renderAt(t); document.getElementById('overlay').style.display = 'none'; }, parseFloat(t));
  await page.screenshot({ path: `${out}/${v}_${t}.png` }); }
await browser.close(); server.close();
