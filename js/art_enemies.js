/* art_enemies.js — 七种敌人的高清矢量绘制（覆盖原像素绘制） */
(function () {
  'use strict';
  const RM = window.RM, D = RM.Draw;
  const C = RM.EnemyClasses;
  if (!C) return;
  const OW = 'rgba(10,14,38,0.85)';
  function F(en, c) { return en.flash > 0 ? '#ffffff' : c; }
  function shadow(ctx, cx, y, r) { D.fillEll(ctx, cx, y, r, Math.max(1.2, r * 0.24), 'rgba(0,0,0,0.32)'); }
  function bodyGrad(ctx, x0, y0, x1, y1, c0, c1, c2) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, c0); g.addColorStop(0.48, c1); g.addColorStop(1, c2); return g;
  }
  function blinkEye(ctx, x, y, r, col) {
    D.glow(ctx, x, y, r * 3.4, col, 0.75);
    D.fillEll(ctx, x, y, r, r, col); D.fillEll(ctx, x - r * 0.25, y - r * 0.25, r * 0.42, r * 0.42, '#ffffff');
  }

  // 步行机兵
  C.walker.prototype.draw = function (ctx, cam) {
    const ex = this.x - cam.x, ey = this.y, w = this.w, h = this.h, cx = ex + w / 2, d = this.dir;
    if (cx < -24 || cx > 284) return;
    const ph = Math.floor(this.timer / 7) % 2;
    shadow(ctx, cx, ey + h + 0.2, 6.6);
    const leg = F(this, '#3a2160');
    D.fillRR(ctx, ex + 1.4 + (ph ? 1 : 0), ey + 10.2, 5.2, 3.8, 1.8, leg);
    D.fillRR(ctx, ex + w - 6.6 - (ph ? 1 : 0), ey + 10.2, 5.2, 3.8, 1.8, leg);
    const g = bodyGrad(ctx, ex, ey + 2, ex + w, ey + 12, F(this, '#e3a4ff'), F(this, '#9a52e0'), F(this, '#4a1e8c'));
    D.ell(ctx, cx, ey + 7.4, 7.1, 5.5); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 1.05; ctx.stroke();
    // 顶部护甲高光
    ctx.beginPath(); ctx.ellipse(cx - 1.4, ey + 4.3, 4.2, 1.2, -0.2, 0, 6.3); ctx.fillStyle = F(this, 'rgba(235,215,255,0.55)'); ctx.fill();
    // 观察窗
    const vx = d > 0 ? cx - 0.6 : cx - 5.4;
    D.fillRR(ctx, vx, ey + 5.4, 6, 3.9, 1.8, '#170b36');
    blinkEye(ctx, vx + (d > 0 ? 3.9 : 2.1), ey + 7.3, 1.15, F(this, '#ffe14a'));
    // 顶部警示灯
    D.fillRR(ctx, cx - 1.8, ey + 1.0, 3.6, 2.2, 1, F(this, '#2f1a58'));
    blinkEye(ctx, cx, ey - 0.1, 1.25, F(this, (Math.floor(this.timer / 14) % 2) ? '#ff5a7a' : '#ffb0c0'));
    // 侧甲片
    D.fillRR(ctx, ex - 0.6, ey + 8.2, 3, 2.6, 1.2, F(this, '#7c3fc8'));
    D.fillRR(ctx, ex + w - 2.4, ey + 8.2, 3, 2.6, 1.2, F(this, '#7c3fc8'));
  };

  // 弹跳蛙
  C.hopper.prototype.draw = function (ctx, cam) {
    const ex = this.x - cam.x, ey = this.y, w = this.w, h = this.h, cx = ex + w / 2, d = this.dir;
    if (cx < -24 || cx > 284) return;
    const air = !this.grounded;
    shadow(ctx, cx, ey + h + 0.2, air ? 4.6 : 6.4);
    const c0 = F(this, '#b4ffcf'), c1 = F(this, '#4bdc8e'), c2 = F(this, '#168a56');
    // 腿
    D.fillRR(ctx, ex + 1.6, ey + 13, 4.6, 3.4, 1.6, F(this, '#0e6e46'));
    D.fillRR(ctx, ex + w - 6.2, ey + 13, 4.6, 3.4, 1.6, F(this, '#0e6e46'));
    // 身体
    D.ell(ctx, cx, ey + 10.4, 6.3, 5.3); ctx.fillStyle = bodyGrad(ctx, ex, ey + 5, ex + w, ey + 16, c0, c1, c2); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 1.05; ctx.stroke();
    // 肚皮
    D.ell(ctx, cx, ey + 12.4, 4.3, 2.8); ctx.fillStyle = F(this, 'rgba(230,255,235,0.78)'); ctx.fill();
    // 眼睛凸起
    const ox = d > 0 ? 1.2 : -1.2;
    for (let i = -1; i <= 1; i += 2) {
      const exx = cx + i * 3.1 + ox, eyy = ey + 4.0;
      D.glow(ctx, exx, eyy, 5.5, F(this, '#d9ffb0'), 0.35);
      D.ell(ctx, exx, eyy, 3.3, 3.5); ctx.fillStyle = bodyGrad(ctx, exx - 3, eyy - 3, exx + 3, eyy + 3, c0, c1, c2); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 1; ctx.stroke();
      D.fillEll(ctx, exx + d * 0.7, eyy - 0.2, 2.15, 2.45, '#ffffff');
      D.fillEll(ctx, exx + d * 1.25, eyy + 0.1, 1.05, 1.55, '#10265e');
      D.fillEll(ctx, exx + d * 0.95 - 0.4, eyy - 0.6, 0.42, 0.5, '#ffffff');
    }
    // 嘴
    ctx.strokeStyle = F(this, '#0e6e46'); ctx.lineWidth = 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + (d > 0 ? 0.6 : -3.8), ey + 10.4); ctx.quadraticCurveTo(cx + (d > 0 ? 3 : -1.2), ey + 11.6, cx + (d > 0 ? 4.2 : -3.4), ey + 10.2); ctx.stroke();
    // 背部气孔
    D.fillEll(ctx, cx - 2.6, ey + 8.4, 0.8, 0.8, F(this, 'rgba(10,80,50,0.6)'));
  };

  // 飞行翼机
  C.flyer.prototype.draw = function (ctx, cam) {
    const ex = this.x - cam.x, ey = this.y, w = this.w, h = this.h, cx = ex + w / 2, cy = ey + h / 2, d = this.dir;
    if (cx < -24 || cx > 284) return;
    const flap = Math.sin(this.timer * 0.55);
    // 翅膀（半透明渐变）
    for (let s = -1; s <= 1; s += 2) {
      ctx.save(); ctx.translate(cx, cy - 1); ctx.rotate(s * (0.5 - flap * s * 0.42) * s);
      const wg = ctx.createLinearGradient(0, 0, s * 13, -4);
      wg.addColorStop(0, F(this, 'rgba(180,240,255,0.85)')); wg.addColorStop(1, F(this, 'rgba(110,190,255,0.25)'));
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 9, -8, s * 14, -3); ctx.quadraticCurveTo(s * 10, 2.4, 0, 2.2); ctx.closePath();
      ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = 'rgba(200,245,255,0.65)'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.restore();
    }
    // 尾焰
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx - d * 9, cy + 0.6, 6, '#ff8a5a', 0.6); ctx.restore();
    // 身体
    D.ell(ctx, cx, cy + 0.4, 6.4, 4.1); ctx.fillStyle = bodyGrad(ctx, ex, ey, ex + w, ey + h, F(this, '#ffc2b4'), F(this, '#f0605e'), F(this, '#9a2438')); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 1.05; ctx.stroke();
    // 尾鳍
    ctx.beginPath(); ctx.moveTo(cx - d * 5, cy - 0.6); ctx.lineTo(cx - d * 9.6, cy - 2.6); ctx.lineTo(cx - d * 8.4, cy + 1.8); ctx.closePath(); ctx.fillStyle = F(this, '#b83048'); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 0.8; ctx.stroke();
    // 眼睛
    blinkEye(ctx, cx + d * 3.2, cy - 0.5, 1.7, F(this, '#ffe36a'));
    D.fillEll(ctx, cx + d * 3.6, cy - 0.5, 0.7, 1.1, '#10204a');
    // 顶部高光
    ctx.beginPath(); ctx.ellipse(cx - d * 0.6, cy - 2.1, 3.6, 0.95, -0.1, 0, 6.3); ctx.fillStyle = F(this, 'rgba(255,235,230,0.5)'); ctx.fill();
    // 腹部小灯
    D.fillEll(ctx, cx - d * 2.2, cy + 2.6, 0.9, 0.7, (Math.floor(this.timer / 10) % 2) ? '#fff3c4' : '#ff9a8a');
  };

  // 炮台
  C.turret.prototype.draw = function (ctx, cam) {
    const ex = this.x - cam.x, ey = this.y, w = this.w, h = this.h, cx = ex + w / 2;
    if (cx < -26 || cx > 286) return;
    shadow(ctx, cx, ey + h + 0.2, 6.4);
    // 底座
    D.fillRR(ctx, ex + 0.6, ey + 12.2, 12.8, 4.2, 1.8, bodyGrad(ctx, ex, ey + 12, ex + w, ey + 16, F(this, '#b9c6ff'), F(this, '#6976d8'), F(this, '#2c3480')));
    D.strokeRR(ctx, ex + 0.6, ey + 12.2, 12.8, 4.2, 1.8, OW, 0.95);
    D.fillEll(ctx, ex + 2.6, ey + 14.4, 0.65, 0.65, F(this, '#e6ecff')); D.fillEll(ctx, ex + w - 2.6, ey + 14.4, 0.65, 0.65, F(this, '#e6ecff'));
    D.fillRR(ctx, ex + 5.2, ey + 10.4, 3.6, 2.6, 0.9, F(this, '#3a469c'));
    // 炮管
    const ax = Math.cos(this.aim), ay = Math.sin(this.aim);
    const bx = cx, by = ey + 6.6, tx = bx + ax * 10.2, ty = by + ay * 10.2;
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = OW; ctx.lineWidth = 5.0; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = F(this, '#8f9bea'); ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.strokeStyle = F(this, 'rgba(225,235,255,0.75)'); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
    // 炮口
    D.glow(ctx, tx, ty, 5, F(this, '#ff8a4a'), 0.55);
    D.fillEll(ctx, tx, ty, 1.7, 1.7, F(this, '#2a1830')); D.fillEll(ctx, tx, ty, 0.8, 0.8, F(this, '#ff9a4a'));
    ctx.restore();
    // 炮塔圆顶
    D.ell(ctx, cx, ey + 6.6, 5.6, 5.4); ctx.fillStyle = bodyGrad(ctx, ex, ey + 1, ex + w, ey + 12, F(this, '#cfdaff'), F(this, '#7d8aea'), F(this, '#313b92')); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 1.05; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 1.7, ey + 3.5, 2.4, 1.05, -0.4, 0, 6.3); ctx.fillStyle = F(this, 'rgba(240,246,255,0.6)'); ctx.fill();
    // 瞄准眼
    blinkEye(ctx, cx + ax * 2.6, ey + 6.6 + ay * 2.2, 1.25, F(this, '#ff6a5a'));
  };

  // 金属头盔兵 Met
  C.met.prototype.draw = function (ctx, cam) {
    const ex = this.x - cam.x, ey = this.y, w = this.w, h = this.h, cx = ex + w / 2, d = this.pdx > 0 ? 1 : -1;
    if (cx < -24 || cx > 284) return;
    shadow(ctx, cx, ey + h + 0.2, 6.4);
    const st = this.state;
    if (st === 'open' || st === 'rise') {
      const lift = st === 'open' ? 1 : 1 - Math.max(0, Math.min(1, this.stateT / 20));
      const bobY = -lift * 3.2;
      // 小身体
      D.ell(ctx, cx, ey + 10.4, 4.7, 4.3); ctx.fillStyle = bodyGrad(ctx, ex, ey + 6, ex + w, ey + 15, F(this, '#fffdf2'), F(this, '#e8dfc4'), F(this, '#9a8f70')); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 0.95; ctx.stroke();
      D.fillRR(ctx, cx - 3.4, ey + 8.8, 6.8, 2.8, 1.3, F(this, '#1b2340'));
      blinkEye(ctx, cx + d * 1.5, ey + 10.2, 0.95, F(this, '#ffe14a'));
      // 枪口
      D.fillRR(ctx, cx + (d > 0 ? 3.4 : -6.4), ey + 11.4, 3.0, 2.2, 0.9, F(this, '#8a93b0'));
      D.strokeRR(ctx, cx + (d > 0 ? 3.4 : -6.4), ey + 11.4, 3.0, 2.2, 0.9, OW, 0.7);
      if (this.state === 'open' && this.fired && this.stateT > 14) blinkEye(ctx, cx + d * 5.6, ey + 12.5, 1.0, F(this, '#ffd76a'));
      // 掀起的头盔
      const hy = ey + 4.6 + bobY;
      D.ell(ctx, cx, hy, 6.4, 4.4); ctx.fillStyle = bodyGrad(ctx, ex, hy - 4, ex + w, hy + 4, F(this, '#fff0b0'), F(this, '#e0ae4a'), F(this, '#8a5c18')); ctx.fill(); ctx.strokeStyle = 'rgba(48,30,6,0.85)'; ctx.lineWidth = 1.0; ctx.stroke();
      D.fillEll(ctx, cx - 2, hy - 1.6, 2.4, 0.95, F(this, 'rgba(255,255,255,0.6)'));
    } else {
      // 闭合的金色头盔
      const g = bodyGrad(ctx, ex, ey + 1, ex + w, ey + 14, F(this, '#ffeaa0'), F(this, '#e0ac48'), F(this, '#7e5314'));
      D.ell(ctx, cx, ey + 8.0, 7.1, 6.3); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(48,30,6,0.9)'; ctx.lineWidth = 1.1; ctx.stroke();
      // 顶部高光与中脊
      ctx.beginPath(); ctx.ellipse(cx - 2.1, ey + 4.2, 3.5, 1.5, -0.35, 0, 6.3); ctx.fillStyle = F(this, 'rgba(255,252,230,0.72)'); ctx.fill();
      ctx.strokeStyle = F(this, 'rgba(110,72,18,0.6)'); ctx.lineWidth = 0.85; ctx.beginPath(); ctx.moveTo(cx, ey + 1.8); ctx.lineTo(cx, ey + 12.4); ctx.stroke();
      // 底部护边
      ctx.beginPath(); ctx.ellipse(cx, ey + 11.8, 6.7, 2.4, 0, 0, Math.PI); ctx.fillStyle = F(this, '#8a5c1c'); ctx.fill();
      // 铆钉
      for (const p of [[-4.4, 7.2], [4.4, 7.2], [-3.4, 11.2], [3.4, 11.2]]) D.fillEll(ctx, cx + p[0], ey + p[1], 0.75, 0.75, F(this, '#fff0c0'));
      // 缝隙视窗
      D.fillRR(ctx, cx - 3.6, ey + 8.4, 7.2, 1.7, 0.85, 'rgba(58,36,8,0.92)');
      D.fillRR(ctx, cx - 2.8, ey + 8.9, 2.2, 0.7, 0.35, F(this, 'rgba(255,220,120,0.7)'));
      // 闪光
      D.spark(ctx, cx + 4.2, ey + 3.6, 1.8, F(this, '#ffffff'));
    }
  };

  // 投弹飞艇
  C.bomber.prototype.draw = function (ctx, cam) {
    const ex = this.x - cam.x, ey = this.y, w = this.w, h = this.h, cx = ex + w / 2, d = this.dir;
    if (cx < -26 || cx > 286) return;
    // 螺旋桨
    ctx.save(); ctx.translate(cx, ey + 1.2); ctx.scale(1, 0.35);
    ctx.rotate(this.timer * 0.9);
    ctx.strokeStyle = F(this, 'rgba(200,215,255,0.75)'); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
    ctx.restore();
    D.fillRR(ctx, cx - 1.2, ey + 0.4, 2.4, 2.2, 0.9, F(this, '#3c456e'));
    // 气囊
    D.ell(ctx, cx, ey + 5.2, 7.8, 4.4); ctx.fillStyle = bodyGrad(ctx, ex, ey + 1, ex + w, ey + 10, F(this, '#f0f5ff'), F(this, '#a4b0d8'), F(this, '#4a5580')); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 1.0; ctx.stroke();
    // 面板线与高光
    ctx.strokeStyle = F(this, 'rgba(60,74,124,0.55)'); ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(cx - 3, ey + 2.4); ctx.quadraticCurveTo(cx - 4.4, ey + 5.2, cx - 3, ey + 8.2); ctx.moveTo(cx + 3, ey + 2.4); ctx.quadraticCurveTo(cx + 4.4, ey + 5.2, cx + 3, ey + 8.2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - 1.2, ey + 3.2, 4.2, 1.0, -0.1, 0, 6.3); ctx.fillStyle = F(this, 'rgba(255,255,255,0.62)'); ctx.fill();
    // 尾翼
    ctx.beginPath(); ctx.moveTo(cx - d * 6.6, ey + 4.2); ctx.lineTo(cx - d * 10.6, ey + 1.8); ctx.lineTo(cx - d * 9.4, ey + 5.6); ctx.closePath(); ctx.fillStyle = F(this, '#5a6699'); ctx.fill();
    // 吊舱
    D.fillRR(ctx, cx - 3.4, ey + 9.2, 6.8, 3.2, 1.4, F(this, '#2c3358'));
    D.fillRR(ctx, cx - 2.0, ey + 9.8, 4.0, 1.6, 0.8, F(this, '#ffd76a'));
    blinkEye(ctx, cx, ey + 11.4, 0.95, F(this, (this.timer % 74 < 12) ? '#ff6a5a' : '#ffe36a'));
  };

  // 冲锋战车
  C.charger.prototype.draw = function (ctx, cam) {
    const ex = this.x - cam.x, ey = this.y, w = this.w, h = this.h, cx = ex + w / 2, d = this.dir;
    if (cx < -28 || cx > 288) return;
    const dash = this.state === 'dash';
    shadow(ctx, cx, ey + h + 0.2, 7.4);
    if (dash) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(255,190,120,' + (0.5 - i * 0.12) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx - d * (10 + i * 3), ey + 5 + i * 3.4); ctx.lineTo(cx - d * (19 + i * 3), ey + 5 + i * 3.4); ctx.stroke(); }
      ctx.restore();
    }
    // 车轮
    for (const wx of [ex + 4.2, ex + w - 4.2]) {
      D.fillEll(ctx, wx, ey + h - 2.6, 3.1, 3.1, F(this, '#2a1620')); ctx.strokeStyle = F(this, '#9aa2c0'); ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(wx, ey + h - 2.6, 2.2, 0, 6.3); ctx.stroke();
      const ra = this.timer * 0.35;
      ctx.strokeStyle = F(this, '#c9d2f0'); ctx.lineWidth = 0.8; ctx.beginPath();
      for (let k = 0; k < 3; k++) { const a = ra + k * 2.094; ctx.moveTo(wx, ey + h - 2.6); ctx.lineTo(wx + Math.cos(a) * 2.0, ey + h - 2.6 + Math.sin(a) * 2.0); }
      ctx.stroke();
    }
    // 车身
    const g = bodyGrad(ctx, ex, ey + 3, ex + w, ey + h - 2, F(this, '#ffd2a0'), F(this, '#f07c3a'), F(this, '#93340f'));
    D.rr(ctx, ex + 0.6, ey + 4.2, w - 1.2, h - 8.4, 4.2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 1.05; ctx.stroke();
    // 车顶高光
    ctx.beginPath(); ctx.ellipse(cx - 1, ey + 6.2, 4.6, 1.1, -0.08, 0, 6.3); ctx.fillStyle = F(this, 'rgba(255,240,220,0.55)'); ctx.fill();
    // 前撞角
    const hx = d > 0 ? ex + w - 1 : ex + 1, dirX = d;
    ctx.beginPath(); ctx.moveTo(hx, ey + 7.2); ctx.lineTo(hx + dirX * 5.2, ey + 9.6); ctx.lineTo(hx, ey + 12.4); ctx.closePath();
    ctx.fillStyle = F(this, '#e8ecf8'); ctx.fill(); ctx.strokeStyle = OW; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + dirX * 0.6, ey + 8.6); ctx.lineTo(hx + dirX * 3.4, ey + 9.8); ctx.lineTo(hx + dirX * 0.6, ey + 10.0); ctx.closePath(); ctx.fillStyle = F(this, '#ffffff'); ctx.fill();
    // 眼睛/观察窗
    const vx = d > 0 ? cx - 1.8 : cx - 4.0;
    D.fillRR(ctx, vx, ey + 7.2, 5.8, 3.5, 1.5, '#25101c');
    blinkEye(ctx, vx + (d > 0 ? 3.7 : 2.0), ey + 8.9, 1.15, F(this, dash ? '#ff5a4a' : '#ffe14a'));
    // 排气管
    D.fillRR(ctx, d > 0 ? ex - 0.6 : ex + w - 1.8, ey + 3.4, 2.4, 3.2, 1, F(this, '#5a2a16'));
    if (dash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, d > 0 ? ex - 2.5 : ex + w + 2.5, ey + 4.6, 5, '#ffb347', 0.7); ctx.restore(); }
  };
})();
