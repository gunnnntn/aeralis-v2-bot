// QA upgrade Aeralis: screenshot 1280x800 via file:// (localhost diblokir proxy VM).
// Pemakaian: TMPDIR=$PWD/qa/.tmp node qa/upgrade-shots.mjs [title,cover,vista,map,quest,finale,firstwin,mount]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/home/hatch/workspace/makefun/.shot-tools/package.json');
const { chromium } = require('playwright-core');
const exe = '/home/hatch/workspace/makefun/.shot-tools/browsers/chromium_headless_shell-1187/chrome-linux/headless_shell';
const BASE = 'file:///home/hatch/workspace/makefun/open-world-entry2-bot/game/index.html';
mkdirSync(new URL('./shots-upgrade', import.meta.url), { recursive: true });
const browser = await chromium.launch({ executablePath: exe,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const shots = process.argv[2] ? process.argv[2].split(',') : ['title', 'cover', 'vista', 'map', 'quest', 'finale'];
for (const shot of shots) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) });
  const t0 = Date.now();
  const param = ['title', 'firstwin', 'mount'].includes(shot) ? '' : '?shot=' + shot;
  await page.goto(BASE + param, { timeout: 90000, waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__AERALIS__, null, { timeout: 30000 });
  const loadMs = Date.now() - t0;
  if (shot === 'firstwin' || shot === 'mount') {
    await page.waitForTimeout(900);
    await page.click('#btnPlay');
    await page.waitForTimeout(500);
    await page.evaluate(() => window.__AERALIS__.freeze());
    await page.screenshot({ timeout: 90000, path: 'qa/shots-upgrade/' + shot + '-0s.png' });
    await page.evaluate(() => window.__AERALIS__.unfreeze());
    if (shot === 'mount') {
      const prompt = await page.evaluate(() => document.getElementById('prompt').textContent);
      await page.keyboard.press('f');
      await page.waitForTimeout(400);
      await page.keyboard.down('w'); await page.keyboard.down(' ');
      await page.waitForTimeout(3000);
      await page.keyboard.up('w'); await page.keyboard.up(' ');
      const st = await page.evaluate(() => ({ mounted: window.__AERALIS__.dragonState.mounted,
        speed: Math.round(window.__AERALIS__.dragonState.speed),
        pos: window.__AERALIS__.dragonState.pos.toArray().map(Math.round) }));
      console.log('mount prompt=', JSON.stringify(prompt), JSON.stringify(st),
        'loadMs', loadMs, 'errors', errs.length, errs[0] || '');
      await page.evaluate(() => window.__AERALIS__.freeze());
      await page.screenshot({ timeout: 90000, path: 'qa/shots-upgrade/mount-fly.png' });
    } else {
      const start = Date.now();
      await page.evaluate(() => {
        window.__faceTimer = setInterval(() => {
          const A = window.__AERALIS__, t = A.targetPos();
          if (t && A.state.herbs === 0) A.faceTarget(t.x, t.z);
        }, 300);
      });
      await page.keyboard.down('Shift');
      await page.keyboard.down('w');
      let won = false;
      for (let i = 0; i < 90 && !won; i++) {
        await page.waitForTimeout(700);
        const prompt = await page.evaluate(() => {
          const el = document.getElementById('prompt');
          return el.style.display === 'block' ? el.textContent : '';
        });
        if (/pick/i.test(prompt)) {
          await page.keyboard.up('w');
          await page.keyboard.press('e');
          await page.waitForTimeout(600);
          won = await page.evaluate(() => window.__AERALIS__.state.score > 0);
          if (!won) await page.keyboard.down('w');
        }
      }
      await page.keyboard.up('w');
      await page.keyboard.up('Shift');
      await page.evaluate(() => clearInterval(window.__faceTimer));
      const st = await page.evaluate(() => ({ score: window.__AERALIS__.state.score,
        herbs: window.__AERALIS__.state.herbs,
        pos: window.__AERALIS__.player.pos.toArray().map(Math.round) }));
      console.log('firstwin', JSON.stringify(st), 'won', won,
        'secondsToWin', ((Date.now() - start) / 1000).toFixed(1),
        'loadMs', loadMs, 'errors', errs.length, errs[0] || '');
      await page.evaluate(() => window.__AERALIS__.freeze());
    await page.screenshot({ timeout: 90000, path: 'qa/shots-upgrade/firstwin-win.png' });
    }
  } else {
    await page.waitForTimeout(shot === 'finale' ? 3000 : 1700);
    console.log(shot, JSON.stringify(await page.evaluate(() => window.__AERALIS__.audit())),
      'banner=', await page.evaluate(() => {
        const b = document.getElementById('banner');
        return b.className + '|' + b.textContent + '|op=' + getComputedStyle(b).opacity;
      }),
      'loadMs', loadMs, 'errors', errs.length, errs[0] || '');
    await page.evaluate(() => window.__AERALIS__.freeze());
    await page.waitForTimeout(250);
    await page.screenshot({ timeout: 90000, path: 'qa/shots-upgrade/' + shot + '.png' });
    await page.evaluate(() => window.__AERALIS__.unfreeze());
  }
  await ctx.close();
}
await browser.close();
