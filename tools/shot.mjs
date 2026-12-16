// tools/shot.mjs — 打开游戏、执行可选脚本、截图
// 用法: node tools/shot.mjs <out.png> [evalJs] [waitMs]
import { launch, sleep } from './cdp.mjs';

const out = process.argv[2] || 'tools/shots/shot.png';
const expr = process.argv[3] || '';
const waitMs = parseInt(process.argv[4] || '350', 10);

const page = await launch({ width: 1280, height: 900 });
if (!page.ready) { console.log('NOT READY'); console.log(JSON.stringify(page.logs, null, 1)); await page.close(); process.exit(1); }
if (expr) {
  try { const r = await page.evaluate(expr); if (r !== undefined) console.log('eval =>', typeof r === 'string' ? r : JSON.stringify(r)); }
  catch (e) { console.log('eval failed:', e.message); }
}
await sleep(waitMs);
await page.screenshot(out);
if (page.logs.length) console.log('LOGS:', JSON.stringify(page.logs, null, 1));
console.log('saved', out);
await page.close();
