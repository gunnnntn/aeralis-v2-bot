// Ambil 4 screenshot asli (konteks segar tiap shot agar save lama tidak ikut).
import { createRequire } from 'node:module';
const require = createRequire('/home/hatch/workspace/makefun/.shot-tools/package.json');
const { chromium } = require('playwright-core');
const exe = '/home/hatch/workspace/makefun/.shot-tools/browsers/chromium_headless_shell-1187/chrome-linux/headless_shell';
const browser = await chromium.launch({ executablePath: exe,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const shots = process.argv[2] ? process.argv[2].split(',') : ['cover', 'village', 'dragon', 'night'];
for (const shot of shots) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  await page.goto('http://127.0.0.1:8931/index.html?shot=' + shot);
  await page.waitForFunction(() => window.__AERALIS__, null, { timeout: 30000 });
  await page.waitForTimeout(2600);
  console.log(shot, JSON.stringify(await page.evaluate(() => window.__AERALIS__.audit())), 'errors', errs.length, errs[0] || '');
  await page.screenshot({ path: 'qa/shots/shot-' + shot + '.png' });
  await ctx.close();
}
await browser.close();
