// QA Aeralis v2: PLAY -> mount -> TIUP pulau bergeser -> linked bertambah ->
// jembatan ada + bisa diinjak -> atlas jalan -> quest finale tetap jalan.
// Run: TMPDIR=$PWD/qa/.tmp node qa/playtest-v2.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const require = createRequire('/home/hatch/workspace/makefun/.shot-tools/package.json');
const { chromium } = require('playwright-core');
const exe = '/home/hatch/workspace/makefun/.shot-tools/browsers/chromium_headless_shell-1187/chrome-linux/headless_shell';
const BASE = 'file:///home/hatch/workspace/makefun/aeralis-v2-bot/game/index.html';
mkdirSync(new URL('./shots-v2', import.meta.url), { recursive: true });
const browser = await chromium.launch({ executablePath: exe,
  args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 600 } });
const page = await ctx.newPage();
/* SwiftShader di VM terbebani: bayangan mati khusus QA (game asli tetap on,
   sama seperti qa/shots-v2.mjs) agar playtest selesai dalam waktu wajar */
await page.addInitScript(() => {
  try { localStorage.setItem('aeralis.v2.settings.v1', JSON.stringify({volume:0,sens:100,shadow:false,muted:true})); } catch(e) {}
});
const errors = [];
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) });
page.on('pageerror', e => errors.push(String(e)));
const log = [];
const check = (name, ok, extra) => {
  const line = (ok ? 'PASS' : 'FAIL') + ' ' + name + (extra ? ' ' + extra : '');
  log.push(line); console.log(line);
};
const t0 = Date.now();
await page.goto(BASE, { timeout: 240000, waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__AERALIS__, null, { timeout: 240000 });
await page.waitForTimeout(1500);
const title = await page.evaluate(() => document.getElementById('titleScreen').textContent.replace(/\s+/g, ' '));
check('title verb mechanic', /Blow the islands into a road/i.test(title) && /27 ISLANDS TO LINK/.test(title),
  'loadMs=' + (Date.now() - t0));
const audit0 = await page.evaluate(() => window.__AERALIS__.audit());
check('audit awal linked 1/27 target Mushroom', audit0.linked === 1 && /Mushroom/.test(audit0.nextIsland),
  JSON.stringify(audit0));
await page.evaluate(() => document.getElementById('btnPlay').click());
await page.waitForTimeout(900);
const hud0 = await page.evaluate(() => document.getElementById('objective').textContent.replace(/\s+/g, ' '));
check('HUD ISLANDS LINKED + jarak', /ISLANDS LINKED 1\/27/.test(hud0) && /shift left \d+m/.test(hud0),
  JSON.stringify(hud0.slice(0, 160)));
const prompt0 = await page.evaluate(() => document.getElementById('prompt').textContent);
check('prompt mount at spawn', /mount your wind dragon/i.test(prompt0), JSON.stringify(prompt0));
await page.keyboard.press('f');
await page.waitForTimeout(500);
check('mount dragon', await page.evaluate(() => window.__AERALIS__.dragonState.mounted));

// --- UJI MEKANIK PROGRAMATIS: tiup -> pulau bergerak monoton -> linked naik ---
await page.evaluate(() => window.__AERALIS__.poseDragonAtTarget(700, 230));
await page.waitForTimeout(400);
const before = await page.evaluate(() => window.__AERALIS__.roadState());
await page.keyboard.down('Space'); // tahan Space = tiup (input asli, bukan hook)
await page.waitForTimeout(1200);
const blowProof = await page.evaluate(() => {
  const A = window.__AERALIS__; A.stepRoad(0.016, 1); return A.roadState(); });
check('Space asli mengaktifkan tiup', blowProof.blowActive && blowProof.keysSpace,
  JSON.stringify(blowProof));
/* SwiftShader headless di VM terbebani bisa <1fps dan dt clamp 0,1 membuat
   game slow-motion (terbukti: 40 sampel realtime cuma geser 3m walau
   blowActive=true). Mekaniknya diuji deterministik: Space tetap ditahan,
   simulasi jalan dimajukan dt tetap sampai pulau tersambung. */
const samples = await page.evaluate(() => {
  const A = window.__AERALIS__, out = [];
  for (let i = 0; i < 600 && A.roadState().linked < 2; i++) {
    A.stepRoad(0.05, 2); // 0,1 dtk game per sampel
    if (i % 4 === 0 || A.roadState().linked >= 2) out.push(A.roadState());
  }
  return out;
});
await page.keyboard.up('Space');
const moved = samples.some(s2 => s2.linked === before.linked &&
  Math.hypot(s2.targetPos[0] - before.targetPos[0], s2.targetPos[1] - before.targetPos[1]) > 10);
check('tiup Space -> pulau target bergerak', moved,
  'before=' + JSON.stringify(before.targetPos) + ' first=' + JSON.stringify(samples[0]?.targetPos) +
  ' blowActive=' + samples.some(s => s.blowActive));
const monotone = samples.every((s2, i) => i === 0 || s2.linked > before.linked ||
  s2.shiftLeft <= samples[i - 1].shiftLeft + 2);
/* hanya pasangan sampel target yang sama (sampel sesudah linked = pulau berikutnya) */
const maxJump = Math.max(0, ...samples.map((s2, i) => (i === 0 || s2.linked > before.linked ||
  samples[i - 1].linked > before.linked) ? 0 :
  Math.hypot(s2.targetPos[0] - samples[i - 1].targetPos[0], s2.targetPos[1] - samples[i - 1].targetPos[1])));
check('geser halus monoton tanpa lompat', monotone && maxJump < 60,
  'samples=' + samples.length + ' maxJumpPer0.4sGame=' + Math.round(maxJump));
const linked = samples.length && samples[samples.length - 1].linked > before.linked;
check('linked bertambah 1->2 + jembatan terbangun', linked &&
  samples[samples.length - 1].bridges >= 1,
  JSON.stringify(samples[samples.length - 1]));
const hud1 = await page.evaluate(() => document.getElementById('objKicker').textContent);
check('HUD counter naik', /ISLANDS LINKED 2\/27/.test(hud1), hud1);

// --- jembatan bisa diinjak: teleport ke tengah dek, ground harus dek ---
const deck = await page.evaluate(() => {
  const A = window.__AERALIS__;
  A.stageRoad(2, 0);
  const isl = A.ISLANDS[1];
  A.teleport(isl.x / 2, isl.z / 2); // tengah jembatan hub->Mushroom
  return new Promise(res => setTimeout(() => res({
    y: Math.round(A.player.pos.y), pos: A.player.pos.toArray().map(Math.round),
    linked: A.linkedCount() }), 900));
});
check('dek jembatan bisa diinjak (tidak jatuh)', deck.y > 4 && deck.y < 30, JSON.stringify(deck));

// --- pra-geser pulau berikutnya + atlas ---
await page.evaluate(() => { const A = window.__AERALIS__; A.stageRoad(2, 0); A.poseDragonAtTarget(650, 230); });
const preBefore = await page.evaluate(() => {
  const A = window.__AERALIS__, nxt = A.ISLANDS[12];
  return { x: Math.round(nxt.x), z: Math.round(nxt.z), shift: Math.round(A.shiftLeft(nxt)) };
});
await page.keyboard.down('Space');
await page.waitForTimeout(800);
await page.evaluate(() => window.__AERALIS__.stepRoad(0.05, 40)); // 2 dtk game
await page.keyboard.up('Space');
const preAfter = await page.evaluate(() => {
  const A = window.__AERALIS__, nxt = A.ISLANDS[12];
  return { x: Math.round(nxt.x), z: Math.round(nxt.z), shift: Math.round(A.shiftLeft(nxt)),
    state: A.roadState() };
});
check('pulau target bergeser saat ditiup (Ruins)', preAfter.state.shiftLeft < 637,
  JSON.stringify(preAfter.state));
console.log('INFO pra-geser Fisher shift', preBefore.shift, '->', preAfter.shift);
await page.keyboard.press('m');
await page.waitForTimeout(800);
check('atlas jalan terbuka', await page.evaluate(() =>
  document.getElementById('mapOverlay').style.display === 'flex'));
await page.keyboard.press('m');
await page.waitForTimeout(400);

// --- isi samping tetap: quest chain sampai festival ---
for (let i = 0; i < 4; i++) {
  await page.evaluate(() => window.__AERALIS__.completeQuestForTest());
  await page.waitForTimeout(650);
}
check('festival finale tetap jalan', await page.evaluate(() =>
  window.__AERALIS__.state.finished &&
  document.getElementById('ending').style.display === 'flex'));
await page.evaluate(() => document.getElementById('btnFreeRoam').click());

// --- jalan lengkap programatis ---
await page.evaluate(() => window.__AERALIS__.stageRoad(27, 0));
await page.waitForTimeout(600);
const fin = await page.evaluate(() => window.__AERALIS__.roadState());
check('jalan lengkap 27/27 + 26 jembatan', fin.linked === 27 && fin.bridges === 26, JSON.stringify(fin));
const fps = await page.evaluate(() => new Promise(resolve => {
  let frames = 0; const start = performance.now();
  const tick = () => { frames++;
    if (performance.now() - start < 3000) requestAnimationFrame(tick);
    else resolve(Math.round(frames / ((performance.now() - start) / 1000))); };
  requestAnimationFrame(tick);
}));
check('audit final', true,
  JSON.stringify(await page.evaluate(() => window.__AERALIS__.audit())) + ' swiftshaderFps=' + fps);
console.log(log.join('\n'));
console.log('console/page errors:', errors.length, errors.slice(0, 8));
await browser.close();
process.exit(errors.length || log.some(l => l.startsWith('FAIL')) ? 1 : 0);
