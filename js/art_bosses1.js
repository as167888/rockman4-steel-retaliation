/* art_bosses1.js — 高清首领绘制（上）：青蛙人 / 闪光人 / 法老人 / 圆环人 */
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
  function eye(ctx, x, y, rx, ry, iris, lookX, lookY, glowCol) {
    D.glow(ctx, x, y, rx * 2.6, glowCol || '#ffe36a', 0.4);
    D.fillEll(ctx, x, y, rx, ry, '#ffffff');
    D.fillEll(ctx, x + lookX, y + lookY, rx * 0.58, ry * 0.64, iris);
    D.fillEll(ctx, x + lookX - rx * 0.2, y + lookY - ry * 0.26, rx * 0.24, ry * 0.26, '#ffffff');
  }
  function bolt(ctx, x0, y0, x1, y1, seed, t, col, w) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = col; ctx.lineWidth = w || 1; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0);
    const n = 5;
    for (let i = 1; i <= n; i++) {
      const u = i / n, nx = x0 + (x1 - x0) * u + (i < n ? Math.sin(seed * 12.9 + i * 3.1 + t * 14) * 3.2 : 0);
      const ny = y0 + (y1 - y0) * u + (i < n ? Math.cos(seed * 7.3 + i * 2.3 + t * 11) * 3.2 : 0);
      ctx.lineTo(nx, ny);
    }
    ctx.stroke(); ctx.restore();
  }

  // ==================== 青蛙人 TOAD MAN ====================
  B.toad = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir;
    // 地面水花与阴影
    shadow(ctx, cx, bot - 0.4, 12.5, 2.6);
    D.fillEll(ctx, cx, bot - 0.2, 15 + Math.sin(b.t * 0.1) * 1.5, 2.2, 'rgba(90,230,210,0.14)');
    // 脚蹼
    for (let s = -1; s <= 1; s += 2) {
      const fx = cx + s * 8.2;
      const fg = ctx.createLinearGradient(0, bot - 6, 0, bot);
      fg.addColorStop(0, '#3aa85e'); fg.addColorStop(1, '#16512f');
      D.rr(ctx, fx - 5.2, bot - 5.4, 10.4, 5.2, 2.4); ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 1.1; ctx.stroke();
      for (let k = -1; k <= 1; k++) { ctx.strokeStyle = 'rgba(12,50,30,0.55)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(fx + k * 2.6, bot - 3.6); ctx.lineTo(fx + k * 3.1, bot - 0.8); ctx.stroke(); }
    }
    // 手臂
    for (let s = -1; s <= 1; s += 2) {
      const ax = cx + s * 13.2, ay = top + 15;
      const ag = ctx.createLinearGradient(ax - 3, ay - 4, ax + 3, ay + 6);
      ag.addColorStop(0, '#6fd98a'); ag.addColorStop(1, '#237a49');
      D.rr(ctx, ax - 3.1, ay - 3.4, 6.2, 9.4, 3); ctx.fillStyle = ag; ctx.fill(); ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 1.05; ctx.stroke();
      D.fillEll(ctx, ax, ay + 6.2, 3.5, 3.0, '#3fae66'); ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 0.9; ctx.stroke();
      ctx.fillStyle = 'rgba(220,255,225,0.5)'; ctx.beginPath(); ctx.ellipse(ax - 1, ay - 1.4, 1.1, 2.2, -0.2, 0, 6.3); ctx.fill();
    }
    // 身体
    const bg = ctx.createLinearGradient(cx - 12, top + 5, cx + 10, bot - 2);
    bg.addColorStop(0, '#b6f8c2'); bg.addColorStop(0.42, '#55cf78'); bg.addColorStop(1, '#1d7a48');
    D.ell(ctx, cx, top + 15.6, 13.2, 11.6); ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 1.4; ctx.stroke();
    // 肚皮
    const belly = ctx.createLinearGradient(0, top + 14, 0, bot - 3);
    belly.addColorStop(0, 'rgba(247,255,214,0.95)'); belly.addColorStop(1, 'rgba(160,230,140,0.9)');
    D.ell(ctx, cx, top + 19.4, 8.6, 6.2); ctx.fillStyle = belly; ctx.fill();
    D.fillEll(ctx, cx - 2.4, top + 17.4, 3.0, 1.6, 'rgba(255,255,255,0.55)');
    // 雨衣领
    const cg = ctx.createLinearGradient(0, top + 6.6, 0, top + 12);
    cg.addColorStop(0, '#a8f5b8'); cg.addColorStop(1, '#2f9c5c');
    D.fillRR(ctx, cx - 13.6, top + 7.4, 27.2, 4.4, 2.2, cg); ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 1.1; D.rr(ctx, cx - 13.6, top + 7.4, 27.2, 4.4, 2.2); ctx.stroke();
    // 领口抽绳扣
    D.fillEll(ctx, cx - 4.2, top + 12.2, 1.5, 1.5, '#ffe36a'); D.fillEll(ctx, cx + 4.2, top + 12.2, 1.5, 1.5, '#ffe36a');
    ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(cx - 4.2, top + 10.4); ctx.lineTo(cx - 4.2, top + 12); ctx.moveTo(cx + 4.2, top + 10.4); ctx.lineTo(cx + 4.2, top + 12); ctx.stroke();
    // 蛙眼
    const ex = d * 1.3, blink = (Math.floor(b.t / 40) % 7 === 0) && b.mode === 'hop';
    for (let s = -1; s <= 1; s += 2) {
      const exx = cx + s * 6.6 + ex * 0.3, eyy = top + 3.4;
      D.glow(ctx, exx, eyy, 8, '#ffe36a', 0.3);
      D.ell(ctx, exx, eyy, 5.4, 5.4); ctx.fillStyle = D.lin(ctx, exx - 4, eyy - 4, exx + 4, eyy + 5, [[0, '#fffbd0'], [0.55, '#ffe14a'], [1, '#e0a020']]); ctx.fill();
      ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 1.25; ctx.stroke();
      if (!blink) {
        D.fillEll(ctx, exx + d * 1.35, eyy + 0.1, 2.2, 2.7, '#10261c');
        D.fillEll(ctx, exx + d * 1.35 - 0.65, eyy - 0.7, 0.72, 0.82, '#ffffff');
      } else {
        ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(exx - 3.6, eyy); ctx.quadraticCurveTo(exx, eyy + 2.2, exx + 3.6, eyy); ctx.stroke();
      }
    }
    // 嘴
    if (b.mode === 'rainCharge' || b.mode === 'rain') {
      const open = b.mode === 'rain' ? 1 : 0.55 + 0.25 * Math.sin(b.t * 0.4);
      D.ell(ctx, cx, top + 15.8, 8.4, 5.6 * open + 1.5); ctx.fillStyle = '#0c2318'; ctx.fill(); ctx.strokeStyle = '#0d3520'; ctx.lineWidth = 1.2; ctx.stroke();
      // 口内水光
      ctx.save(); D.ell(ctx, cx, top + 16.4, 6.4, 4.0 * open); ctx.clip();
      const mg = ctx.createRadialGradient(cx, top + 17.4, 0.5, cx, top + 17.4, 8);
      mg.addColorStop(0, 'rgba(150,240,255,0.95)'); mg.addColorStop(0.5, 'rgba(70,170,255,0.75)'); mg.addColorStop(1, 'rgba(20,70,150,0)');
      ctx.fillStyle = mg; ctx.fillRect(cx - 9, top + 10, 18, 12); ctx.restore();
      if (b.mode === 'rainCharge') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx, top + 16, 9 + Math.sin(b.t * 0.35) * 2, '#59d8ff', 0.6); ctx.restore(); }
      // 小尖牙
      D.fillEll(ctx, cx - 4.4, top + 12.4, 1.0, 1.4, '#ffffff'); D.fillEll(ctx, cx + 4.4, top + 12.4, 1.0, 1.4, '#ffffff');
    } else {
      ctx.strokeStyle = '#0c3a22'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 10, top + 15.4); ctx.quadraticCurveTo(cx, top + 19.4, cx + 10, top + 15.4); ctx.stroke();
      ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(cx - 10.8, top + 14.6); ctx.lineTo(cx - 9.4, top + 15.8); ctx.moveTo(cx + 10.8, top + 14.6); ctx.lineTo(cx + 9.4, top + 15.8); ctx.stroke();
      D.fillEll(ctx, cx - 8.4, top + 13.2, 1.7, 1.0, 'rgba(255,150,150,0.45)'); D.fillEll(ctx, cx + 8.4, top + 13.2, 1.7, 1.0, 'rgba(255,150,150,0.45)');
    }
    // 头顶水滴装饰
    D.glow(ctx, cx, top - 1.2, 5, '#8ff0ff', 0.5);
    ctx.beginPath(); ctx.moveTo(cx, top - 3.6); ctx.quadraticCurveTo(cx + 2.4, top - 0.6, cx, top + 0.2); ctx.quadraticCurveTo(cx - 2.4, top - 0.6, cx, top - 3.6); ctx.fillStyle = '#9fefff'; ctx.fill();
    if (b.mode === 'rain') {
      for (let i = 0; i < 4; i++) D.fillEll(ctx, cx - 13 + i * 9, top - 6 + ((b.t * 2 + i * 5) % 10), 0.8, 2.0, 'rgba(150,235,255,0.8)');
    }
    flashOver(ctx, b, cam, cx);
  };

  // ==================== 闪光人 BRIGHT MAN ====================
  B.bright = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir;
    const wind = b.mode === 'dashWind' && Math.floor(b.t / 2) % 2 === 0;
    const dash = b.mode === 'dash';
    shadow(ctx, cx, bot - 0.4, 11.5, 2.4);
    if (dash) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 1; i <= 4; i++) D.glow(ctx, cx - d * (8 + i * 6), top + 16, 12 - i * 1.4, '#ffe36a', 0.32 / i);
      ctx.restore();
    }
    // 尾巴电缆
    ctx.strokeStyle = '#1c2148'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - d * 5, bot - 12); ctx.quadraticCurveTo(cx - d * 13, bot - 8 + Math.sin(b.t * 0.14) * 2.4, cx - d * 11, bot - 2); ctx.stroke();
    // 腿 / 靴
    for (let s = -1; s <= 1; s += 2) {
      const lx = cx + s * 5.4;
      const lg = ctx.createLinearGradient(lx - 3, top + 22, lx + 3, bot);
      lg.addColorStop(0, '#3a3f86'); lg.addColorStop(1, '#14173a');
      D.rr(ctx, lx - 3.4, top + 21, 6.8, 8.6, 2.6); ctx.fillStyle = lg; ctx.fill(); ctx.strokeStyle = '#0a0d24'; ctx.lineWidth = 1.05; ctx.stroke();
      const bg = ctx.createLinearGradient(0, bot - 5.4, 0, bot);
      bg.addColorStop(0, '#fff3a0'); bg.addColorStop(0.55, '#ffcf33'); bg.addColorStop(1, '#b87a0e');
      D.rr(ctx, lx - 5, bot - 5.2, 10, 5.0, 2.3); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#5a3a06'; ctx.lineWidth = 1.05; ctx.stroke();
      D.fillRR(ctx, lx - 3.4, bot - 4.2, 4.2, 1.1, 0.55, 'rgba(255,255,255,0.65)');
    }
    // 腰部内衬
    D.fillRR(ctx, cx - 7, top + 19, 14, 4.6, 2, '#1c2150');
    // 躯干铠甲
    const tg = ctx.createLinearGradient(cx - 9, top + 11, cx + 8, top + 22);
    tg.addColorStop(0, wind ? '#ffffff' : '#fff4a8'); tg.addColorStop(0.45, wind ? '#fff6c4' : '#ffcf33'); tg.addColorStop(1, wind ? '#f0d070' : '#b87a12');
    D.rr(ctx, cx - 8.6, top + 11.4, 17.2, 10.2, 4.4); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#5a3a06'; ctx.lineWidth = 1.2; ctx.stroke();
    // 胸甲高光与散热格栅
    D.fillRR(ctx, cx - 6.4, top + 12.8, 6.4, 1.8, 0.9, 'rgba(255,255,255,0.6)');
    for (let i = -1; i <= 1; i++) D.fillRR(ctx, cx - 3.8 + i * 3.4, top + 17.2, 1.7, 3.0, 0.8, 'rgba(60,44,10,0.55)');
    // 胸口能量核心
    D.glow(ctx, cx, top + 15.4, 5.4, '#fff3b0', 0.75);
    D.fillEll(ctx, cx, top + 15.4, 2.0, 2.0, '#fffbe0'); D.fillEll(ctx, cx, top + 15.4, 1.1, 1.1, '#ffb347');
    // 肩甲
    for (let s = -1; s <= 1; s += 2) {
      const sx = cx + s * 10.6, sy = top + 13.4;
      D.ell(ctx, sx, sy, 5.0, 4.6); ctx.fillStyle = D.lin(ctx, sx - 4, sy - 4, sx + 4, sy + 4, [[0, '#fff6b8'], [0.5, '#ffcf33'], [1, '#a86a0c']]); ctx.fill(); ctx.strokeStyle = '#5a3a06'; ctx.lineWidth = 1.15; ctx.stroke();
      D.fillEll(ctx, sx - 1.2, sy - 1.6, 1.8, 0.8, 'rgba(255,255,255,0.65)');
    }
    // 前臂炮（面向方向）
    const ax0 = cx + d * 11.5, ay0 = top + 17.2;
    const ag = ctx.createLinearGradient(ax0, ay0 - 3, ax0 + d * 9, ay0 + 3);
    ag.addColorStop(0, '#3a3f86'); ag.addColorStop(1, '#14173a');
    ctx.save(); ctx.translate(ax0, ay0); ctx.scale(d, 1);
    D.rr(ctx, -1, -2.8, 9.4, 5.8, 2.6); ctx.fillStyle = ag; ctx.fill(); ctx.strokeStyle = '#0a0d24'; ctx.lineWidth = 1.05; ctx.stroke();
    D.fillRR(ctx, 1.2, -2.0, 5.4, 1.2, 0.6, 'rgba(190,210,255,0.5)');
    ctx.beginPath(); ctx.ellipse(8.6, 0, 1.5, 2.6, 0, 0, 6.3); ctx.fillStyle = '#ffcf33'; ctx.fill(); ctx.strokeStyle = '#5a3a06'; ctx.lineWidth = 0.9; ctx.stroke();
    if (b.mode === 'shoot') { D.glow(ctx, 9.4, 0, 6, '#ffe36a', 0.7); D.fillEll(ctx, 9.4, 0, 1.8, 1.8, '#fffbe0'); }
    ctx.restore();
    // 后臂
    const bax = cx - d * 11.5;
    D.ell(ctx, bax, top + 18.6, 3.2, 4.0, '#2a2f6a'); ctx.strokeStyle = '#0a0d24'; ctx.lineWidth = 1; ctx.stroke();
    D.fillRR(ctx, bax - 3.2 * 1.0, top + 21.4, 6.4, 2.6, 1.2, '#ffcf33');
    // 头部（灯泡头盔）
    // 灯座
    D.fillRR(ctx, cx - 6.6, top + 9.2, 13.2, 3.2, 1.6, '#2b2f5e');
    // 玻璃灯泡
    D.glow(ctx, cx, top + 4.8, 15, wind ? '#ffffff' : '#ffe36a', wind ? 0.85 : 0.55);
    const hg = ctx.createRadialGradient(cx - 2.4, top + 2.4, 0.8, cx, top + 5.4, 9.4);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.35, wind ? '#fffbe0' : '#fff09a'); hg.addColorStop(0.75, wind ? '#fff0b0' : '#ffcf33'); hg.addColorStop(1, wind ? '#ffd76a' : '#d88a14');
    D.ell(ctx, cx, top + 5.2, 8.6, 8.2); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#5a3a06'; ctx.lineWidth = 1.25; ctx.stroke();
    // 灯丝
    ctx.strokeStyle = wind ? '#ffffff' : '#8a5a0a'; ctx.lineWidth = 1.25; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 3.4, top + 8.6); ctx.lineTo(cx - 3.0, top + 4.4); ctx.lineTo(cx - 1.2, top + 6.8); ctx.lineTo(cx, top + 3.4); ctx.lineTo(cx + 1.2, top + 6.8); ctx.lineTo(cx + 3.0, top + 4.4); ctx.lineTo(cx + 3.4, top + 8.6); ctx.stroke();
    // 玻璃高光
    ctx.beginPath(); ctx.ellipse(cx - 3.6, top + 2.4, 3.0, 1.4, -0.5, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.fill();
    // 面罩（下半脸）
    D.rr(ctx, cx - 6.0, top + 8.8, 12.0, 3.8, 1.9); ctx.fillStyle = '#1a1d3c'; ctx.fill(); ctx.strokeStyle = '#0a0d24'; ctx.lineWidth = 0.9; ctx.stroke();
    eye(ctx, cx + d * 1.6, top + 10.8, 1.9, 1.45, '#1c2a60', d * 0.5, 0, '#ffe36a');
    eye(ctx, cx + d * 1.6 + d * 4.2, top + 10.8, 1.5, 1.4, '#1c2a60', d * 0.3, 0, '#ffe36a');
    // 蓄力电弧
    if (b.mode === 'dashWind' && !wind) {
      bolt(ctx, cx - 15, top + 6, cx - 8, top + 14, 1, b.t * 0.1, '#fff6c9', 1.1);
      bolt(ctx, cx + 8, top + 9, cx + 16, top + 17, 2, b.t * 0.1, '#fff6c9', 1.1);
      bolt(ctx, cx - 4, top - 3, cx + 5, top + 1, 3, b.t * 0.1, '#fff6c9', 1.0);
    }
    flashOver(ctx, b, cam, cx);
  };

  // ==================== 法老人 PHARAOH MAN ====================
  B.pharaoh = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir;
    shadow(ctx, cx, bot - 0.4, 11.5, 2.4);
    D.glow(ctx, cx, top + 14, 20, '#ffb347', 0.12);
    // 披风
    const capeG = ctx.createLinearGradient(cx - 14, top + 10, cx + 12, bot);
    capeG.addColorStop(0, '#7a3cc0'); capeG.addColorStop(0.6, '#4a1f7e'); capeG.addColorStop(1, '#2a1048');
    ctx.beginPath(); ctx.moveTo(cx - d * 6 - 2, top + 9.6); ctx.quadraticCurveTo(cx - d * 15, top + 14, cx - d * 14 + Math.sin(b.t * 0.08) * 1.4, bot - 3);
    ctx.lineTo(cx - d * 3, bot - 5); ctx.quadraticCurveTo(cx - d * 7, top + 20, cx + d * 2, top + 16); ctx.closePath();
    ctx.fillStyle = capeG; ctx.fill(); ctx.strokeStyle = '#1c0a36'; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,216,120,0.8)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(cx - d * 12.6, top + 14.4); ctx.quadraticCurveTo(cx - d * 13.4, top + 24, cx - d * 12.2 + Math.sin(b.t * 0.08) * 1.2, bot - 4.4); ctx.stroke();
    // 腿部
    for (let s = -1; s <= 1; s += 2) {
      const lx = cx + s * 4.6;
      D.rr(ctx, lx - 3.2, top + 21.4, 6.4, 6.2, 2.4); ctx.fillStyle = D.lin(ctx, lx - 3, top + 21, lx + 3, bot, [[0, '#4a2480'], [1, '#26103f']]); ctx.fill(); ctx.strokeStyle = '#140826'; ctx.lineWidth = 1.0; ctx.stroke();
      // 金色战靴
      const bg = ctx.createLinearGradient(0, bot - 4.6, 0, bot);
      bg.addColorStop(0, '#fff2b8'); bg.addColorStop(0.5, '#e3aa42'); bg.addColorStop(1, '#8a5816');
      D.rr(ctx, lx - 4.6, bot - 4.4, 9.2, 4.2, 2.0); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.0; ctx.stroke();
      D.fillRR(ctx, lx - 3.2, bot - 3.6, 4, 1.0, 0.5, 'rgba(255,255,255,0.6)');
    }
    // 腰带（紫金）
    D.fillRR(ctx, cx - 7, top + 19.6, 14, 2.8, 1.2, '#2a1048');
    D.fillRR(ctx, cx - 2.2, top + 19.2, 4.4, 3.6, 1.2, '#ffd76a'); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 0.7; D.rr(ctx, cx - 2.2, top + 19.2, 4.4, 3.6, 1.2); ctx.stroke();
    // 躯干金甲
    const tg = ctx.createLinearGradient(cx - 8, top + 11, cx + 8, top + 20);
    tg.addColorStop(0, '#fff4bc'); tg.addColorStop(0.45, '#e2a83e'); tg.addColorStop(1, '#8a5a18');
    ctx.beginPath(); ctx.moveTo(cx - 8.2, top + 11.4); ctx.quadraticCurveTo(cx, top + 10.0, cx + 8.2, top + 11.4); ctx.lineTo(cx + 6.6, top + 19.6); ctx.quadraticCurveTo(cx, top + 20.6, cx - 6.6, top + 19.6); ctx.closePath();
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.2; ctx.stroke();
    // 胸甲纹路与宝石
    ctx.strokeStyle = 'rgba(90,52,10,0.6)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(cx - 5, top + 14.2); ctx.quadraticCurveTo(cx, top + 16.2, cx + 5, top + 14.2); ctx.moveTo(cx - 4.4, top + 17.2); ctx.quadraticCurveTo(cx, top + 18.6, cx + 4.4, top + 17.2); ctx.stroke();
    D.glow(ctx, cx, top + 13.4, 4.2, '#ff5a6a', 0.7);
    D.fillEll(ctx, cx, top + 13.4, 1.7, 1.9, '#ff5a6a'); D.fillEll(ctx, cx - 0.5, top + 12.8, 0.55, 0.6, '#ffffff');
    // 肩甲
    for (let s = -1; s <= 1; s += 2) {
      const sx = cx + s * 10.2, sy = top + 12.6;
      D.ell(ctx, sx, sy, 4.8, 4.2); ctx.fillStyle = D.lin(ctx, sx - 4, sy - 4, sx + 4, sy + 4, [[0, '#fff4bc'], [0.5, '#e2a83e'], [1, '#8a5a18']]); ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.1; ctx.stroke();
      D.fillRR(ctx, sx - 3.2, sy - 1.1, 6.4, 1.5, 0.7, '#5a2a8a'); D.fillRR(ctx, sx - 3.2, sy + 0.8, 6.4, 1.5, 0.7, '#7fe8ff');
    }
    // 手臂
    if (b.mode === 'cast') {
      for (let s = -1; s <= 1; s += 2) {
        const ax = cx + s * 10, ay = top + 6.4;
        const ag = ctx.createLinearGradient(0, ay, 0, ay + 9);
        ag.addColorStop(0, '#fff2b8'); ag.addColorStop(0.5, '#e2a83e'); ag.addColorStop(1, '#8a5a18');
        D.rr(ctx, ax - 2.6, ay, 5.2, 9.4, 2.5); ctx.fillStyle = ag; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.05; ctx.stroke();
        D.glow(ctx, ax, ay - 0.8, 7, '#7fe8ff', 0.6);
        D.fillEll(ctx, ax, ay - 0.8, 2.4, 2.4, '#7fe8ff'); D.fillEll(ctx, ax - 0.6, ay - 1.4, 0.8, 0.8, '#ffffff');
      }
      // 法老之眼（双手间聚集）
      const r = 2.2 + Math.min(4.2, Math.max(0, (64 - b.modeT)) * 0.12);
      D.glow(ctx, cx, top + 2, r * 3.2, '#ffb347', 0.75);
      D.fillEll(ctx, cx, top + 2, r + 1.4, r + 1.4, '#ffb347'); D.fillEll(ctx, cx, top + 2, r, r, '#ffe36a'); D.fillEll(ctx, cx, top + 2, r * 0.5, r * 0.5, '#ffffff');
    } else {
      // 前臂（朝前伸出手炮）
      ctx.save(); ctx.translate(cx + d * 10.2, top + 15.4); ctx.scale(d, 1);
      const ag = ctx.createLinearGradient(0, -3, 9, 3); ag.addColorStop(0, '#fff2b8'); ag.addColorStop(0.5, '#e2a83e'); ag.addColorStop(1, '#8a5a18');
      D.rr(ctx, -2, -3.0, 10.4, 6.0, 2.8); ctx.fillStyle = ag; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.1; ctx.stroke();
      D.fillRR(ctx, 0, -2.0, 5.4, 1.2, 0.6, 'rgba(255,255,255,0.6)');
      D.glow(ctx, 9.2, 0, 4.6, '#7fe8ff', 0.75);
      D.fillEll(ctx, 9.2, 0, 1.6, 2.2, '#7fe8ff'); D.fillEll(ctx, 9.5, 0, 0.7, 1.1, '#ffffff');
      ctx.restore();
      // 后臂
      D.rr(ctx, cx - d * 12.2 - 2.2, top + 14.6, 4.4, 7.2, 2.2); ctx.fillStyle = '#c98e32'; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.0; ctx.stroke();
    }
    // ===== 头部（法老头巾 + 金面具）=====
    // 头巾垂布
    for (let s = -1; s <= 1; s += 2) {
      const hx = cx + s * 8.6;
      const hg2 = ctx.createLinearGradient(hx - 3.4, top + 2, hx + 3.4, top + 16);
      hg2.addColorStop(0, '#ffe9a0'); hg2.addColorStop(0.5, '#d9a23e'); hg2.addColorStop(1, '#8a5a18');
      D.rr(ctx, hx - 3.6, top + 2.6, 7.2, 14.6, 2.8); ctx.fillStyle = hg2; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.05; ctx.stroke();
      for (let k = 0; k < 3; k++) D.fillRR(ctx, hx - 3.0, top + 5.2 + k * 3.6, 6.0, 1.5, 0.7, k % 2 ? '#5a2a8a' : '#3a1e6a');
    }
    // 头巾顶部
    const ng = ctx.createLinearGradient(0, top - 0.6, 0, top + 6);
    ng.addColorStop(0, '#fff3b4'); ng.addColorStop(0.5, '#e2a83e'); ng.addColorStop(1, '#9a661c');
    D.rr(ctx, cx - 9.2, top + 0.2, 18.4, 6.2, 3.0); ctx.fillStyle = ng; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.1; ctx.stroke();
    for (let k = -2; k <= 2; k++) D.fillRR(ctx, cx + k * 3.4 - 0.75, top + 0.8, 1.5, 4.6, 0.6, k % 2 ? '#5a2a8a' : '#3a1e6a');
    // 额头宝石（眼镜蛇饰）
    D.glow(ctx, cx, top + 3.0, 4.6, '#ff5a6a', 0.75);
    ctx.beginPath(); ctx.moveTo(cx, top + 0.8); ctx.lineTo(cx + 2.0, top + 3.2); ctx.lineTo(cx, top + 5.4); ctx.lineTo(cx - 2.0, top + 3.2); ctx.closePath(); ctx.fillStyle = '#ff5a6a'; ctx.fill(); ctx.strokeStyle = '#5a1414'; ctx.lineWidth = 0.8; ctx.stroke();
    D.fillEll(ctx, cx - 0.5, top + 2.6, 0.5, 0.6, '#ffffff');
    // 金色面具
    const fg = ctx.createLinearGradient(cx - 5, top + 5, cx + 5, top + 14);
    fg.addColorStop(0, '#fff5c2'); fg.addColorStop(0.45, '#dfa53c'); fg.addColorStop(1, '#8f5d1a');
    D.rr(ctx, cx - 5.6, top + 5.4, 11.2, 9.4, 3.2); ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 1.05; ctx.stroke();
    // 发光青色双眼
    const eox = d * 0.7;
    for (let s = -1; s <= 1; s += 2) {
      const exx = cx + s * 2.7 + eox, eyy = top + 9.0;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, exx, eyy, 6.0, '#7fe8ff', 0.8); ctx.restore();
      ctx.beginPath(); ctx.moveTo(exx - 2.1, eyy + 0.2); ctx.quadraticCurveTo(exx, eyy - 1.9, exx + 2.1, eyy + 0.2); ctx.quadraticCurveTo(exx, eyy + 1.5, exx - 2.1, eyy + 0.2); ctx.closePath();
      ctx.fillStyle = '#c9fbff'; ctx.fill(); ctx.strokeStyle = '#17405a'; ctx.lineWidth = 0.7; ctx.stroke();
      D.fillEll(ctx, exx + d * 0.4, eyy - 0.1, 0.75, 0.85, '#0e5a86');
    }
    // 眉线与嘴
    ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(cx - 4.4, top + 6.9); ctx.lineTo(cx - 1.2, top + 7.8); ctx.moveTo(cx + 4.4, top + 6.9); ctx.lineTo(cx + 1.2, top + 7.8); ctx.stroke();
    D.fillRR(ctx, cx - 1.8, top + 12.2, 3.6, 0.8, 0.4, '#5a3a10');
    // 法老假胡须
    D.rr(ctx, cx - 1.9, top + 14.6, 3.8, 4.6, 1.4); ctx.fillStyle = '#e2a83e'; ctx.fill(); ctx.strokeStyle = '#4a2c08'; ctx.lineWidth = 0.85; ctx.stroke();
    D.fillRR(ctx, cx - 1.9, top + 16.6, 3.8, 0.9, 0.4, '#3a1e6a');
    flashOver(ctx, b, cam, cx);
  };

  // ==================== 圆环人 RING MAN ====================
  B.ring = function (ctx, b, cam) {
    const cx = b.x - cam.x + b.w / 2, top = b.y, bot = b.y + b.h, d = b.dir;
    shadow(ctx, cx, bot - 0.4, 11.2, 2.4);
    // 腿（粉白条纹 + 大靴子）
    for (let s = -1; s <= 1; s += 2) {
      const lx = cx + s * 4.8;
      D.rr(ctx, lx - 3.0, top + 21.6, 6.0, 6.4, 2.6); ctx.fillStyle = D.lin(ctx, lx - 3, top + 21, lx + 3, bot, [[0, '#ffd3e8'], [0.55, '#ff7cc0'], [1, '#c03a86']]); ctx.fill(); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 1.0; ctx.stroke();
      D.fillRR(ctx, lx - 2.6, top + 23.2, 5.2, 1.1, 0.55, 'rgba(255,255,255,0.75)'); D.fillRR(ctx, lx - 2.6, top + 25.4, 5.2, 1.1, 0.55, 'rgba(255,255,255,0.75)');
      const bg = ctx.createLinearGradient(0, bot - 4.6, 0, bot);
      bg.addColorStop(0, '#fff6b0'); bg.addColorStop(0.55, '#ffd23e'); bg.addColorStop(1, '#b87a12');
      D.rr(ctx, lx - 4.8, bot - 4.4, 9.6, 4.4, 2.2); ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = '#5a3606'; ctx.lineWidth = 1.05; ctx.stroke();
      D.fillEll(ctx, lx + d * 1.6, bot - 2.2, 1.5, 1.2, '#fffbe0');
    }
    // 后手臂
    ctx.save(); ctx.translate(cx - d * 9.6, top + 15.6); ctx.scale(d, 1); ctx.rotate(-0.5);
    D.rr(ctx, -2.4, -2.4, 5, 8.8, 2.4); ctx.fillStyle = '#ff8ec8'; ctx.fill(); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 1.0; ctx.stroke();
    D.fillEll(ctx, 0.2, 6.6, 2.7, 2.5, '#fff6fb'); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.restore();
    // 身体（粉色小丑服）
    const tg = ctx.createLinearGradient(cx - 9, top + 11, cx + 8, top + 21);
    tg.addColorStop(0, '#ffd6ef'); tg.addColorStop(0.4, '#ff7cc2'); tg.addColorStop(1, '#b8307c');
    D.ell(ctx, cx, top + 15.6, 8.8, 7.2); ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 1.2; ctx.stroke();
    // 白色菱形纹 + 领口
    ctx.fillStyle = '#fff6fb';
    for (let i = -1; i <= 1; i++) { ctx.save(); ctx.translate(cx + i * 4.2, top + 16.6 + (i === 0 ? 1.6 : 0)); ctx.rotate(Math.PI / 4); ctx.fillRect(-1.5, -1.5, 3, 3); ctx.restore(); }
    D.fillRR(ctx, cx - 6.8, top + 10.8, 13.6, 2.6, 1.3, '#ffe36a'); ctx.strokeStyle = '#5a3606'; ctx.lineWidth = 0.8; D.rr(ctx, cx - 6.8, top + 10.8, 13.6, 2.6, 1.3); ctx.stroke();
    // 胸前大纽扣
    for (let i = -1; i <= 1; i += 2) { D.glow(ctx, cx + i * 3.2, top + 18.8, 3.2, '#ffe36a', 0.5); D.fillEll(ctx, cx + i * 3.2, top + 18.8, 1.6, 1.6, '#ffe36a'); D.fillEll(ctx, cx + i * 3.2 - 0.4, top + 18.3, 0.5, 0.5, '#ffffff'); }
    // 肩部泡泡袖
    for (let s = -1; s <= 1; s += 2) {
      D.ell(ctx, cx + s * 9.4, top + 13.6, 3.6, 3.4); ctx.fillStyle = '#ffb0da'; ctx.fill(); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 1.05; ctx.stroke();
      D.fillEll(ctx, cx + s * 9.4 - 0.9, top + 12.6, 1.4, 0.8, 'rgba(255,255,255,0.7)');
    }
    // 头部（白脸）
    D.ell(ctx, cx, top + 8.0, 7.6, 6.8); ctx.fillStyle = D.lin(ctx, cx - 6, top + 1, cx + 6, top + 15, [[0, '#ffffff'], [0.6, '#fff2f8'], [1, '#f0c8de']]); ctx.fill(); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 1.2; ctx.stroke();
    // 开心眯眼
    const off = d * 0.9;
    ctx.strokeStyle = '#3a1030'; ctx.lineWidth = 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx - 2.6 + off, top + 8.3, 1.7, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + 2.8 + off, top + 8.3, 1.7, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    // 腮红与大笑嘴
    D.fillEll(ctx, cx - 4.8, top + 10.4, 1.5, 0.9, 'rgba(255,120,160,0.5)'); D.fillEll(ctx, cx + 4.8, top + 10.4, 1.5, 0.9, 'rgba(255,120,160,0.5)');
    ctx.beginPath(); ctx.moveTo(cx - 3.0 + off * 0.4, top + 10.2); ctx.quadraticCurveTo(cx + off * 0.4, top + 14.2, cx + 3.2 + off * 0.4, top + 10.2); ctx.closePath();
    ctx.fillStyle = '#7a1c44'; ctx.fill(); ctx.strokeStyle = '#3a1030'; ctx.lineWidth = 0.9; ctx.stroke();
    D.fillRR(ctx, cx - 1.8 + off * 0.4, top + 10.5, 3.6, 1.0, 0.5, '#ffffff');
    // 小丑帽（双角 + 铃铛）
    for (let s = -1; s <= 1; s += 2) {
      const hx = cx + s * 7.4, hy = top + 1.4;
      const cg = ctx.createLinearGradient(cx, top + 4, hx + s * 4, hy - 4);
      cg.addColorStop(0, '#ff7cc2'); cg.addColorStop(1, '#c93a92');
      ctx.beginPath(); ctx.moveTo(cx + s * 2.6, top + 3.6); ctx.quadraticCurveTo(cx + s * 8.6, top + 0.4, hx + s * 4.2, hy - 3.6); ctx.quadraticCurveTo(cx + s * 8.6, top + 6.0, cx + s * 3.4, top + 6.4); ctx.closePath();
      ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 1.05; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(cx + s * 4.2, top + 4.0); ctx.quadraticCurveTo(cx + s * 8.2, top + 1.8, hx + s * 3.6, hy - 2.4); ctx.stroke();
      // 铃铛
      D.glow(ctx, hx + s * 4.4, hy - 3.8, 4.6, '#ffe36a', 0.65);
      D.fillEll(ctx, hx + s * 4.4, hy - 3.8, 2.2, 2.2, D.lin(ctx, hx, hy - 6, hx + s * 6, hy, [[0, '#fff6c0'], [1, '#e0a020']])); ctx.strokeStyle = '#5a3606'; ctx.lineWidth = 0.85; ctx.stroke();
      D.fillRR(ctx, hx + s * 4.4 - 1.2, hy - 3.2, 2.4, 0.6, 0.3, '#8a5a10');
    }
    // 帽子中央圆球
    D.fillEll(ctx, cx, top + 3.2, 2.3, 2.3, '#ffe36a'); ctx.strokeStyle = '#5a3606'; ctx.lineWidth = 0.9; ctx.stroke();
    D.fillEll(ctx, cx - 0.7, top + 2.5, 0.7, 0.7, '#ffffff');
    // 前手臂 + 发光圆环
    const raise = (b.mode === 'throw' && b.modeT > 24) ? -0.9 : 0.25;
    ctx.save(); ctx.translate(cx + d * 9.2, top + 15.4); ctx.scale(d, 1); ctx.rotate(raise);
    D.rr(ctx, -2.4, -2.4, 5, 8.8, 2.4); ctx.fillStyle = '#ff8ec8'; ctx.fill(); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 1.0; ctx.stroke();
    D.fillEll(ctx, 0.2, 6.8, 2.8, 2.6, '#fff6fb'); ctx.strokeStyle = '#5a1440'; ctx.lineWidth = 0.9; ctx.stroke();
    // 手持圆环
    const rx = 3.2, ry = 10.6, rot = b.t * 0.06;
    D.glow(ctx, rx, ry, 11, '#59d8ff', 0.6);
    ctx.save(); ctx.translate(rx, ry); ctx.rotate(rot);
    ctx.strokeStyle = '#59d8ff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, 6.3); ctx.stroke();
    ctx.strokeStyle = '#d6f5ff'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, 0, 6.2, -2.3, -0.8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, 4.2, 0.4, 2.4); ctx.stroke();
    ctx.restore();
    ctx.restore();
    flashOver(ctx, b, cam, cx);
  };
})();
