import { launch, sleep } from './cdp.mjs';
const page = await launch({ width: 400, height: 860 });
if (!page.ready) { console.error('not ready'); await page.close(); process.exit(1); }
await sleep(250);
console.log(JSON.stringify(await page.evaluate(`(() => { const g=__RM_GAME; const c=document.getElementById('screen'); const t=document.getElementById('touch'); const r=c.getBoundingClientRect(); return { w: innerWidth, h: innerHeight, canvas: [Math.round(r.width), Math.round(r.height)], scale: RM.Gfx.scale, touchDisplay: getComputedStyle(t).display, touchH: t.offsetHeight, bar: getComputedStyle(document.getElementById('bar')).display }; })()`)));
await page.screenshot('tools/shots/mobile_title.png');
// 点触屏开始按钮 → 菜单
await page.evaluate(`(() => { RM.Input.press('start'); })()`); await sleep(120); await page.evaluate(`(() => { RM.Input.release('start'); })()`); await sleep(200);
await page.evaluate(`(() => { RM.Input.press('start'); })()`); await sleep(120); await page.evaluate(`(() => { RM.Input.release('start'); })()`); await sleep(300);
await page.screenshot('tools/shots/mobile_select.png');
console.log('state', await page.evaluate('__RM_GAME.state'));
await page.close(); process.exit(0);
