// tools/cdp.mjs — 极简 Chrome DevTools Protocol 客户端（Node 24 自带 WebSocket / fetch）
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
export const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

export function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

export async function launch(opts = {}) {
  const port = opts.port || (9400 + Math.floor(Math.random() * 400));
  const width = opts.width || 1280, height = opts.height || 900;
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'rm4-edge-'));
  const entry = opts.page ? pathToFileURL(path.join(ROOT, opts.page)).href : pathToFileURL(path.join(ROOT, 'index.html')).href;
  const url = entry + (opts.query ? '?' + opts.query : '');
  const args = [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--mute-audio',
    '--remote-debugging-port=' + port, '--user-data-dir=' + profile,
    '--window-size=' + width + ',' + height, '--no-first-run', '--no-default-browser-check',
    '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--allow-file-access-from-files', 'about:blank'
  ];
  const proc = spawn(EDGE, args, { stdio: 'ignore' });
  // 等待调试端口
  let target = null;
  for (let i = 0; i < 160; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const list = await res.json();
      target = list.find(t => t.type === 'page');
      if (target && target.webSocketDebuggerUrl) break;
    } catch (err) { /* retry */ }
    await sleep(150);
  }
  if (!target) { try { proc.kill(); } catch (e) {} throw new Error('cannot connect to Edge CDP on port ' + port); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const logs = [];
  ws.onmessage = (ev) => {
    let msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
    if (msg.id && pending.has(msg.id)) {
      const p = pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) p.reject(new Error(JSON.stringify(msg.error))); else p.resolve(msg.result);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      logs.push({ type: 'exception', text: (d.exception && d.exception.description) || d.text, url: d.url, line: d.lineNumber });
    } else if (msg.method === 'Runtime.consoleAPICalled') {
      logs.push({ type: 'console.' + msg.params.type, text: msg.params.args.map(a => a.value !== undefined ? String(a.value) : (a.description || a.type)).join(' ') });
    } else if (msg.method === 'Log.entryAdded') {
      logs.push({ type: 'log.' + msg.params.entry.level, text: msg.params.entry.text, url: msg.params.entry.url });
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const mid = ++id; pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const evaluate = async (expression, awaitPromise = false) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise });
    if (r.exceptionDetails) throw new Error('Eval error: ' + ((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text));
    return r.result ? r.result.value : undefined;
  };
  const screenshot = async (file) => {
    const r = await send('Page.captureScreenshot', { format: 'png' });
    const out = path.isAbsolute(file) ? file : path.join(ROOT, file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
    return out;
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Page.navigate', { url });
  // 等待游戏就绪
  let ready = false;
  for (let i = 0; i < 100; i++) {
    await sleep(80);
    try { ready = await evaluate('!!(window.__RM_GAME && window.RM && RM.UI)'); } catch (e) { ready = false; }
    if (ready) break;
  }
  const close = async () => {
    // 先让浏览器自己退出（在关闭 WebSocket 之前），否则连接断开后命令发不出去
    try { await Promise.race([send('Browser.close'), sleep(700)]); } catch (e) {}
    try { ws.close(); } catch (e) {}
    await sleep(150);
    try { spawn('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore', detached: true }).unref(); } catch (e) {}
    await sleep(80);
    try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 0 }); } catch (e) {}
    try { proc.unref(); } catch (e) {}
  };
  return { send, evaluate, screenshot, close, logs, ready, url };
}
