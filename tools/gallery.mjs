// tools/gallery.mjs — 批量场景截图（无头 Edge）
import { launch, sleep } from './cdp.mjs';

const sceneArg = (process.argv[2] || 'all').split(',');
const page = await launch({ width: 1280, height: 900 });
if (!page.ready) { console.error('NOT READY', JSON.stringify(page.logs, null, 1)); await page.close(); process.exit(1); }

await page.evaluate(`
window.__H = {
  tick(n, fn) { const g = __RM_GAME; for (let i = 0; i < n; i++) { if (fn) fn(); RM.Input.beginTick(); g.tick(); } },
  play(def, camX, px, inv) {
    const g = __RM_GAME; window.__H.clear();
    g.startStage(def); g.introT = 0; __H.tick(2);
    const p = g.player; g.cam.x = camX; p.x = camX + px; p.y = 186; p.invuln = inv || 99999;
    __H.tick(12, () => { p.invuln = 99999; p.hp = 28; });
  },
  arena(def, id, ticks, queue) {
    const g = __RM_GAME; window.__H.clear();
    g.progress = { defeated: ['toad','bright','pharaoh','ring','dust','dive','skull','drill'], weapons: RM.WEAPON_ORDER.slice(1), wily: false };
    g.lives = 3;
    g.startStage(def); if (queue) g.fortressQueue = queue; g.introT = 0; __H.tick(2);
    const p = g.player; g.cam.x = g.stage.pxW - 256; p.x = g.stage.arenaX + 110; p.y = 186; p.invuln = 99999;
    __H.tick(4, () => { p.invuln = 99999; });
    __H.tick(ticks || 100, () => { p.invuln = 99999; p.hp = 28; });
  },
  clear() { const vt = RM.Input._vt; for (const k in vt) vt[k] = false; const kb = RM.Input._kb; for (const k in kb) kb[k] = false; }
};
'ok'`);

console.error('helper ok'); const mod = await import('./scenes.mjs'); console.error('scenes', Object.keys(mod.SCENES).length);
const scenes = mod.SCENES;
for (const name of Object.keys(scenes)) {
  if (sceneArg[0] !== 'all' && !sceneArg.includes(name)) continue;
  try {
    console.error('scene', name);
    await page.evaluate(scenes[name].setup);
    console.error('setup done');
    await sleep(scenes[name].wait || 180);
    const f = await page.screenshot('tools/shots/g_' + name + '.png');
    console.error('saved', name, 'state=', await page.evaluate('__RM_GAME.state'));
  } catch (e) { console.error('FAILED', name, e.message.split('\n')[0]); }
}
const errs = page.logs.filter(l => l.type === 'exception' || l.type === 'console.error');
console.error('page errors:', errs.length);
for (const e of errs.slice(0, 8)) console.error(e.type, String(e.text).split('\n').slice(0, 4).join(' | '));
await page.close();
