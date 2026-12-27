// QA screenshot Aeralis v2 1280x800 headless SwiftShader via file://
// Pemakaian: TMPDIR=$PWD/qa/.tmp node qa/shots-v2.mjs [title,road,midshift,maproad,finale-road,spawn]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/home/hatch/workspace/makefun/.shot-tools/package.json');
const { chromium } = require('playwright-core');
const exe = '/home/hatch/workspace/makefun/.shot-tools/browsers/chromium_headless_shell-1187/chrome-linux/headless_shell';
const BASE = 'file:///home/hatch/workspace/makefun/aeralis-v2-bot/game/index.html';
mkdirSync(new URL('./shots-v2', import.meta.url), { recursive: true });
const browser = await chromium.launch({ executablePath: exe,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const shots = process.argv[2] ? process.argv[2].split(',') : ['title', 'road', 'midshift', 'maproad', 'finale-road'];
for (const shot of shots) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  const t0 = Date.now();
  const param = shot === 'title' ? '' : '?shot=' + shot;
  await page.goto(BASE + param, { timeout: 240000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__AERALIS__, null, { timeout: 240000 });
  await page.waitForTimeout(shot === 'finale-road' ? 3400 : 2300);
  console.log(shot, JSON.stringify(await page.evaluate(() => window.__AERALIS__.audit())),
    'banner=', await page.evaluate(() => {
      const b = document.getElementById('banner');
      return b.className + '|' + b.textContent.replace(/\s+/g, ' ');
    }), 'loadMs', Date.now() - t0, 'errors', errs.length, errs[0] || '');
  await page.evaluate(() => window.__AERALIS__.freeze());
  await page.waitForTimeout(250);
  await page.screenshot({ timeout: 240000, path: 'qa/shots-v2/' + shot + '.png' });
  await page.evaluate(() => window.__AERALIS__.unfreeze());
  await ctx.close();
}
await browser.close();
