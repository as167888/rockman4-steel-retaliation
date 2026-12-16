// tools/test.mjs — 无头浏览器逻辑测试（通过 CDP 在游戏页面内同步驱动 tick）
import { launch, sleep } from './cdp.mjs';

const page = await launch({ width: 1280, height: 900 });
if (!page.ready) { console.log('NOT READY', JSON.stringify(page.logs, null, 1)); await page.close(); process.exit(1); }

// 注入测试辅助
await page.evaluate(String.raw`
window.__T = {
  sim(g, n, fn) { const I = RM.Input; for (let i = 0; i < n; i++) { if (fn) fn(i); I.beginTick(); g.tick(); } },
  down(a) { RM.Input._vt[a] = true; },
  press(a) { RM.Input.press(a); },
  release(a) { RM.Input.release(a); },
  clearInput() { const vt = RM.Input._vt; for (const k in vt) vt[k] = false; const kb = RM.Input._kb; for (const k in kb) kb[k] = false; },
  safe(g) { return function () { g.player.invuln = 100000; if (g.player.hp > 28) g.player.hp = 28; }; },
  toArena(g, def, queue) {
    g.startStage(def); if (queue) g.fortressQueue = queue; g.introT = 0; this.clearInput(); this.sim(g, 2);
    const p = g.player; g.cam.x = g.stage.pxW - RM.W; p.x = g.stage.arenaX + 110; p.y = 186; p.invuln = 100000;
    this.sim(g, 4, this.safe(g));
    return g;
  }
};
'done'`);

const tests = [];
const test = (name, fn) => tests.push({ name, code: `(() => { const g = __RM_GAME; const T = __T; ${fn} })()` });

test('build-all-stages', `
  const out = {};
  const all = RM.Stages.STAGES.concat([RM.Stages.FINAL_STAGE]);
  for (const def of all) {
    const st = RM.Stages.create(def);
    const a = st.arenaX / 16;
    let ok = true;
    if (st.cols !== 160 || st.pxW !== 2560) ok = false;
    // 起点与检查点脚下必须有地
    if (!st.start || st.start.y + 22 !== 13 * 16) ok = false;
    if (!(st.grid[13 * st.cols + (a + 1)] === RM.T.SOLID)) ok = false;
    if (st.grid[13 * st.cols + (a + 8)] !== RM.T.SOLID) ok = false;
    if (st.grid[12 * st.cols + (st.cols - 1)] !== RM.T.SOLID) ok = false;
    // 生成物不嵌入实心：检查生成格与其下方/上方
    let bad = [];
    for (const s of st.spawns) {
      if (s.type === 'item') {
        const t = st.grid[s.ty * st.cols + s.tx];
        if (t === RM.T.SOLID) bad.push(s.type + ':' + s.kind + '@' + s.tx + ',' + s.ty);
      }
    }
    out[def.id] = { ok, cols: st.cols, spawns: st.spawns.length, enemies: st.spawns.filter(s => s.type !== 'item').length, items: st.spawns.filter(s => s.type === 'item').length, bad };
  }
  return out;
`);

test('ground-jump-slide', `
  g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 5);
  const p = g.player; const r = {};
  g.enemies = []; g.pickups = [];
  r.state = g.state; r.grounded = p.onGround; r.y0 = +p.y.toFixed(2);
  const x0 = p.x;
  T.down('right'); T.sim(g, 20); T.clearInput(); r.walked = +(p.x - x0).toFixed(1);
  T.sim(g, 3);
  let minY = p.y; T.press('jump'); T.sim(g, 46, () => { if (p.y < minY) minY = p.y; });
  T.release('jump'); T.sim(g, 20);
  r.jumpH = +(186 - minY).toFixed(1); r.landedY = +p.y.toFixed(2); r.onGround = p.onGround;
  // 滑铲
  T.press('down'); T.press('jump'); T.sim(g, 1); T.release('jump');
  r.slideState = p.state; r.slideH = p.h;
  T.sim(g, 45); T.release('down'); T.sim(g, 5);
  r.afterSlide = { state: p.state, h: p.h, onGround: p.onGround, y: +p.y.toFixed(2) };
  return r;
`);

test('shoot-charge', `
  g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 3);
  const p = g.player; const r = {};
  g.enemies = []; g.pickups = []; g.shots = [];
  T.press('shoot'); T.sim(g, 1);
  r.small = g.shots.filter(s => s.owner === 'player' && s.kind === 'buster').length;
  const s0 = g.shots.find(s => s.kind === 'buster'); const sx = s0 ? s0.x : null;
  T.sim(g, 5); r.moved = s0 ? +(s0.x - sx).toFixed(1) : null;
  T.release('shoot'); T.sim(g, 90); r.cleared = g.shots.length;
  T.press('shoot'); T.sim(g, 80, T.safe(g));
  r.chargeLevel = p.chargeLevel; r.chargeT = p.chargeT;
  T.release('shoot'); T.sim(g, 1, T.safe(g));
  r.charge2 = g.shots.filter(s => s.kind === 'charge2').length;
  return r;
`);

test('weapons-all', `
  g.progress.weapons = RM.WEAPON_ORDER.slice(1);
  g.startStage(RM.Stages.STAGES[7]); g.introT = 0; T.clearInput(); T.sim(g, 3);
  const p = g.player; p.refillWeapons();
  const out = {};
  for (const id of RM.WEAPON_ORDER.slice(1)) {
    p.weapon = id; p.energy[id] = 28; g.shots = []; g.enemyFreeze = 0; p.barrierT = 0;
    T.press('shoot'); T.sim(g, 1, T.safe(g)); T.release('shoot'); T.sim(g, 6, T.safe(g));
    out[id] = { energy: p.energy[id], shots: g.shots.filter(s => s.owner === 'player').map(s => s.kind), freeze: g.enemyFreeze, barrier: p.barrierT };
    T.sim(g, 45, T.safe(g));
  }
  return out;
`);

test('enemy-damage-death-gameover', `
  g.lives = 2; g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 3);
  const p = g.player; const r = {};
  g.enemies = [RM.makeEnemy(g, 'walker', 4, 12, {})]; g.pickups = [];
  T.sim(g, 40);
  r.hpAfter = p.hp; r.invuln = p.invuln;
  // 生命归零
  p.hp = 1; p.invuln = 0; T.sim(g, 50);
  r.dead = p.dead;
  T.sim(g, 130);
  r.afterRespawn = [g.state, g.lives, p.dead, p.hp, +p.x.toFixed(1), p.y];
  // GAME OVER
  g.lives = 1; p.invuln = 0; g.killPlayer('pit'); T.sim(g, 120);
  r.gameover = [g.state, g.lives];
  T.press('start'); T.sim(g, 1); T.release('start');
  r.afterContinue = [g.state, g.lives, p.dead, p.hp];
  return r;
`);

test('checkpoint', `
  g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 2);
  const p = g.player, st = g.stage; g.enemies = []; g.pickups = [];
  p.x = st.checkpoint.x + 4; p.y = 186; p.invuln = 10000;
  T.sim(g, 4, T.safe(g));
  const r = { cpX: g.respawnPoint.x, expect: st.checkpoint.x };
  g.lives = 2; p.invuln = 0; g.killPlayer('pit'); T.sim(g, 110);
  r.afterRespawn = [g.state, +g.player.x.toFixed(1), g.player.y, g.player.dead, g.player.hp];
  return r;
`);

test('boss-ai-all', `
  const ids = ['toad', 'bright', 'pharaoh', 'ring', 'dust', 'dive', 'skull', 'drill'];
  const res = {};
  for (const id of ids) {
    const idx = RM.Stages.STAGES.findIndex(d => d.boss === id);
    g.progress.weapons = []; g.lives = 3; g.progress.defeated = [];
    T.toArena(g, RM.Stages.STAGES[idx]);
    if (!g.locked || !g.boss) { res[id] = { err: 'no boss', locked: g.locked }; continue; }
    T.sim(g, 100, T.safe(g));
    const mode = []; const hp0 = g.boss.hp;
    let err = null;
    try {
      for (let i = 0; i < 420; i++) { T.safe(g)(); RM.Input.beginTick(); g.tick(); mode.push(g.boss && g.boss.mode || ''); if (!g.boss || g.boss.dead) break; }
    } catch (e) { err = e.message; }
    res[id] = { state: g.state, hp: g.boss && g.boss.hp, hp0, shots: g.shots.length, modes: Array.from(new Set(mode)).slice(0, 8), err };
  }
  // 威利机器
  g.progress.weapons = RM.WEAPON_ORDER.slice(1);
  T.toArena(g, RM.Stages.FINAL_STAGE, ['wily']);
  T.sim(g, 130, T.safe(g));
  let err = null; let phases = [];
  try {
    for (let i = 0; i < 520; i++) { T.safe(g)(); g.boss.hp = Math.min(g.boss.hp, 28); RM.Input.beginTick(); g.tick(); phases.push(g.boss && g.boss.phase); if (!g.boss || g.boss.dead) break; }
  } catch (e) { err = e.message; }
  res.wily = { state: g.state, hp: g.boss && g.boss.hp, shots: g.shots.length, phase: g.boss && g.boss.phase, phases: Array.from(new Set(phases)), err };
  return res;
`);

test('boss-weak-defeat-all', `
  const ids = ['toad', 'bright', 'pharaoh', 'ring', 'dust', 'dive', 'skull', 'drill'];
  const res = {};
  for (const id of ids) {
    const idx = RM.Stages.STAGES.findIndex(d => d.boss === id);
    g.progress = { defeated: [], weapons: [], wily: false }; g.lives = 3;
    T.toArena(g, RM.Stages.STAGES[idx]);
    T.sim(g, 100, T.safe(g));
    const b = g.boss; const r = { hp0: b.hp, stateAfterIntro: b.state };
    b.invuln = 0; b.hurt(1, 'buster', g); r.buster = b.hp;
    T.sim(g, 12, T.safe(g));
    b.invuln = 0; b.hurt(1, RM.WEAK[id], g); r.weak = b.hp;
    T.sim(g, 12, T.safe(g));
    b.invuln = 0; b.hurt(999, 'buster', g); r.dead = b.dead;
    T.sim(g, 150, T.safe(g));
    r.state = g.state; r.weapons = g.progress.weapons.slice(); r.defeated = g.progress.defeated.slice();
    // 武器获得画面确认返回（weapT 需要 > 60）
    T.sim(g, 70, T.safe(g));
    T.press('start'); T.sim(g, 1, T.safe(g)); T.release('start');
    r.afterConfirm = g.state;
    res[id] = r;
  }
  // 威利
  g.progress = { defeated: ids.slice(), weapons: RM.WEAPON_ORDER.slice(1), wily: false };
  T.toArena(g, RM.Stages.FINAL_STAGE, ['wily']);
  T.sim(g, 140, T.safe(g));
  const b = g.boss; b.untargetable = false; b.invuln = 0; b.hurt(999, 'buster', g);
  T.sim(g, 150, T.safe(g));
  res.wily = { state: g.state, wily: g.progress.wily };
  // 结局三页
  for (let i = 0; i < 3; i++) { T.sim(g, 40, T.safe(g)); T.press('start'); T.sim(g, 1, T.safe(g)); T.release('start'); }
  res.afterEnding = g.state;
  return res;
`);

test('fortress-rush', `
  g.progress = { defeated: ['toad','bright','pharaoh','ring','dust','dive','skull','drill'], weapons: RM.WEAPON_ORDER.slice(1), wily: false };
  g.lives = 3; g.fortressQueue = []; g.startStage(RM.Stages.FINAL_STAGE); g.introT = 0; T.clearInput(); T.sim(g, 2);
  const p = g.player; g.cam.x = g.stage.pxW - RM.W; p.x = g.stage.arenaX + 110; p.y = 186; p.invuln = 100000;
  T.sim(g, 90, T.safe(g));
  const seq = [];
  for (let round = 0; round < 5; round++) {
    let guard = 0;
    while ((!g.boss || g.boss.state === 'intro') && guard++ < 500) { T.safe(g)(); RM.Input.beginTick(); g.tick(); }
    if (!g.boss) { seq.push('none'); break; }
    seq.push(g.boss.id);
    g.boss.untargetable = false; g.boss.invuln = 0; g.boss.hurt(999, 'buster', g);
    guard = 0;
    while (g.state === 'playing' && guard++ < 600) { T.safe(g)(); RM.Input.beginTick(); g.tick(); }
    if (g.state !== 'playing') break;
    for (let i = 0; i < 110; i++) { T.safe(g)(); RM.Input.beginTick(); g.tick(); }
  }
  return { seq, state: g.state, hp: p.hp, lives: g.lives, bossIdx: g.bossIndex };
`);

test('menu-flow', `
  const r = {};
  g.state = 'title'; g.titleCursor = 0;
  g.progress = { defeated: ['toad'], weapons: ['rain'], wily: false }; g.saveGame(); g.refreshTitleItems();
  r.hasCont = g.titleItems.some(i => i.id === 'continue');
  T.clearInput();
  T.press('start'); T.sim(g, 1); T.release('start');
  r.afterNew = [g.state, g.progress.defeated.length, g.lives];
  T.press('right'); T.sim(g, 1); T.release('right');
  T.press('right'); T.sim(g, 1); T.release('right');
  r.cursor = g.selectCursor;
  T.press('start'); T.sim(g, 1); T.release('start');
  r.afterPick = [g.state, g.currentDef && g.currentDef.id];
  // 未解锁时不能进入要塞
  g.progress = { defeated: ['toad','bright','pharaoh','ring','dust','dive','skull','drill'], weapons: RM.WEAPON_ORDER.slice(1), wily: false };
  g.gotoSelect(); g.selectCursor = 4;
  T.press('down'); T.sim(g, 1); T.release('down'); r.fortressCursor = g.selectCursor;
  T.press('start'); T.sim(g, 1); T.release('start'); r.fortressStage = [g.state, g.currentDef && g.currentDef.id];
  // 帮助页
  g.state = 'title'; g.titleCursor = 0; g.refreshTitleItems();
  g.titleCursor = g.titleItems.findIndex(i => i.id === 'help');
  T.press('start'); T.sim(g, 1); T.release('start'); r.help = g.state;
  T.press('start'); T.sim(g, 1); T.release('start'); r.backTitle = g.state;
  return r;
`);

test('ladder-climb', `
  g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 2);
  const p = g.player, st = g.stage; g.enemies = []; g.pickups = g.pickups.filter(k => k.kind === 'life');
  const r = {};
  g.cam.x = 42 * 16 - 110;
  p.x = 42 * 16 + 8 - p.w / 2; p.y = 186; p.invuln = 100000;
  T.sim(g, 2, T.safe(g));
  r.overlap = p.ladderOverlap(g);
  T.down('up'); T.sim(g, 4, T.safe(g));
  r.stateUp = p.state;
  T.sim(g, 62, T.safe(g));
  r.atTop = { y: +p.y.toFixed(1), state: p.state };
  T.clearInput();
  T.press('right'); T.sim(g, 3, T.safe(g)); T.release('right');
  r.stepped = { state: p.state, x: +p.x.toFixed(1), y: +p.y.toFixed(2), onGround: p.onGround };
  T.down('right'); T.sim(g, 30, T.safe(g)); T.clearInput(); T.sim(g, 2, T.safe(g));
  r.livesAfter1up = g.lives; r.x = +p.x.toFixed(1); r.y = +p.y.toFixed(2); r.onGround = p.onGround;
  // 回到梯子顶端，按下爬下
  p.x = 42 * 16 + 8 - p.w / 2; p.y = 144 - p.h; p.vy = 0; p.vx = 0;
  T.down('down'); T.sim(g, 6, T.safe(g)); r.downState = p.state;
  T.sim(g, 50, T.safe(g)); r.bottom = { state: p.state, y: +p.y.toFixed(1), onGround: p.onGround };
  T.clearInput();
  return r;
`);

test('stage-run-all', `
  const all = RM.Stages.STAGES.concat([RM.Stages.FINAL_STAGE]);
  const out = {};
  for (const def of all) {
    try {
      g.progress = { defeated: [], weapons: RM.WEAPON_ORDER.slice(1), wily: false }; g.lives = 40;
      g.startStage(def); g.introT = 0; T.clearInput(); T.sim(g, 2);
      const p = g.player, st = g.stage; p.refillAll();
      for (let s = 0; s < 9; s++) {
        if (g.state !== 'playing') break;
        g.cam.x = s * 256; p.x = Math.min(g.cam.x + 40, st.arenaX - 20); p.y = 186; p.vx = 0; p.vy = 0; p.dead = false; g.deathT = 0;
        for (let i = 0; i < 100; i++) {
          p.invuln = 100000; if (p.hp < 20) p.hp = 28;
          if (i === 10) RM.Input.press('jump');
          if (i === 38) RM.Input.release('jump');
          if (i === 50) RM.Input.press('shoot');
          if (i === 54) RM.Input.release('shoot');
          if (i === 60) { p.weapon = RM.WEAPON_ORDER[1 + (s + i) % 8]; p.energy[p.weapon] = 28; RM.Input.press('shoot'); }
          if (i === 64) RM.Input.release('shoot');
          if (i % 20 === 0) RM.Input._vt.right = !RM.Input._vt.right;
          RM.Input.beginTick(); g.tick();
          if (g.locked) break;
        }
      }
      T.clearInput();
      out[def.id] = { ok: true, enemies: g.enemies.filter(e => !e.dead).length, shots: g.shots.length, state: g.state, lives: g.lives };
    } catch (e) { out[def.id] = { ok: false, err: e.message }; }
  }
  return out;
`);

test('double-jump', `
  g.charId = 'rock'; g.lives = 3; g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 4);
  const p = g.player; g.enemies = []; g.pickups = []; const r = { char: p.charId, maxAir: p.char.airJumps };
  T.press('jump'); T.sim(g, 7, T.safe(g)); r.y1 = +p.y.toFixed(1); T.release('jump'); T.sim(g, 1, T.safe(g));
  r.airJumpsBefore = p.airJumpsLeft;
  const before = p.y;
  T.press('jump'); T.sim(g, 7, T.safe(g));
  r.airJumpsAfter = p.airJumpsLeft; r.djFlash = p.djFlash > 0; r.vyUp = p.vy < -2; r.roseMore = p.y < before - 10;
  // 第三次按跳无效
  T.release('jump'); T.sim(g, 2, T.safe(g)); T.press('jump'); T.sim(g, 2, T.safe(g)); r.airJumpsAfterThird = p.airJumpsLeft;
  T.release('jump'); T.sim(g, 70, T.safe(g));
  r.landed = [p.onGround, +p.y.toFixed(1), p.airJumpsLeft];
  // 空中 下+跳 对洛克人来说等同空中冲刺
  T.press('jump'); T.sim(g, 6, T.safe(g)); T.release('jump'); T.sim(g, 2, T.safe(g));
  T.press('down'); T.press('jump'); T.sim(g, 2, T.safe(g)); T.release('jump');
  r.downDashState = [p.state, p.airDashLeft];
  T.release('down'); T.sim(g, 70, T.safe(g));
  return r;
`);

test('air-dash-big-jump', `
  g.charId='rock'; g.lives=3; g.startStage(RM.Stages.STAGES[0]); g.introT=0; T.clearInput(); T.sim(g,4);
  const p=g.player; g.enemies=[]; g.pickups=[]; g.cam.x=0; T.clearInput();
  const resetGround=(x)=>{ p.x=x; p.y=186; p.vx=0; p.vy=0; p.h=22; p.w=12; p.onGround=true; p.state='normal'; p.djBuffer=0; p.jumpBoostT=0; p.dir=1; T.sim(g,2,T.safe(g)); };
  const r={};
  resetGround(34);
  // 起跳 → 空中按空格冲刺
  T.press('jump'); T.sim(g,6,T.safe(g)); T.release('jump'); T.sim(g,1,T.safe(g));
  r.airDashLeftBefore = p.airDashLeft;
  T.press('dash'); T.sim(g,1,T.safe(g)); T.release('dash');
  r.dash = [p.state, +p.vx.toFixed(1), p.airDashLeft];
  T.sim(g,4,T.safe(g));
  // 冲刺中按 V → 大跳
  T.press('jump'); T.sim(g,1,T.safe(g)); T.release('jump');
  r.bigJump = [p.state, +p.vy.toFixed(2), p.jumpBoostT>0, p.bigFlash>0, p.onGround];
  const y0=p.y; let minY=p.y; T.press('right');
  T.sim(g,6,T.safe(g)); r.boostVx = +p.vx.toFixed(2);
  T.sim(g,22, ()=>{ T.safe(g)(); if(p.y<minY) minY=p.y; });
  r.rise = +(y0-minY).toFixed(1);
  T.release('right'); T.sim(g,80,T.safe(g));
  r.landed = [p.onGround, +p.y.toFixed(1), p.airDashLeft];
  // 地面滑铲中按 V → 大跳
  resetGround(34);
  T.press('dash'); T.sim(g,1,T.safe(g)); T.release('dash');
  r.groundDash = [p.state, p.h];
  T.sim(g,5,T.safe(g));
  T.press('jump'); T.sim(g,1,T.safe(g)); T.release('jump');
  r.groundBig = [p.state, p.h, +p.vy.toFixed(2), p.onGround];
  let min2=p.y; T.sim(g,20, ()=>{ T.safe(g)(); if(p.y<min2) min2=p.y; });
  r.groundRise = +(186-min2).toFixed(1);
  T.sim(g,70,T.safe(g));
  r.groundLanded = [p.onGround, +p.y.toFixed(1)];
  // 冲刺自然结束后的短暂窗口按 V → 大跳
  resetGround(34);
  T.press('dash'); T.sim(g,1,T.safe(g)); T.release('dash');
  T.sim(g,36,T.safe(g));
  r.afterSlide = [p.state, p.onGround, p.djBuffer>0];
  T.press('jump'); T.sim(g,1,T.safe(g)); T.release('jump');
  r.bufferBig = [p.state, +p.vy.toFixed(2), p.jumpBoostT>0];
  T.sim(g,80,T.safe(g));
  // 超级装甲：空格 = 空中冲刺，↓+V = 砸地
  g.charId='super'; p.applyCharacter('super'); p.reset(34,186); T.sim(g,2,T.safe(g));
  T.press('jump'); T.sim(g,6,T.safe(g)); T.release('jump'); T.sim(g,1,T.safe(g));
  T.press('dash'); T.sim(g,1,T.safe(g)); T.release('dash'); r.superSpace = [p.state, p.airDashLeft];
  T.sim(g, 60, T.safe(g));
  p.x=34; p.y=186; p.vx=0; p.vy=0; p.h=22; p.onGround=true; p.state='normal'; p.djBuffer=0; T.sim(g,2,T.safe(g));
  T.press('jump'); T.sim(g,6,T.safe(g)); T.release('jump'); T.sim(g,1,T.safe(g));
  T.press('down'); T.press('jump'); T.sim(g,1,T.safe(g)); T.release('jump'); T.release('down');
  r.superSlam = [p.state];
  let guard=0; while(p.state==='slam' && guard++<40) T.sim(g,1,T.safe(g));
  r.superSlamEnd = [p.state, p.onGround];
  return r;
`);

test('zero-saber', `
  g.charId = 'zero'; g.lives = 3; g.progress.weapons = []; g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 4);
  const p = g.player; g.pickups = []; const r = { char: p.charId, primary: p.char.primaryName, weapon: p.weapon };
  // 近战斩击
  const e = RM.makeEnemy(g, 'walker', 3, 12); e.active = true; g.enemies = [e];
  p.x = 34; p.dir = 1;
  T.press('shoot'); T.sim(g, 1, T.safe(g)); T.release('shoot');
  r.slashT = p.slashT; r.slashCD = p.slashCD; r.enemyDead = e.dead;
  // 抵消弹幕
  T.sim(g, 12, T.safe(g));
  g.enemies = []; g.shots = [];
  g.addShot(RM.Shots.ebullet(p.x + p.w + 9, p.y + 10, 0, 0, 2));
  T.press('shoot'); T.sim(g, 1, T.safe(g)); T.release('shoot'); T.sim(g, 1, T.safe(g));
  r.bulletCleared = g.shots.filter(s => s.owner === 'enemy' && !s.dead).length === 0;
  // 蓄力光刃波
  T.sim(g, 12, T.safe(g)); g.shots = [];
  T.press('shoot'); T.sim(g, 48, T.safe(g)); r.chargeLevel = p.chargeLevel; T.release('shoot'); T.sim(g, 1, T.safe(g));
  r.waves = g.shots.filter(s => s.kind === 'saberwave').length;
  T.sim(g, 30, T.safe(g)); g.shots = [];
  // 高速冲刺
  p.x = 34; p.y = 186; p.onGround = true; p.state = 'normal'; T.sim(g, 2, T.safe(g));
  T.press('down'); T.press('jump'); T.release('jump'); T.sim(g, 1, T.safe(g));
  r.dash = [p.state, p.h]; T.sim(g, 3, T.safe(g)); r.dashVx = +p.vx.toFixed(1);
  T.release('down'); T.sim(g, 30, T.safe(g));
  r.afterDash = [p.state, p.h, p.onGround];
  // 空中冲刺（↓ + X）
  T.press('jump'); T.sim(g, 6, T.safe(g)); T.release('jump'); T.sim(g, 2, T.safe(g));
  T.press('down'); T.press('jump'); T.sim(g, 2, T.safe(g)); r.airDash = [p.state, p.airDashLeft];
  T.release('jump'); T.release('down'); T.sim(g, 40, T.safe(g));
  r.landed = [p.state, p.onGround];
  return r;
`);

test('jet-armor', `
  g.charId = 'jet'; g.lives = 3; g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 4);
  const p = g.player; g.enemies = []; g.pickups = []; const r = { char: p.charId, primary: p.char.primaryName, fuel0: p.jetFuel };
  // 起跳 → 二段跳并长按悬浮
  T.press('jump'); T.sim(g, 6, T.safe(g)); T.release('jump'); T.sim(g, 1, T.safe(g));
  T.press('jump'); T.sim(g, 34, T.safe(g));
  r.hover = [p.jetActive, +p.vy.toFixed(2), p.airJumpsLeft, Math.round(p.jetFuel)];
  T.sim(g, 20, T.safe(g));
  r.hover2 = [+p.vy.toFixed(2), Math.round(p.jetFuel)];
  T.release('jump'); T.sim(g, 70, T.safe(g));
  r.landed = [p.onGround, +p.y.toFixed(1), p.jetFuel > 60];
  // 空中冲刺
  T.press('jump'); T.sim(g, 6, T.safe(g)); T.release('jump'); T.sim(g, 2, T.safe(g));
  T.press('down'); T.press('jump'); T.sim(g, 2, T.safe(g)); T.release('jump');
  r.airDash = [p.state, +p.vx.toFixed(1), p.airDashLeft];
  T.release('down'); T.sim(g, 60, T.safe(g));
  r.landed2 = [p.state, p.onGround];
  return r;
`);

test('super-armor', `
  g.charId = 'super'; g.lives = 3; g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.clearInput(); T.sim(g, 4);
  const p = g.player; g.pickups = []; const r = { char: p.charId, armor: p.char.armor, charge1: p.char.charge1 };
  p.invuln = 0; const hp0 = p.hp; const hit = g.damagePlayer(4, p.x + 40);
  r.dmgTaken = hp0 - p.hp; r.hurtT = p.hurtT; r.vx = p.vx; r.vy = p.vy;
  r.hpAfter = p.hp;
  // 空中砸地
  p.invuln = 0; p.hp = 28; p.x = 34; p.y = 186; p.vx = 0; p.vy = 0; p.onGround = true; p.state = 'normal';
  const e = RM.makeEnemy(g, 'walker', 3, 12); e.active = true; g.enemies = [e];
  T.sim(g, 4, T.safe(g)); // 等受击顿帧结束
  T.press('jump'); T.sim(g, 6, T.safe(g)); T.release('jump'); T.sim(g, 1, T.safe(g));
  T.press('down'); T.press('jump'); T.sim(g, 1, T.safe(g)); T.release('jump');
  r.slamState = [p.state, p.slamLeft];
  T.release('down');
  let guard = 0; while (p.state === 'slam' && guard++ < 40) T.sim(g, 1, T.safe(g));
  r.afterSlam = [p.state, p.onGround, guard];
  r.enemyDead = e.dead;
  T.sim(g, 3, T.safe(g)); r.slamLeft = p.slamLeft;
  // 快速蓄力（26 tick 到 1 级）
  T.sim(g, 60, T.safe(g)); g.shots = [];
  T.press('shoot'); T.sim(g, 28, T.safe(g)); r.chargeLevel28 = p.chargeLevel; T.release('shoot'); T.sim(g, 1, T.safe(g));
  r.chargeShot = g.shots.map(s => s.kind);
  return r;
`);

test('chars-flow', `
  const r = {};
  g.progress = { defeated: [], weapons: [], wily: false }; g.saved = null; g.hasSave = false;
  g.charId = 'rock'; g.player.applyCharacter('rock'); g.state = 'title'; g.titleCursor = 0; T.clearInput();
  g.refreshTitleItems(); r.items = g.titleItems.map(i => i.id);
  g.titleCursor = g.titleItems.findIndex(i => i.id === 'char');
  T.press('start'); T.sim(g, 1); T.release('start'); r.opened = g.state;
  T.press('right'); T.sim(g, 1); T.release('right'); T.press('right'); T.sim(g, 1); T.release('right');
  r.cursor = g.charCursor;
  T.press('start'); T.sim(g, 1); T.release('start');
  r.picked = [g.state, g.charId, g.player.charId, g.player.char.primaryName];
  // 选关界面按 C 循环角色并给出提示
  g.gotoSelect(); const b0 = g.charId; T.press('char'); T.sim(g, 1); T.release('char');
  r.cycled = [b0, g.charId, g.charToast > 0, g.player.charId];
  // 以新角色开始关卡
  g.startStage(RM.Stages.STAGES[0]); g.introT = 0; T.sim(g, 2);
  r.stage = [g.state, g.player.charId, g.player.char.primaryName];
  // 选择后返回标题 / 打开角色页再返回
  g.state = 'title'; g.titleCursor = 0; g.refreshTitleItems();
  g.openChars('title'); const cur = g.charCursor; T.press('pause'); T.sim(g, 1); T.release('pause'); r.back = g.state;
  // 存档保存角色
  r.savedChar = (function(){ g.hasSave = true; g.progress = { defeated: [], weapons: [], wily: false }; g.saveGame(); const raw = localStorage.getItem(RM.SAVE_KEY); return JSON.parse(raw).char; })();
  return r;
`);

let pass = 0, fail = 0;
for (const t of tests) {
  await sleep(60);
  try {
    const res = await page.evaluate(t.code);
    console.log('=== ' + t.name + ' ===');
    console.log(JSON.stringify(res));
    pass++;
  } catch (err) {
    fail++;
    console.log('=== ' + t.name + ' === FAILED: ' + err.message.split('\n').slice(0, 6).join(' | '));
  }
}
const errors = page.logs.filter(l => l.type === 'exception' || l.type === 'console.error');
console.log('--- page errors:', errors.length);
for (const e of errors.slice(0, 10)) console.log(e.type, String(e.text).split('\n').slice(0, 4).join(' | '));
console.log(`tests run: ${pass + fail}, failures: ${fail}`);
await page.close();
process.exit(fail ? 1 : 0);
