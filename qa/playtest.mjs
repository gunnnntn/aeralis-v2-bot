// QA Aeralis upgrade: PLAY -> mount prompt -> herb win -> NPC dialog EN ->
// dragon flight -> atlas/fast-travel -> quest chain finale -> FPS sample.
// Run: TMPDIR=$PWD/qa/.tmp node qa/playtest.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/home/hatch/workspace/makefun/.shot-tools/package.json');
const { chromium } = require('playwright-core');
const exe = '/home/hatch/workspace/makefun/.shot-tools/browsers/chromium_headless_shell-1187/chrome-linux/headless_shell';
const BASE = 'file:///home/hatch/workspace/makefun/open-world-entry2-bot/game/index.html';
mkdirSync(new URL('./shots-upgrade', import.meta.url), { recursive: true });
const browser = await chromium.launch({ executablePath: exe,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) });
page.on('pageerror', e => errors.push(String(e)));
const log = [];
const check = (name, ok, extra) => {
  const line = (ok ? 'PASS' : 'FAIL') + ' ' + name + (extra ? ' ' + extra : '');
  log.push(line); console.log(line);
};
const t0 = Date.now();
await page.goto(BASE, { timeout: 90000, waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__AERALIS__, null, { timeout: 60000 });
await page.waitForTimeout(1400);
check('load+title', await page.evaluate(() =>
  !!document.getElementById('btnPlay') && document.body.classList.contains('title-open')),
  'loadMs=' + (Date.now() - t0) + ' ' +
  JSON.stringify(await page.evaluate(() => window.__AERALIS__.audit())));
await page.click('#btnPlay');
await page.waitForTimeout(2600);
const prompt0 = await page.evaluate(() => document.getElementById('prompt').textContent);
check('prompt mount at spawn', /mount your wind dragon/i.test(prompt0), JSON.stringify(prompt0));
const obj = await page.evaluate(() => document.getElementById('objective').textContent);
check('objective TASK+distance EN', /TASK 1\/4/.test(obj) && /\d+m/.test(obj),
  JSON.stringify(obj.replace(/\s+/g, ' ').slice(0, 120)));
const winStart = Date.now();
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
check('first win (sky leaf)', won,
  'seconds=' + ((Date.now() - winStart) / 1000).toFixed(1) +
  ' score=' + await page.evaluate(() => window.__AERALIS__.state.score) +
  ' pos=' + JSON.stringify(await page.evaluate(() =>
    window.__AERALIS__.player.pos.toArray().map(Math.round))));
await page.evaluate(() => {
  const A = window.__AERALIS__, n = A.npcs[0];
  A.teleport(n.x + 7, n.z + 7);
});
await page.waitForTimeout(700);
await page.keyboard.press('e');
await page.waitForTimeout(500);
check('NPC dialogue EN', await page.evaluate(() =>
  document.getElementById('dialogue').style.display === 'block' &&
  /sky leaves|remedy/i.test(document.getElementById('dlgLine').textContent)),
  await page.evaluate(() => document.getElementById('dlgLine').textContent));
await page.keyboard.press('Escape');
await page.evaluate(() => {
  const A = window.__AERALIS__;
  A.teleport(A.dragonState.pos.x - 40, A.dragonState.pos.z + 40);
});
await page.waitForTimeout(500);
await page.keyboard.press('f');
await page.waitForTimeout(400);
check('mount dragon', await page.evaluate(() => window.__AERALIS__.dragonState.mounted));
const dBefore = await page.evaluate(() => [...window.__AERALIS__.dragonState.pos.toArray()]);
await page.keyboard.down('w'); await page.keyboard.down(' ');
await page.waitForFunction((before) => {
  const p = window.__AERALIS__.dragonState.pos;
  return Math.hypot(p.x - before[0], p.z - before[2]) > 12;
}, dBefore, { timeout: 60000 }).catch(() => {});
await page.keyboard.up('w'); await page.keyboard.up(' ');
const dAfter = await page.evaluate(() => [...window.__AERALIS__.dragonState.pos.toArray()]);
check('dragon flight', Math.hypot(dAfter[0] - dBefore[0], dAfter[2] - dBefore[2]) > 12,
  JSON.stringify(dAfter.map(Math.round)));
await page.keyboard.press('m');
await page.waitForTimeout(800);
check('atlas map open', await page.evaluate(() =>
  document.getElementById('mapOverlay').style.display === 'flex'));
await page.evaluate(() => window.__AERALIS__.fastTravel(9));
await page.waitForTimeout(800);
check('fast travel lighthouse', await page.evaluate(() => {
  const A = window.__AERALIS__, isl = A.ISLANDS[9];
  return Math.hypot(A.player.pos.x - isl.x, A.player.pos.z - isl.z) < isl.r &&
    A.state.visited.includes(9);
}));
for (let i = 0; i < 4; i++) {
  await page.evaluate(() => window.__AERALIS__.completeQuestForTest());
  await page.waitForTimeout(650);
}
check('festival finale', await page.evaluate(() =>
  window.__AERALIS__.state.finished &&
  document.getElementById('ending').style.display === 'flex'));
await page.evaluate(() => document.getElementById('btnFreeRoam').click());
const fps = await page.evaluate(() => new Promise(resolve => {
  let frames = 0;
  const start = performance.now();
  const tick = () => {
    frames++;
    if (performance.now() - start < 3000) requestAnimationFrame(tick);
    else resolve(Math.round(frames / ((performance.now() - start) / 1000)));
  };
  requestAnimationFrame(tick);
}));
check('audit final', true,
  JSON.stringify(await page.evaluate(() => window.__AERALIS__.audit())) +
  ' swiftshaderFps=' + fps);
console.log(log.join('\n'));
console.log('console/page errors:', errors.length, errors.slice(0, 8));
await browser.close();
process.exit(errors.length || log.some(l => l.startsWith('FAIL')) ? 1 : 0);
