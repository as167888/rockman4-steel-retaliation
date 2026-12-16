// tools/realtime.mjs — 真实键盘事件驱动的实时冒烟测试
import { launch, sleep } from './cdp.mjs';
const page = await launch({ width: 1280, height: 900 });
if (!page.ready) { console.error('not ready', page.logs); await page.close(); process.exit(1); }
const KEYS = { Enter: ['Enter', 13], Space: [' ', 32], Escape: ['Escape', 27], ArrowRight: ['ArrowRight', 39], ArrowLeft: ['ArrowLeft', 37], ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40], KeyV: ['v', 86], KeyC: ['c', 67], KeyX: ['x', 88], KeyZ: ['z', 90], KeyQ: ['q', 81], KeyE: ['e', 69] };
async function key(code, down) { const [k, vk] = KEYS[code]; await page.send('Input.dispatchKeyEvent', { type: down ? 'rawKeyDown' : 'keyUp', code, key: k, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); }
async function tap(code, ms = 40) { await key(code, true); await sleep(ms); await key(code, false); }
const st = () => page.evaluate('__RM_GAME.state');
const log = (...a) => console.error(...a);

log('title:', await st());
await tap('Enter'); await sleep(200);            // NEW GAME
log('select:', await st());
await tap('Enter'); await sleep(200);            // TOAD stage
log('intro:', await st(), await page.evaluate('__RM_GAME.introT'));
await sleep(250); await tap('Enter'); await sleep(200);   // skip intro
if (await st() === 'paused') { await tap('Enter'); await sleep(150); }
log('playing:', await st());
// 清掉起始区小兵，避免测试过程中被撞飞影响跳跃/射击测量
await page.evaluate('__RM_GAME.enemies = []; __RM_GAME.pickups = []; __RM_GAME.shots = []; const g = __RM_GAME; g.player.x = 34; g.player.y = 186; g.player.vx = 0; g.player.vy = 0; g.cam.x = 0;');
await sleep(150);
const x0 = await page.evaluate('__RM_GAME.player.x');
await key('ArrowRight', true); await sleep(700); await key('ArrowRight', false); await sleep(80);
log('walk dx:', +(await page.evaluate('__RM_GAME.player.x') - x0).toFixed(1));
const y0 = await page.evaluate('__RM_GAME.player.y');
await key('KeyV', true); await sleep(170); const yMid = await page.evaluate('__RM_GAME.player.y');
await key('KeyV', false); await sleep(650); const y1 = await page.evaluate('__RM_GAME.player.y');
log('jump y:', y0.toFixed(1), '->', yMid.toFixed(1), '->', y1.toFixed(1));
await key('ArrowDown', true); await sleep(30); await tap('KeyV', 40);
log('slide:', await page.evaluate('__RM_GAME.player.state'), await page.evaluate('__RM_GAME.player.h'));
await key('ArrowDown', false); await sleep(450);
log('after slide:', await page.evaluate('__RM_GAME.player.state'), await page.evaluate('__RM_GAME.player.h'));
// 空格冲刺（不按方向键下）
await tap('Space', 40);
log('space dash:', await page.evaluate('[__RM_GAME.player.state, __RM_GAME.player.h]'));
await sleep(700);
await page.evaluate('__RM_GAME.enemies = []; __RM_GAME.shots = []');
await tap('KeyC', 40); await sleep(80);
log('tap C shots:', await page.evaluate('__RM_GAME.shots.map(s=>s.kind)'));
await key('KeyC', true); await sleep(600); const c1 = await page.evaluate('__RM_GAME.player.chargeLevel'); await sleep(700);
const c2 = await page.evaluate('[__RM_GAME.player.chargeLevel, __RM_GAME.shots.map(s=>s.kind)]');
await key('KeyC', false); await sleep(100);
log('charge:', c1, '->', JSON.stringify(c2), 'released:', await page.evaluate('__RM_GAME.shots.map(s=>s.kind)'));
// 武器切换
await page.evaluate('__RM_GAME.progress.weapons = RM.WEAPON_ORDER.slice(1); __RM_GAME.player.refillWeapons()');
await tap('KeyQ'); await sleep(80);
log('weapon after Q:', await page.evaluate('__RM_GAME.player.weapon'));
await tap('KeyE'); await sleep(80);
log('weapon after E:', await page.evaluate('__RM_GAME.player.weapon'));
// 跳跃 → 空格空中冲刺 → V 大跳
await page.evaluate('(() => { const g = __RM_GAME, p = g.player; p.x = 60; p.y = 186; p.vx = 0; p.vy = 0; p.onGround = true; p.state = "normal"; p.djBuffer = 0; g.cam.x = 0; })()');
await sleep(120);
await key('KeyV', true); await sleep(140); await key('KeyV', false); await sleep(20);
await key('Space', true); await sleep(40); await key('Space', false); await sleep(70);
const ad = await page.evaluate('[__RM_GAME.player.state, +__RM_GAME.player.vx.toFixed(1)]');
await key('KeyV', true); await sleep(60);
const bj = await page.evaluate('[__RM_GAME.player.state, +__RM_GAME.player.vy.toFixed(2), __RM_GAME.player.jumpBoostT > 0]');
await key('KeyV', false);
log('air dash:', JSON.stringify(ad), 'big jump:', JSON.stringify(bj));
await sleep(750);
// 暂停 & 恢复
await tap('Enter'); await sleep(150); log('pause:', await st());
await key('KeyV', true); await sleep(120); await key('KeyV', false); await sleep(150); log('resume:', await st());
await page.screenshot('tools/shots/realtime.png');
log('audio:', await page.evaluate('RM.Audio.ctx ? RM.Audio.ctx.state + " / " + RM.Audio.currentMusic() : "no ctx"'));
const errs = page.logs.filter(l => l.type === 'exception' || l.type === 'console.error');
log('errors:', errs.length);
for (const e of errs.slice(0, 5)) log(e.type, String(e.text).split('\n').slice(0, 3).join(' | '));
await page.close(); process.exit(0);
