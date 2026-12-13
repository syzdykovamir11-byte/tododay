// Снимает скриншоты страницы на заданных scrollY и печатает ошибки консоли.
// Запуск: node docs/v13/tools/render-frames.mjs 1440x900 0,650,2900 out-d
// Нужен пакет playwright (npm i -D playwright, затем npx playwright install chromium).
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [size = '1440x900', ys = '0', outDir = 'out'] = process.argv.slice(2);
const [w, h] = size.split('x').map(Number);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const file = path.join(root, p);
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(0);
const port = server.address().port;

fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage();
const problems = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));

await page.goto(`http://127.0.0.1:${port}/index.html?debug=1`);
await page.waitForTimeout(4500); // лоадер
for (const y of ys.split(',').map(Number)) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(1300);
  await page.screenshot({ path: path.join(outDir, `${size}-${String(y).padStart(5, '0')}.png`) });
}
const overflow = await page.evaluate(() => `${document.documentElement.scrollWidth}/${innerWidth}`);
console.log('scrollWidth/innerWidth', overflow, 'console problems', JSON.stringify(problems));
await browser.close();
server.close();
