/* art_bosses2.js — 高清首领绘制（下）：尘埃人 / 潜水人 / 骷髅人 / 钻头人 / 威利机器 */
(function () {
  'use strict';
  const RM = window.RM, D = RM.Draw;
  const B = RM.BossDraw = RM.BossDraw || {};

  function flashOver(ctx, b, cam, cx) {
    if (b.flash > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.glow(ctx, cx, b.y + b.h / 2, b.w * 0.95, '#ffffff', 0.55); ctx.restore();
    }
  }
  function shadow(ctx, cx, y, rx, ry) { D.fillEll(ctx, cx, y, rx, ry, 'rgba(0,0,0,0.34)'); }
  function eye(ctx, x, y, rx, ry, iris, lx, ly, glowCol) {
    D.glow(ctx, x, y, rx * 2.6, glowCol || '#ffb347', 0.45);
    D.fillEll(ctx, x, y, rx, ry, '#ffffff');
    D.fillEll(ctx, x + lx, y + ly, rx * 0.6, ry * 0.64, iris);
    D.fillEll(ctx, x + lx - rx * 0.2, y + ly - ry * 0.26, rx * 0.24, ry * 0.26, '#ffffff');
  }

  // ==================== 尘埃人 DUST MAN ====================
  B.dust = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir, t = b.t;
    shadow(ctx, cx, bot - 0.2, 14.5, 2.8);
    // 脚下扬尘
    for (let i = 0; i < 3; i++) {
      const u = ((t * 0.9 + i * 14) % 40) / 40;
      D.fillEll(ctx, cx - 10 + i * 9 + Math.sin(t * 0.2 + i) * 2, bot - 1.2 - u * 4, 3.6 * (1 - u * 0.5), 2.2 * (1 - u * 0.5), 'rgba(214,196,164,' + (0.32 * (1 - u)) + ')');
    }
    // 履带脚
    for (let s = -1; s <= 1; s += 2) {
      const fx = cx + s * 9.4;
      D.rr(ctx, fx - 5.4, bot - 5.6, 10.8, 5.4, 2.4); ctx.fillStyle = D.lin(ctx, 0, bot - 6, 0, bot, [[0, '#6a5a44'], [1, '#2a2016']]); ctx.fill(); ctx.strokeStyle = '#120c06'; ctx.lineWidth = 1.1; ctx.stroke();
      for (let k = -1; k <= 1; k++) D.fillRR(ctx, fx + k * 2.8 - 0.7, bot - 4.6, 1.4, 3.4, 0.5, '#c9b28c');
      D.fillRR(ctx, fx - 4.2, bot - 5.0, 8.4, 1.0, 0.5, '#f0a24a');
    }
    // 肩部球形排尘口
    for (let s = -1; s <= 1; s += 2) {
      const sx = cx + s * 13.6, sy = top + 12.4;
      D.ell(ctx, sx, sy, 5.0, 5.0); ctx.fillStyle = D.lin(ctx, sx - 4, sy - 4, sx + 4, sy + 4, [[0, '#ffe2b8'], [0.5, '#b08a5a'], [1, '#4f3d28']]); ctx.fill(); ctx.strokeStyle = '#1e1408'; ctx.lineWidth = 1.1; ctx.stroke();
      D.ell(ctx, sx, sy, 2.6, 2.6); ctx.fillStyle = '#3a2a18'; ctx.fill();
      D.glow(ctx, sx, sy, 4.6, '#ffb347', 0.55);
      D.fillEll(ctx, sx, sy, 1.2, 1.2, '#ffcf6b');
    }
    // 躯干
    const tg = ctx.createLinearGradient(cx - 12, top + 8, cx + 10, bot - 4);
    tg.addColorStop(0, '#f6e0b8'); tg.addColorStop(0.4, '#b08a5a'); tg.addColorStop(1, '#4f3d28');
    D.rr(ctx, cx - 11.4, top + 8.2, 22.8, 13.8, 6.2); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#1e1408'; ctx.lineWidth = 1.3; ctx.stroke();
    // 顶甲高光与铆钉
    ctx.beginPath(); ctx.ellipse(cx - 3, top + 10.6, 6.6, 1.7, -0.1, 0, 6.3); ctx.fillStyle = 'rgba(255,248,230,0.5)'; ctx.fill();
    for (const p of [[-8.6, 10.6], [8.6, 10.6], [-9.0, 19.6], [9.0, 19.6]]) D.fillEll(ctx, cx + p[0], top + p[1], 0.9, 0.9, '#2a1c0e');
    // 胸口旋转风扇
    const fx2 = cx - 1.2, fy2 = top + 16.6;
    D.fillEll(ctx, fx2, fy2, 6.0, 6.0, '#2a1c0e'); D.fillEll(ctx, fx2, fy2, 5.2, 5.2, '#4a3420');
    D.fillEll(ctx, fx2, fy2, 4.4, 4.4, '#1c1208');
    ctx.save(); ctx.translate(fx2, fy2); ctx.rotate(t * 0.4);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2.4, -1.2, 4.0, -0.3); ctx.quadraticCurveTo(2.2, 1.4, 0, 0.6); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#ffb347' : '#ff8a3c'; ctx.fill();
    }
    ctx.restore();
    D.glow(ctx, fx2, fy2, 7, '#ffb347', 0.4); D.fillEll(ctx, fx2, fy2, 1.4, 1.4, '#fff3c4');
    // 头部圆顶
    const hg = ctx.createLinearGradient(cx - 8, top + 1, cx + 8, top + 10);
    hg.addColorStop(0, '#ffe9c4'); hg.addColorStop(0.5, '#b8946a'); hg.addColorStop(1, '#5a4630');
    D.rr(ctx, cx - 8.4, top + 2.2, 16.8, 8.6, 4.2); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#1e1408'; ctx.lineWidth = 1.2; ctx.stroke();
    // 护目镜
    D.fillRR(ctx, cx - 6.6, top + 4.8, 13.2, 3.8, 1.9, '#1a1410');
    const ex = d * 1.4;
    D.glow(ctx, cx - 2.6 + ex, top + 6.7, 4.6, '#ffcf4a', 0.6); D.glow(ctx, cx + 2.8 + ex, top + 6.7, 4.6, '#ffcf4a', 0.6);
    D.fillEll(ctx, cx - 2.6 + ex, top + 6.7, 1.5, 1.5, '#ffe14a'); D.fillEll(ctx, cx + 2.8 + ex, top + 6.7, 1.5, 1.5, '#ffe14a');
    D.fillEll(ctx, cx - 3.0 + ex, top + 6.2, 0.55, 0.55, '#ffffff'); D.fillEll(ctx, cx + 2.4 + ex, top + 6.2, 0.55, 0.55, '#ffffff');
    // 头顶警示灯
    D.glow(ctx, cx, top + 1.4, 4.4, '#ff5a3c', 0.6);
    D.fillEll(ctx, cx, top + 1.4, 1.7, 1.7, Math.floor(t / 12) % 2 ? '#ff7a4a' : '#ffd23e');
    // 投掷/炮管手臂
    const out = b.mode === 'throw';
    const ax = cx + d * 14.2, ay = out ? top + 5.2 : top + 15.8;
    D.fillEll(ctx, ax, ay, 4.8, 4.8, '#4a3620'); D.strokeStyle = '#1e1408'; ctx.lineWidth = 1.1; ctx.stroke();
    D.fillEll(ctx, ax, ay, 3.6, 3.6, D.lin(ctx, ax - 3, ay - 3, ax + 3, ay + 3, [[0, '#fff0d0'], [0.6, '#b08a5a'], [1, '#5a4630']]));
    D.fillEll(ctx, ax + d * 1.2, ay, 2.2, 2.2, '#1a1208');
    if (out && b.modeT <= 28) { D.glow(ctx, ax + d * 2.4, ay, 6, '#ffb347', 0.8); D.fillEll(ctx, ax + d * 1.6, ay, 1.4, 1.4, '#fff3c4'); }
    flashOver(ctx, b, cam, cx);
  };

  // ==================== 潜水人 DIVE MAN ====================
  B.dive = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir, t = b.t;
    const diving = b.mode === 'dive' || b.mode === 'diveWind';
    if (diving) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.glow(ctx, cx, top + 14, 26, '#59d8ff', 0.35);
      if (b.mode === 'dive') for (let i = 1; i <= 3; i++) D.fillRR(ctx, cx - d * (14 + i * 4) - 1.4, top + 10 + i * 3.6, 9, 2.6, 1.3, 'rgba(150,230,255,' + (0.32 - i * 0.07) + ')');
      ctx.restore();
    }
    // 背部尾鳍
    const fx = cx - d * 11.4, fy = top + 15;
    ctx.beginPath(); ctx.moveTo(fx, fy - 2); ctx.quadraticCurveTo(fx - d * 8, fy - 6.4, fx - d * 7.2, fy + 1.4); ctx.quadraticCurveTo(fx - d * 5, fy + 3.4, fx, fy + 4.2); ctx.closePath();
    ctx.fillStyle = D.lin(ctx, fx - 8, fy - 4, fx, fy + 4, [[0, '#5fc4f4'], [1, '#0f3f72']]); ctx.fill(); ctx.strokeStyle = '#07213e'; ctx.lineWidth = 1.05; ctx.stroke();
    // 螺旋桨
    ctx.save(); ctx.translate(fx - d * 2.4, fy + 0.4); ctx.scale(1, 0.5); ctx.rotate(t * 0.6);
    ctx.strokeStyle = 'rgba(190,235,255,0.75)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.stroke(); ctx.restore();
    // 身体（潜水服）
    const bg = ctx.createRadialGradient(cx - 3.4, top + 12.4, 1.4, cx, top + 16.4, 13);
    bg.addColorStop(0, '#bfeaff'); bg.addColorStop(0.45, '#3d9bd8'); bg.addColorStop(1, '#0c3a6a');
    D.ell(ctx, cx, top + 16.2, 11.6, 10.8); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#06203c'; ctx.lineWidth = 1.35; ctx.stroke();
    // 白色肚皮装甲
    const wg = ctx.createLinearGradient(0, top + 17, 0, bot - 2);
    wg.addColorStop(0, '#ffffff'); wg.addColorStop(1, '#a9c8e8');
    D.ell(ctx, cx, top + 19.6, 7.6, 6.2); ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = 'rgba(20,60,100,0.5)'; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,90,140,0.45)'; ctx.lineWidth = 0.7;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(cx - 5.4, top + 17.2 + k * 2.2); ctx.quadraticCurveTo(cx, top + 18.4 + k * 2.2, cx + 5.4, top + 17.2 + k * 2.2); ctx.stroke(); }
    D.fillEll(ctx, cx - 2.2, top + 18.2, 1.6, 0.8, 'rgba(255,255,255,0.7)');
    // 肩部鱼雷发射管
    for (let s = -1; s <= 1; s += 2) {
      const sx = cx + s * 11.2, sy = top + 13.4;
      ctx.save(); ctx.translate(sx, sy);
      D.rr(ctx, -2.6, -2.6, 8.2, 5.2, 2.4); ctx.fillStyle = D.lin(ctx, 0, -3, 0, 3, [[0, '#bfeaff'], [0.5, '#2f8fd0'], [1, '#0c3a6a']]); ctx.fill(); ctx.strokeStyle = '#06203c'; ctx.lineWidth = 1.0; ctx.stroke();
      D.glow(ctx, 5.6, 0, 3.6, '#ff6b6b', 0.65); D.fillEll(ctx, 5.4, 0, 1.6, 1.9, '#ff6b6b');
      ctx.restore();
    }
    // 脚蹼
    for (let s = -1; s <= 1; s += 2) {
      const ffx = cx + s * 5.6, ffy = bot - 2.8;
      ctx.beginPath(); ctx.moveTo(ffx - 2.6, ffy - 2); ctx.quadraticCurveTo(ffx - 5.4, ffy + 1.6, ffx - 2.2, ffy + 3.0); ctx.quadraticCurveTo(ffx + 2.4, ffy + 3.4, ffx + 4.2, ffy); ctx.quadraticCurveTo(ffx + 2.4, ffy - 2.2, ffx - 2.6, ffy - 2); ctx.closePath();
      ctx.fillStyle = D.lin(ctx, 0, ffy - 2, 0, ffy + 3, [[0, '#5fc4f4'], [1, '#0c3a6a']]); ctx.fill(); ctx.strokeStyle = '#06203c'; ctx.lineWidth = 1.0; ctx.stroke();
    }
    // 头盔玻璃罩
    const hx = cx + d * 1.0, hy = top + 7.4;
    // 头盔外框
    D.ell(ctx, hx, hy, 8.8, 7.8); ctx.fillStyle = D.lin(ctx, hx - 7, hy - 7, hx + 6, hy + 7, [[0, '#d9f4ff'], [0.5, '#3387c4'], [1, '#0a3058']]); ctx.fill(); ctx.strokeStyle = '#06203c'; ctx.lineWidth = 1.3; ctx.stroke();
    // 玻璃面罩
    const gg = ctx.createRadialGradient(hx - 2.2, hy - 2.4, 0.8, hx, hy, 7.2);
    gg.addColorStop(0, 'rgba(235,252,255,0.98)'); gg.addColorStop(0.45, 'rgba(120,220,255,0.85)'); gg.addColorStop(1, 'rgba(20,90,160,0.9)');
    D.ell(ctx, hx, hy, 6.8, 5.8); ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = 'rgba(6,32,60,0.8)'; ctx.lineWidth = 0.9; ctx.stroke();
    // 眼睛（发光青白）
    const eox = d * 1.5;
    for (let s = -1; s <= 1; s += 2) {
      const exx = hx + s * 2.5 + eox * 0.4, eyy = hy + (diving ? 0.8 : 0.2);
      D.glow(ctx, exx, eyy, 4.2, '#bff6ff', 0.85);
      D.fillEll(ctx, exx, eyy, 1.7, diving ? 1.2 : 2.0, '#ffffff');
      D.fillEll(ctx, exx + d * 0.4, eyy + 0.1, 0.85, diving ? 0.8 : 1.15, '#0e4a7a');
    }
    if (diving) { ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 1.0; ctx.beginPath(); ctx.moveTo(hx - 4.6, hy - 1.4); ctx.lineTo(hx - 1.2, hy + 0.2); ctx.moveTo(hx + 4.6, hy - 1.4); ctx.lineTo(hx + 1.2, hy + 0.2); ctx.stroke(); }
    // 玻璃高光
    ctx.beginPath(); ctx.ellipse(hx - 2.8, hy - 2.8, 2.6, 1.1, -0.5, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    D.fillEll(ctx, hx + 3.2, hy + 2.6, 0.8, 0.6, 'rgba(255,255,255,0.5)');
    // 头顶装饰翼
    ctx.beginPath(); ctx.moveTo(hx - 2.2, hy - 7.4); ctx.quadraticCurveTo(hx + 0.4, hy - 11.4, hx + 4.2, hy - 8.0); ctx.quadraticCurveTo(hx + 1.8, hy - 8.2, hx - 2.2, hy - 7.4); ctx.closePath();
    ctx.fillStyle = '#5fc4f4'; ctx.fill(); ctx.strokeStyle = '#06203c'; ctx.lineWidth = 0.9; ctx.stroke();
    // 气泡
    if (t % 16 < 6 && b.mode !== 'dive') {
      const bx = hx + d * 13, by = hy - 3 - (t % 16) * 0.6;
      ctx.strokeStyle = 'rgba(200,245,255,0.8)'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(bx, by, 1.8, 0, 6.3); ctx.stroke();
      D.fillEll(ctx, bx - 0.6, by - 0.6, 0.5, 0.5, '#ffffff');
    }
    flashOver(ctx, b, cam, cx);
  };

  // ==================== 骷髅人 SKULL MAN ====================
  B.skull = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir, t = b.t;
    shadow(ctx, cx, bot - 0.3, 10.4, 2.3);
    if (b.mode === 'dash') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 1; i <= 4; i++) D.fillRR(ctx, cx - d * (11 + i * 5) - 2, top + 10 + i * 2.6, 8, 2.4, 1.2, 'rgba(185,155,255,' + (0.34 - i * 0.06) + ')');
      ctx.restore();
    }
    if (b.mode === 'tele') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx, top + 15, 22, '#c9b0ff', 0.3 + 0.2 * Math.sin(t * 0.5)); ctx.restore(); }
    // 腿
    for (let s = -1; s <= 1; s += 2) {
      const lx = cx + s * 4.2;
      D.rr(ctx, lx - 2.8, top + 21.6, 5.6, 6.6, 2.4); ctx.fillStyle = D.lin(ctx, lx - 3, top + 21, lx + 3, bot, [[0, '#8a72c8'], [1, '#3a2a68']]); ctx.fill(); ctx.strokeStyle = '#140c2c'; ctx.lineWidth = 1.0; ctx.stroke();
      // 骨质护膝与靴
      D.fillEll(ctx, lx, top + 23.4, 2.6, 1.8, '#f4eeff');
      const bg = ctx.createLinearGradient(0, bot - 4.2, 0, bot);
      bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.6, '#d8c8f4'); bg.addColorStop(1, '#7a66a8');
      D.rr(ctx, lx - 4.0, bot - 4.0, 8.0, 3.8, 1.8); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#241640'; ctx.lineWidth = 0.95; ctx.stroke();
    }
    // 后臂（骨爪）
    ctx.save(); ctx.translate(cx - d * 10.4, top + 15.6); ctx.scale(d, 1); ctx.rotate(-0.45 + Math.sin(t * 0.08) * 0.06);
    D.rr(ctx, -2.2, -2.2, 4.6, 8.2, 2.2); ctx.fillStyle = '#5a4696'; ctx.fill(); ctx.strokeStyle = '#140c2c'; ctx.lineWidth = 1.0; ctx.stroke();
    D.fillEll(ctx, 0.2, 6.4, 2.9, 2.6, '#f4eeff'); ctx.strokeStyle = '#241640'; ctx.lineWidth = 0.85; ctx.stroke();
    ctx.restore();
    // 躯干（紫色铠甲 + 肋骨）
    const tg = ctx.createLinearGradient(cx - 8, top + 11, cx + 7, top + 21);
    tg.addColorStop(0, '#a48be0'); tg.addColorStop(0.45, '#6a4fb0'); tg.addColorStop(1, '#2c1c56');
    ctx.beginPath(); ctx.moveTo(cx - 7.8, top + 11.6); ctx.quadraticCurveTo(cx, top + 10.2, cx + 7.8, top + 11.6); ctx.lineTo(cx + 6.2, top + 21.2); ctx.quadraticCurveTo(cx, top + 22.2, cx - 6.2, top + 21.2); ctx.closePath();
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#140c2c'; ctx.lineWidth = 1.2; ctx.stroke();
    // 肋骨纹（骨白弧线）
    ctx.strokeStyle = 'rgba(244,238,255,0.9)'; ctx.lineWidth = 1.15; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const yy = top + 13.4 + k * 2.5;
      ctx.beginPath(); ctx.moveTo(cx - 4.6 + k * 0.4, yy); ctx.quadraticCurveTo(cx, yy + 1.6, cx + 4.6 - k * 0.4, yy); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(90,66,150,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(cx, top + 12.4); ctx.lineTo(cx, top + 20.2); ctx.stroke();
    // 腰带（骷髅扣）
    D.fillRR(ctx, cx - 6, top + 20.2, 12, 2.4, 1.1, '#1c1038');
    D.fillEll(ctx, cx, top + 21.4, 2.0, 1.8, '#f4eeff');
    D.fillEll(ctx, cx - 0.7, top + 21.2, 0.5, 0.6, '#1c1038'); D.fillEll(ctx, cx + 0.7, top + 21.2, 0.5, 0.6, '#1c1038');
    // 骨质肩甲
    for (let s = -1; s <= 1; s += 2) {
      const sx = cx + s * 9.4, sy = top + 13.6;
      D.ell(ctx, sx, sy, 4.0, 3.6); ctx.fillStyle = D.lin(ctx, sx - 3, sy - 3, sx + 3, sy + 3, [[0, '#ffffff'], [0.6, '#d8c8f4'], [1, '#7a66a8']]); ctx.fill(); ctx.strokeStyle = '#241640'; ctx.lineWidth = 1.05; ctx.stroke();
      D.fillEll(ctx, sx - 1.0, sy - 1.0, 1.2, 0.7, 'rgba(255,255,255,0.8)');
    }
    // 前臂（朝前，冲撞时伸出骨爪）
    ctx.save(); ctx.translate(cx + d * 10.2, top + 15.8); ctx.scale(d, 1); ctx.rotate(b.mode === 'dash' ? 1.25 : 0.35);
    D.rr(ctx, -2.2, -2.2, 4.8, 8.4, 2.3); ctx.fillStyle = '#6a4fb0'; ctx.fill(); ctx.strokeStyle = '#140c2c'; ctx.lineWidth = 1.0; ctx.stroke();
    D.fillEll(ctx, 0.3, 6.6, 3.0, 2.7, '#f4eeff'); ctx.strokeStyle = '#241640'; ctx.lineWidth = 0.85; ctx.stroke();
    // 骨爪指
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * 1.6, 8.4); ctx.lineTo(k * 2.6, 11.4); ctx.lineTo(k * 1.2 + 0.7, 9.2); ctx.closePath(); ctx.fillStyle = '#f4eeff'; ctx.fill(); ctx.strokeStyle = '#241640'; ctx.lineWidth = 0.6; ctx.stroke(); }
    ctx.restore();
    // ===== 骷髅头盔 =====
    const hx = cx + d * 0.4, hy = top + 7.0;
    D.glow(ctx, hx, hy, 12, '#b79bff', 0.28);
    // 后部紫色头罩
    D.ell(ctx, hx - d * 1.2, hy - 0.4, 8.8, 7.8, '#3a2a68');
    // 颅骨
    const sg = ctx.createRadialGradient(hx - 2.4, hy - 2.6, 0.8, hx, hy, 9);
    sg.addColorStop(0, '#ffffff'); sg.addColorStop(0.55, '#f0eaff'); sg.addColorStop(1, '#b9a5dc');
    D.ell(ctx, hx, hy - 0.2, 7.9, 7.2); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#241640'; ctx.lineWidth = 1.2; ctx.stroke();
    // 下颌
    D.rr(ctx, hx - 5.0, hy + 4.0, 10.0, 4.6, 1.8); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#241640'; ctx.lineWidth = 1.1; ctx.stroke();
    // 眼窝
    const exo = d * 0.9;
    for (let s = -1; s <= 1; s += 2) {
      const exx = hx + s * 3.3 + exo, eyy = hy - 0.6;
      D.ell(ctx, exx, eyy, 2.9, 3.3); ctx.fillStyle = '#160a2e'; ctx.fill();
      D.glow(ctx, exx, eyy + 0.2, 4.6, '#ff4a6a', 0.8);
      D.fillEll(ctx, exx + d * 0.4, eyy + 0.4, 1.15, 1.35, '#ff5a78'); D.fillEll(ctx, exx + d * 0.4 - 0.35, eyy + 0.1, 0.42, 0.46, '#ffe0e6');
    }
    // 鼻腔
    ctx.beginPath(); ctx.moveTo(hx, hy + 2.2); ctx.lineTo(hx - 1.5, hy + 4.6); ctx.lineTo(hx + 1.5, hy + 4.6); ctx.closePath(); ctx.fillStyle = '#160a2e'; ctx.fill();
    // 牙齿缝
    ctx.strokeStyle = '#3a2a68'; ctx.lineWidth = 0.85; ctx.beginPath();
    for (let k = -1.5; k <= 1.5; k += 1) { ctx.moveTo(hx + k * 1.8, hy + 5.4); ctx.lineTo(hx + k * 1.8, hy + 8.2); }
    ctx.moveTo(hx - 4.2, hy + 6.5); ctx.lineTo(hx + 4.2, hy + 6.5); ctx.stroke();
    // 颅顶高光
    ctx.beginPath(); ctx.ellipse(hx - 2.6, hy - 3.6, 2.8, 1.2, -0.45, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    // 裂纹
    ctx.strokeStyle = 'rgba(70,50,120,0.55)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(hx + 3.4, hy - 7.2); ctx.lineTo(hx + 4.6, hy - 5.0); ctx.lineTo(hx + 3.8, hy - 3.8); ctx.stroke();
    flashOver(ctx, b, cam, cx);
  };

  // ==================== 钻头人 DRILL MAN ====================
  B.drill = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir, t = b.t;
    shadow(ctx, cx, bot - 0.2, 12.5, 2.5);
    const spinning = b.mode === 'charge' || b.mode === 'shoot' || b.mode === 'chargeWind';
    // 腿 / 履带靴
    for (let s = -1; s <= 1; s += 2) {
      const lx = cx + s * 5.2;
      D.rr(ctx, lx - 3.6, top + 22, 7.2, 7.0, 2.8); ctx.fillStyle = D.lin(ctx, lx - 3, top + 22, lx + 3, bot, [[0, '#7a5236'], [1, '#2e1a0e']]); ctx.fill(); ctx.strokeStyle = '#1a0c06'; ctx.lineWidth = 1.05; ctx.stroke();
      D.fillRR(ctx, lx - 4.6, bot - 4.0, 9.2, 4.0, 1.9, D.lin(ctx, 0, bot - 4, 0, bot, [[0, '#c9d2ea'], [0.5, '#7a85a8'], [1, '#343c58']])); ctx.strokeStyle = '#141a2c'; ctx.lineWidth = 1.0; D.rr(ctx, lx - 4.6, bot - 4.0, 9.2, 4.0, 1.9); ctx.stroke();
      D.fillRR(ctx, lx - 3.0, top + 22.4, 6.0, 1.5, 0.7, '#ffb066');
    }
    // 后臂（小钳）
    ctx.save(); ctx.translate(cx - d * 10.6, top + 15.6); ctx.scale(d, 1); ctx.rotate(-0.3);
    D.rr(ctx, -2.2, -2.2, 4.6, 7.6, 2.2); ctx.fillStyle = '#8a3e18'; ctx.fill(); ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1.0; ctx.stroke();
    D.fillEll(ctx, 0.2, 5.8, 2.6, 2.4, D.lin(ctx, -2, 4, 2, 8, [[0, '#d9e1f8'], [1, '#5a6288']])); ctx.strokeStyle = '#1a1e32'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.restore();
    // 躯干（橙色工程装甲）
    const tg = ctx.createLinearGradient(cx - 9, top + 11, cx + 8, bot - 6);
    tg.addColorStop(0, '#ffd4a0'); tg.addColorStop(0.42, '#ee8640'); tg.addColorStop(1, '#8a3c14');
    D.rr(ctx, cx - 8.8, top + 11.4, 17.6, 12.6, 5.2); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1.25; ctx.stroke();
    // 胸甲板与警示条
    D.fillRR(ctx, cx - 6.0, top + 13.4, 8.6, 2.0, 1.0, 'rgba(255,244,220,0.62)');
    ctx.save(); ctx.beginPath(); D.rr(ctx, cx - 5.6, top + 17.4, 11.2, 3.2, 1.4); ctx.clip();
    ctx.fillStyle = '#ffd23e'; ctx.fillRect(cx - 5.6, top + 17.4, 11.2, 3.2);
    ctx.fillStyle = '#3a1c08';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - 6.4 + i * 3.6, top + 20.6); ctx.lineTo(cx - 4.4 + i * 3.6, top + 17.4); ctx.lineTo(cx - 2.6 + i * 3.6, top + 17.4); ctx.lineTo(cx - 4.6 + i * 3.6, top + 20.6); ctx.fill(); }
    ctx.restore();
    D.fillEll(ctx, cx - 6.2, top + 12.6, 0.9, 0.9, '#ffd9a8'); D.fillEll(ctx, cx + 6.2, top + 12.6, 0.9, 0.9, '#ffd9a8');
    // 肩甲（大圆盘）
    for (let s = -1; s <= 1; s += 2) {
      const sx = cx + s * 9.8, sy = top + 13.4;
      D.ell(ctx, sx, sy, 4.4, 4.2); ctx.fillStyle = D.lin(ctx, sx - 3, sy - 3, sx + 3, sy + 3, [[0, '#ffe0b0'], [0.5, '#e07a3c'], [1, '#7a3210']]); ctx.fill(); ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1.1; ctx.stroke();
      D.fillEll(ctx, sx - 1.0, sy - 1.2, 1.4, 0.8, 'rgba(255,255,255,0.55)');
    }
    // 头部（橙色头盔）
    const hy = top + 7.6;
    D.ell(ctx, cx, hy, 8.2, 7.4); ctx.fillStyle = D.lin(ctx, cx - 7, hy - 7, cx + 6, hy + 7, [[0, '#ffe2b8'], [0.45, '#ee8640'], [1, '#7a3210']]); ctx.fill(); ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1.25; ctx.stroke();
    // 头灯与顶脊
    D.glow(ctx, cx, top + 0.8, 4.6, '#ffe36a', 0.7);
    D.fillRR(ctx, cx - 1.4, top - 0.2, 2.8, 3.6, 1.3, '#ffe36a'); ctx.strokeStyle = '#5a3606'; ctx.lineWidth = 0.7; D.rr(ctx, cx - 1.4, top - 0.2, 2.8, 3.6, 1.3); ctx.stroke();
    // 护目镜
    D.fillRR(ctx, cx - 6.4, hy - 2.0, 12.8, 4.2, 2.1, '#1a120c');
    const ex = d * 1.6;
    D.glow(ctx, cx + ex - 2.2, hy + 0.2, 3.8, '#ffcf4a', 0.55); D.glow(ctx, cx + ex + 2.4, hy + 0.2, 3.8, '#ffcf4a', 0.55);
    D.fillEll(ctx, cx + ex - 2.2, hy + 0.2, 1.45, 1.55, '#ffe14a'); D.fillEll(ctx, cx + ex + 2.4, hy + 0.2, 1.45, 1.55, '#ffe14a');
    D.fillEll(ctx, cx + ex - 2.6, hy - 0.3, 0.5, 0.5, '#ffffff'); D.fillEll(ctx, cx + ex + 2.0, hy - 0.3, 0.5, 0.5, '#ffffff');
    // 面颊呼吸格栅
    for (let k = -1; k <= 1; k++) D.fillRR(ctx, cx - 2.4 + k * 2.0, hy + 3.2, 1.2, 2.4, 0.5, '#5a2a10');
    // ===== 巨型钻头臂 =====
    ctx.save(); ctx.translate(cx + d * 9.6, top + 16.2); ctx.scale(d, 1);
    // 肩关节
    D.fillEll(ctx, 0, 0, 4.9, 4.6, D.lin(ctx, -4, -4, 4, 4, [[0, '#ffd9a8'], [0.5, '#c25a22'], [1, '#5a2208']])); ctx.strokeStyle = '#2a1206'; ctx.lineWidth = 1.15; ctx.stroke();
    D.fillRR(ctx, -4.6, -1.0, 5.0, 2.0, 1.0, '#ffd23e');
    // 钻头底座
    const dg = ctx.createLinearGradient(0, -6, 0, 6); dg.addColorStop(0, '#ffffff'); dg.addColorStop(0.45, '#b9c4e0'); dg.addColorStop(1, '#3b4466');
    D.rr(ctx, 2.4, -5.6, 4.4, 11.2, 1.8); ctx.fillStyle = dg; ctx.fill(); ctx.strokeStyle = '#141a2e'; ctx.lineWidth = 1.05; ctx.stroke();
    // 圆锥钻头
    const L = 15.4, base = 5.6, tipX = 2.4 + 4.4 + L;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(6.6, -base); ctx.lineTo(tipX - 3.6, -1.5); ctx.quadraticCurveTo(tipX, 0, tipX - 3.6, 1.5); ctx.lineTo(6.6, base); ctx.closePath();
    ctx.fillStyle = D.lin(ctx, 6.6, -base, tipX, base, [[0, '#ffffff'], [0.4, '#d5ddf4'], [0.8, '#8a95b8'], [1, '#4a5374']]); ctx.fill();
    ctx.strokeStyle = '#141a2e'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.clip();
    // 螺旋条纹（滚动）
    const scroll = spinning ? (t * 1.6) % 5 : 0;
    ctx.strokeStyle = 'rgba(60,70,110,0.8)'; ctx.lineWidth = 1.25;
    for (let k = -2; k < 8; k++) {
      const x0 = 6.4 + k * 2.4 + scroll;
      ctx.beginPath(); ctx.moveTo(x0, -base - 1); ctx.lineTo(x0 + 4.2, 0); ctx.lineTo(x0, base + 1); ctx.lineTo(x0 - 4.2, 0); ctx.closePath(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(6.6, -base, L, 2.0);
    ctx.restore();
    // 钻头高光
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(7.6, -3.8); ctx.lineTo(tipX - 6.4, -0.8); ctx.stroke();
    if (spinning) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.glow(ctx, tipX - 2, 0, 5.6, '#ffe36a', 0.7);
      ctx.strokeStyle = 'rgba(255,240,180,0.6)'; ctx.lineWidth = 0.9;
      for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(tipX - 5 - k * 5, 0, 1.6, 7.2 - k * 0.8, 0, 0, 6.3); ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
    flashOver(ctx, b, cam, cx);
  };

  // 钻头人潜入地下时的地面警示（Boss.draw 在 untargetable 时调用）
  B.drillMarker = function (ctx, b, cam) {
    if (b.mode !== 'burrow') return;
    const wx = b.x - cam.x + b.w / 2;
    D.fillEll(ctx, wx, 236, 15, 4, 'rgba(40,24,12,0.55)');
    // 土堆飞溅
    for (let i = 0; i < 5; i++) {
      const u = ((b.t * 1.6 + i * 9) % 26) / 26;
      D.fillEll(ctx, wx - 10 + i * 5, 236 - u * 13, 2.2 * (1 - u * 0.5), 2.2 * (1 - u * 0.5), 'rgba(190,130,80,' + (0.7 * (1 - u)) + ')');
    }
    D.glow(ctx, wx, 232, 20, '#ffb347', 0.35 + 0.2 * Math.sin(b.t * 0.6));
  };

  // ==================== 威利机器 WILY MACHINE ====================
  B.wily = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, t = b.t, p2 = b.phase === 2;
    const fl = b.flash > 0;
    // 底部推进光束
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    D.glow(ctx, cx, bot + 2, 34, p2 ? '#ff9a5a' : '#7fc8ff', 0.16);
    for (let i = -1; i <= 1; i++) D.fillRR(ctx, cx + i * 11 - 2.2, bot - 2, 4.4, 15 + Math.sin(t * 0.9 + i) * 3, 2.2, 'rgba(120,200,255,0.22)');
    ctx.restore();
    // 推进器喷口
    for (let i = -1; i <= 1; i++) {
      const ex = cx + i * 12.4, ey = bot - 4.2;
      D.rr(ctx, ex - 3.6, ey - 2.6, 7.2, 5.2, 1.6); ctx.fillStyle = D.lin(ctx, 0, ey - 3, 0, ey + 3, [[0, '#aeb8d8'], [1, '#2c3454']]); ctx.fill(); ctx.strokeStyle = '#0c1024'; ctx.lineWidth = 0.9; ctx.stroke();
      const f2 = Math.sin(t * 1.2 + i * 1.7) * 1.6;
      D.glow(ctx, ex, ey + 4.5, 8, '#ffb347', 0.85);
      ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.moveTo(ex - 2.6, ey + 2.2); ctx.quadraticCurveTo(ex, ey + 8.4 + f2, ex + 2.6, ey + 2.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.moveTo(ex - 1.2, ey + 2.2); ctx.quadraticCurveTo(ex, ey + 5.6 + f2 * 0.6, ex + 1.2, ey + 2.2); ctx.closePath(); ctx.fill();
    }
    // 两侧机翼 / 副炮舱
    for (let s = -1; s <= 1; s += 2) {
      const wx = cx + s * 22.4, wy = top + 20.4;
      ctx.save(); ctx.translate(wx, wy); ctx.scale(s, 1);
      const wg = ctx.createLinearGradient(0, -8, 8, 8); wg.addColorStop(0, p2 ? '#ff9a8a' : '#c9506a'); wg.addColorStop(0.5, '#7a1e36'); wg.addColorStop(1, '#2c0a16');
      ctx.beginPath(); ctx.moveTo(-8, -7); ctx.lineTo(5.4, -5); ctx.lineTo(8.6, 1.2); ctx.lineTo(4.4, 7.4); ctx.lineTo(-8, 7); ctx.closePath();
      ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = '#18040c'; ctx.lineWidth = 1.15; ctx.stroke();
      D.fillRR(ctx, -6.4, -2.2, 9.6, 2.0, 1.0, 'rgba(255,210,120,0.8)');
      D.glow(ctx, 0, 3.2, 5, '#ffd76a', 0.7); D.fillEll(ctx, 0, 3.2, 1.9, 1.9, '#ffe36a');
      D.fillRR(ctx, 2.6, 5.2, 4.4, 3.8, 1.4, '#2c3454');
      ctx.restore();
    }
    // 主船体
    const hull = ctx.createLinearGradient(cx - 20, top + 10, cx + 16, bot - 4);
    hull.addColorStop(0, p2 ? '#ffc2b8' : '#ff9ab0'); hull.addColorStop(0.35, p2 ? '#ee5a6a' : '#cf4463'); hull.addColorStop(1, '#4e1024');
    ctx.beginPath(); ctx.moveTo(cx - 17.4, top + 13); ctx.quadraticCurveTo(cx - 16, top + 6.6, cx, top + 6.6); ctx.quadraticCurveTo(cx + 16, top + 6.6, cx + 17.4, top + 13);
    ctx.lineTo(cx + 16.4, top + 26); ctx.quadraticCurveTo(cx + 14, top + 33.4, cx, top + 33.8); ctx.quadraticCurveTo(cx - 14, top + 33.4, cx - 16.4, top + 26); ctx.closePath();
    ctx.fillStyle = hull; ctx.fill(); ctx.strokeStyle = '#1c0610'; ctx.lineWidth = 1.4; ctx.stroke();
    // 金色装饰线
    ctx.strokeStyle = 'rgba(255,214,120,0.85)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx - 15, top + 25); ctx.quadraticCurveTo(cx, top + 29.6, cx + 15, top + 25); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx - 13, top + 11.4); ctx.quadraticCurveTo(cx - 4, top + 7.8, cx + 6, top + 8.4); ctx.stroke();
    // 铆钉
    for (const p of [[-11, 13.4], [11, 13.4], [-13, 22.6], [13, 22.6], [-9, 29.4], [9, 29.4]]) D.fillEll(ctx, cx + p[0], top + p[1], 0.95, 0.95, '#ffe2b8');
    // 中央能量核心
    const cyy = top + 22.6;
    D.glow(ctx, cx, cyy, p2 ? 15 : 11, p2 ? '#ffe36a' : '#ffb347', p2 ? 0.7 : 0.5);
    D.fillEll(ctx, cx, cyy, 6.4, 6.4, '#2a0a14'); D.fillEll(ctx, cx, cyy, 5.2, 5.2, '#ffe36a'); D.fillEll(ctx, cx, cyy, 3.6, 3.6, '#fffbe6');
    ctx.strokeStyle = 'rgba(60,20,10,0.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(cx, cyy, 6.0, t * 0.15, t * 0.15 + 4.2); ctx.stroke();
    D.fillEll(ctx, cx - 1.6, cyy - 1.8, 1.2, 1.2, 'rgba(255,255,255,0.9)');
    // 顶部机械头颅
    const hy = top + 4.4;
    const hg = ctx.createLinearGradient(cx - 10, hy - 5, cx + 10, hy + 6); hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.45, '#aeb8dc'); hg.addColorStop(1, '#3a446a');
    D.rr(ctx, cx - 11.6, hy - 4.8, 23.2, 11.4, 4.8); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#10152e'; ctx.lineWidth = 1.25; ctx.stroke();
    // 眼窝
    for (let s = -1; s <= 1; s += 2) {
      const ex = cx + s * 5.4, ey = hy + 1.2;
      D.ell(ctx, ex, ey, 3.5, 2.9); ctx.fillStyle = '#120a22'; ctx.fill();
      D.glow(ctx, ex, ey, 4.8, p2 ? '#ff6a4a' : '#ffe36a', 0.75);
      D.fillEll(ctx, ex + s * 0.4, ey, 1.5, 1.7, p2 ? '#ff8a5a' : '#ffe36a'); D.fillEll(ctx, ex + s * 0.4 - 0.4, ey - 0.5, 0.55, 0.55, '#ffffff');
    }
    // 嘴部格栅
    D.rr(ctx, cx - 6.4, hy + 5.4, 12.8, 4.4, 1.8); ctx.fillStyle = '#1a1026'; ctx.fill(); ctx.strokeStyle = '#0c0a1c'; ctx.lineWidth = 0.8; ctx.stroke();
    for (let k = -2; k <= 2; k++) D.fillRR(ctx, cx + k * 2.3 - 0.6, hy + 6.2, 1.2, 2.8, 0.5, '#d9e1fa');
    // 头顶天线 / 王冠
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(cx + s * 8.4, hy - 4.4); ctx.lineTo(cx + s * 11.2, hy - 9.6); ctx.lineTo(cx + s * 5.2, hy - 5.0); ctx.closePath(); ctx.fillStyle = '#aeb8dc'; ctx.fill(); ctx.strokeStyle = '#10152e'; ctx.lineWidth = 0.9; ctx.stroke();
      D.glow(ctx, cx + s * 11.2, hy - 9.8, 3.6, '#ff6b6b', 0.75); D.fillEll(ctx, cx + s * 11.2, hy - 9.8, 1.25, 1.25, '#ff7a7a');
    }
    D.fillRR(ctx, cx - 1.2, hy - 9.2, 2.4, 5.4, 1.1, '#8f9ac0'); D.glow(ctx, cx, hy - 9.6, 3.4, '#7fe8ff', 0.7); D.fillEll(ctx, cx, hy - 9.6, 1.25, 1.25, '#9ff0ff');
    // 二阶段：能量光环与电弧
    if (p2) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.glow(ctx, cx, top + 20, 32, '#ffb347', 0.25 + 0.08 * Math.sin(t * 0.5));
      for (let i = 0; i < 3; i++) {
        const a = t * 0.1 + i * 2.1, rr = 24 + i * 2;
        ctx.strokeStyle = 'rgba(255,220,140,' + (0.5 - i * 0.12) + ')'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(cx, top + 20, rr, rr * 0.42, a, 0, 3.6); ctx.stroke();
      }
      // 电弧
      const pts = [[cx - 22, top + 12], [cx - 10, top + 4 + (t % 5)], [cx - 1, top + 12], [cx + 9, top + 3 + (t % 4)], [cx + 22, top + 12]];
      ctx.strokeStyle = 'rgba(255,240,170,0.85)'; ctx.lineWidth = 1.0; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
      ctx.restore();
    }
    flashOver(ctx, b, cam, cx);
  };
})();
