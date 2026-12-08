// Driver HexGL : serveur statique + Chromium (Playwright global) + WebGL logiciel.
// Usage : node .claude/skills/run-hexgl/driver.mjs [sortie.png] [secondes_accel] [accueil.png]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const root = process.cwd(); // lancer depuis HexGL/
const shot = path.resolve(process.argv[2] || 'hexgl.png');
const accel = Number(process.argv[3] || 4);
const homeShot = process.argv[4] && path.resolve(process.argv[4]);
const gRoot = execSync('npm root -g').toString().trim();
const { chromium } = createRequire(path.join(gRoot, 'x.js'))('playwright');

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.js_': 'text/javascript' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': mime[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const url = `http://localhost:${server.address().port}/index.html`;

const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1024, height: 640 } });
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.goto(url + '?quality=0'); // quality 0 = LOW, plus rapide sans GPU
if (homeShot) { await page.waitForTimeout(1000); await page.screenshot({ path: homeShot }); console.log('HOME', homeShot); }
await page.click('#start');
await page.click('#step-2');
await page.waitForFunction(() => document.getElementById('step-4').style.display === 'block', null, { timeout: 120000 });
await page.waitForTimeout(5000); // compte à rebours
await page.keyboard.down('ArrowUp');
await page.waitForTimeout(accel * 1000);
const speed = await page.evaluate(() => hexGL.gameplay.shipControls.speed);
console.log('SPEED', speed);
await page.screenshot({ path: shot });
console.log('SHOT', shot);
await browser.close();
server.close();
process.exit(speed > 0 ? 0 : 1);
