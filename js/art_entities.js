/* art_entities.js — 高清弹幕 / 掉落物 / 粒子特效（平滑矢量 + 辉光） */
(function () {
  'use strict';
  const RM = window.RM, D = RM.Draw, K = RM.K;

  function orb(ctx, cx, cy, r, core, glowCol, glowR, a) {
    a = a === undefined ? 0.8 : a;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    D.glow(ctx, cx, cy, glowR || r * 3.2, glowCol || core, a);
    ctx.restore();
    D.fillEll(ctx, cx, cy, r, r, glowCol || core);
    D.fillEll(ctx, cx, cy, r * 0.68, r * 0.68, core);
    D.fillEll(ctx, cx - r * 0.24, cy - r * 0.26, r * 0.3, r * 0.3, '#ffffff');
  }
  function ringShape(ctx, r, lw, color, glow) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = color; ctx.lineWidth = lw + 1.6; ctx.globalAlpha *= 0.35;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.3); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = lw * 0.4; ctx.beginPath(); ctx.arc(0, 0, r, -2.4, -0.9); ctx.stroke();
  }
  function saw(ctx, r, color, tooth, t) {
    ctx.save(); ctx.rotate(t * 0.55);
    ctx.beginPath();
    for (let i = 0; i < tooth; i++) {
      const a0 = i / tooth * 6.2832, a1 = (i + 0.5) / tooth * 6.2832, a2 = (i + 1) / tooth * 6.2832;
      ctx.lineTo(Math.cos(a0) * r * 0.82, Math.sin(a0) * r * 0.82);
      ctx.lineTo(Math.cos(a1) * r * 1.12, Math.sin(a1) * r * 1.12);
      ctx.lineTo(Math.cos(a2) * r * 0.82, Math.sin(a2) * r * 0.82);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#fff3d6'); g.addColorStop(0.45, color); g.addColorStop(1, '#5a3a1a');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(20,14,30,0.7)'; ctx.lineWidth = 0.7; ctx.stroke();
    // 中心与旋转孔
    D.fillEll(ctx, 0, 0, r * 0.42, r * 0.42, 'rgba(20,16,36,0.8)');
    D.fillEll(ctx, 0, 0, r * 0.2, r * 0.2, '#fff8e0');
    for (let i = 0; i < 4; i++) { const a = i * 1.5708; D.fillEll(ctx, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.14, r * 0.14, 'rgba(30,20,10,0.65)'); }
    ctx.restore();
    // 旋转残影
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = color; ctx.globalAlpha *= 0.3; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, 0, r * 1.08, t * 0.9, t * 0.9 + 1.7); ctx.stroke(); ctx.restore();
  }
  function missile(ctx, l, wdt, body, accent, flame) {
    ctx.save();
    // 火焰
    ctx.globalCompositeOperation = 'lighter';
    const fl = 3 + Math.random() * 3;
    D.glow(ctx, -l - 2, 0, 6, flame, 0.8);
    ctx.fillStyle = flame;
    ctx.beginPath(); ctx.moveTo(-l + 1, -wdt * 0.6); ctx.lineTo(-l - fl, 0); ctx.lineTo(-l + 1, wdt * 0.6); ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // 尾翼
    D.fillRR(ctx, -l + 0.5, -wdt * 1.25, 3.4, wdt * 0.9, 0.8, accent);
    D.fillRR(ctx, -l + 0.5, wdt * 0.35, 3.4, wdt * 0.9, 0.8, accent);
    // 弹体
    const g = ctx.createLinearGradient(0, -wdt / 2, 0, wdt / 2);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, body); g.addColorStop(1, RM.shade(body, -0.35));
    D.rr(ctx, -l, -wdt / 2, l + wdt * 0.6, wdt, wdt / 2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(10,18,44,0.6)'; ctx.lineWidth = 0.6; ctx.stroke();
    // 弹头
    ctx.beginPath(); ctx.moveTo(l - wdt * 0.3, -wdt / 2); ctx.quadraticCurveTo(l + wdt * 0.8, 0, l - wdt * 0.3, wdt / 2); ctx.closePath(); ctx.fillStyle = accent; ctx.fill();
    D.fillEll(ctx, l * 0.25, 0, 1.05, 1.05, accent);
    ctx.restore();
  }

  RM.Shot.prototype.draw = function (ctx, cam) {
    const x = this.x - cam.x, y = this.y, w = this.w, h = this.h, cx = x + w / 2, cy = y + h / 2, k = this.kind, t = this.timer;
    if (cx < -36 || cx > 292) return;
    const dir = this.dir || 1;

    if (k === 'buster') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.fillRR(ctx, cx - dir * 8.5 - 0.7, cy - 1.1, 6.5, 2.2, 1.1, 'rgba(255,190,80,0.45)');
      D.glow(ctx, cx, cy, 7, '#ffb347', 0.65); ctx.restore();
      orb(ctx, cx, cy, 2.5, '#fff8d0', '#ffd23e', 6, 0.75);
    } else if (k === 'charge1') {
      const pr = 4.2 + Math.sin(t * 0.8) * 0.5;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.fillRR(ctx, cx - dir * 14 - 2, cy - 2.2, 11, 4.4, 2.2, 'rgba(255,200,90,0.42)');
      D.glow(ctx, cx, cy, 15, '#ffb347', 0.75);
      ctx.strokeStyle = 'rgba(255,236,170,0.8)'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.ellipse(cx, cy, pr + 3, (pr + 3) * 0.5, t * 0.3, 0, 6.3); ctx.stroke();
      ctx.restore();
      orb(ctx, cx, cy, pr, '#fffbe6', '#ffcf4a', 10, 0.85);
    } else if (k === 'charge2') {
      const pr = 6.0 + Math.sin(t * 0.7) * 0.6;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      // 尾迹
      for (let i = 1; i <= 3; i++) D.fillRR(ctx, cx - dir * (10 + i * 5) - 2, cy - 2.6 + i * 0.4, 12, 5 - i, 2.2, 'rgba(130,220,255,' + (0.42 - i * 0.1) + ')');
      D.glow(ctx, cx, cy, 22, '#7fe0ff', 0.8);
      ctx.strokeStyle = 'rgba(180,240,255,0.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(cx, cy, pr + 3.5, (pr + 3.5) * 0.45, t * 0.3, 0, 6.3); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, pr + 3.5, (pr + 3.5) * 0.45, -t * 0.24 + 1, 0, 6.3); ctx.stroke();
      for (let i = 0; i < 4; i++) { const a = t * 0.5 + i * 1.57; D.spark(ctx, cx + Math.cos(a) * (pr + 5), cy + Math.sin(a) * (pr + 5), 1.8, '#c9f6ff'); }
      ctx.restore();
      D.fillEll(ctx, cx, cy, pr, pr, '#63d6ff'); D.fillEll(ctx, cx, cy, pr * 0.72, pr * 0.72, '#d9f7ff'); D.fillEll(ctx, cx, cy, pr * 0.42, pr * 0.42, '#ffffff');
    } else if (k === 'pharaoh') {
      const pr = 5.8 + Math.sin(t * 0.5) * 0.4;
      ctx.save(); ctx.translate(cx, cy);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 19, '#ffb347', 0.85); ctx.restore();
      // 旋转光芒
      ctx.save(); ctx.rotate(t * 0.12); ctx.fillStyle = 'rgba(255,224,140,0.85)';
      for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(pr + 1.2, -1.3); ctx.lineTo(pr + 6.5, 0); ctx.lineTo(pr + 1.2, 1.3); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      const g = ctx.createRadialGradient(-1.5, -1.5, 0.5, 0, 0, pr);
      g.addColorStop(0, '#fffbe0'); g.addColorStop(0.45, '#ffd45e'); g.addColorStop(1, '#ff8a2c');
      D.fillEll(ctx, 0, 0, pr, pr, g);
      D.fillEll(ctx, -1.8, -1.8, pr * 0.34, pr * 0.34, 'rgba(255,255,255,0.9)');
      ctx.strokeStyle = 'rgba(255,240,190,0.7)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(0, 0, pr + 1.6, 0, 6.3); ctx.stroke();
      ctx.restore();
    } else if (k === 'ring') {
      ctx.save(); ctx.translate(cx, cy);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 12, '#59d8ff', 0.7); ctx.restore();
      ringShape(ctx, 5.4, 2.1, '#5fdcff');
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let i = 0; i < 3; i++) { const a = t * 0.4 + i * 2.1; D.fillEll(ctx, Math.cos(a) * 5.4, Math.sin(a) * 5.4, 0.8, 0.8, '#ffffff'); }
      ctx.restore();
    } else if (k === 'dust' || k === 'edust') {
      ctx.save(); ctx.translate(cx, cy);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 13, k === 'dust' ? '#ffb347' : '#ff8aa8', 0.55); ctx.restore();
      saw(ctx, 6.4, k === 'dust' ? '#e6b866' : '#ff9ab8', 8, t);
      ctx.restore();
    } else if (k === 'dustbit' || k === 'edustbit') {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.5);
      const col = k === 'dustbit' ? '#ffcf7a' : '#ffb0c8';
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 8, col, 0.65); ctx.restore();
      ctx.beginPath(); ctx.moveTo(0, -3.8); ctx.lineTo(2.8, 0); ctx.lineTo(0, 3.8); ctx.lineTo(-2.8, 0); ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.restore();
    } else if (k === 'dive' || k === 'emissile') {
      const a = Math.atan2(this.vy, this.vx);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, -2, 0, 8, k === 'dive' ? '#6fdcff' : '#ff9a6a', 0.55); ctx.restore();
      missile(ctx, 6.2, 4.3, k === 'dive' ? '#dff0ff' : '#ffe9e0', k === 'dive' ? '#3aa0ff' : '#ff5a4a', k === 'dive' ? '#7fe8ff' : '#ffb347');
      ctx.restore();
    } else if (k === 'drill' || k === 'edrill') {
      const a = Math.atan2(this.vy, this.vx);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 12, k === 'drill' ? '#ffcf6b' : '#ff9a5c', 0.7); ctx.restore();
      // 后部机身
      const bg = ctx.createLinearGradient(0, -3, 0, 3); bg.addColorStop(0, '#e8edf8'); bg.addColorStop(1, '#6a7394');
      D.fillRR(ctx, -9, -2.9, 6.4, 5.8, 2, bg); ctx.strokeStyle = 'rgba(12,18,40,0.65)'; ctx.lineWidth = 0.7; D.rr(ctx, -9, -2.9, 6.4, 5.8, 2); ctx.stroke();
      // 旋转钻头
      ctx.save(); ctx.translate(-1.6, 0); ctx.rotate(t * 0.8);
      for (let i = 0; i < 5; i++) {
        const w0 = 3.2 - i * 0.5;
        ctx.beginPath(); ctx.moveTo(i * 1.65, -w0); ctx.lineTo(i * 1.65 + 1.9, -w0 + 0.3); ctx.lineTo(i * 1.65 + 1.2, w0); ctx.lineTo(i * 1.65 - 0.6, w0 - 0.2); ctx.closePath();
        ctx.fillStyle = i % 2 ? '#ffd23e' : '#f0a13a'; ctx.fill(); ctx.strokeStyle = 'rgba(60,30,6,0.6)'; ctx.lineWidth = 0.45; ctx.stroke();
      }
      ctx.restore();
      D.fillEll(ctx, 7.4, 0, 0.7, 0.7, '#fff3c4');
      ctx.restore();
    } else if (k === 'saberwave') {
      const d = this.dir || 1;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(d, 1);
      const wob = Math.sin(t * 0.8) * 0.06;
      // 外发光
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 20, '#8dff6a', 0.7); ctx.restore();
      // 拖尾残影
      for (let i = 1; i <= 2; i++) {
        ctx.save(); ctx.translate(-i * 6.5, i * 1.2); ctx.rotate(-0.1 * i); ctx.globalAlpha *= (0.34 - i * 0.1);
        ctx.strokeStyle = '#8dff6a'; ctx.lineWidth = 4.6 - i * 1.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(-3, 0, 11.5 - i * 1.2, -1.05 + wob, 1.05 + wob); ctx.stroke();
        ctx.restore();
      }
      // 主刃光（大月牙）
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#0c2a1c'; ctx.lineWidth = 7.6;
      ctx.beginPath(); ctx.arc(-3, 0, 11.5, -1.05 + wob, 1.05 + wob); ctx.stroke();
      const g = ctx.createLinearGradient(-12, -12, 10, 12);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#c9ff9a'); g.addColorStop(0.78, '#7dff5a'); g.addColorStop(1, '#22b86a');
      ctx.strokeStyle = g; ctx.lineWidth = 5.0;
      ctx.beginPath(); ctx.arc(-3, 0, 11.5, -1.05 + wob, 1.05 + wob); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-3, 0, 11.5, -0.9 + wob, 0.9 + wob); ctx.stroke();
      ctx.strokeStyle = 'rgba(200,255,170,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(-1.4, 0, 7.2, -0.8 + wob, 0.8 + wob); ctx.stroke();
      D.spark(ctx, 7.6, 0, 2.6, '#ffffff');
      ctx.restore();
    } else if (k === 'ebullet') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx, cy, 8, '#ff5aa8', 0.8); ctx.restore();
      D.fillEll(ctx, cx, cy, 3.2, 3.2, '#b8307e'); D.fillEll(ctx, cx, cy, 2.1, 2.1, '#ff8fd0'); D.fillEll(ctx, cx - 0.7, cy - 0.8, 0.7, 0.7, '#ffffff');
    } else if (k === 'ebig') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx, cy, 12, '#a05cff', 0.8); ctx.restore();
      D.fillEll(ctx, cx, cy, 4.4, 4.4, '#6a2fc0'); D.fillEll(ctx, cx, cy, 3.0, 3.0, '#c99aff'); D.fillEll(ctx, cx - 0.9, cy - 1.0, 1.1, 1.1, '#ffffff');
    } else if (k === 'ering') {
      ctx.save(); ctx.translate(cx, cy);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 13, '#ff5ad0', 0.7); ctx.restore();
      ringShape(ctx, 5.5, 2.2, '#ff6bd6');
      ctx.restore();
    } else if (k === 'ebomb') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx, cy, 9, (t % 6 < 3) ? '#ff7a3c' : '#ffd23e', 0.75); ctx.restore();
      const g = ctx.createRadialGradient(cx - 1.4, cy - 1.6, 0.4, cx, cy, 4.2);
      g.addColorStop(0, '#6a6a86'); g.addColorStop(0.5, '#2c2c40'); g.addColorStop(1, '#101018');
      D.fillEll(ctx, cx, cy, 4.1, 4.1, g);
      D.fillEll(ctx, cx - 1.5, cy - 1.6, 0.9, 0.9, 'rgba(255,255,255,0.55)');
      ctx.strokeStyle = '#8a8fa8'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(cx, cy - 3.6); ctx.quadraticCurveTo(cx + 1.6, cy - 5.8, cx + 2.8, cy - 5); ctx.stroke();
      D.fillEll(ctx, cx + 2.9, cy - 5, 1.3, 1.3, (t % 5 < 2) ? '#fff3c4' : '#ff8a3c');
    } else if (k === 'edrop') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx, cy, 7, '#6fd8ff', 0.55); ctx.restore();
      const g = ctx.createLinearGradient(0, y - 1, 0, y + h + 2);
      g.addColorStop(0, '#e8fbff'); g.addColorStop(0.5, '#7fe0ff'); g.addColorStop(1, '#3aa6e8');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(cx, y - 1.6); ctx.quadraticCurveTo(cx + 2.7, cy + 0.5, cx, y + h + 1.4); ctx.quadraticCurveTo(cx - 2.7, cy + 0.5, cx, y - 1.6); ctx.closePath(); ctx.fill();
      D.fillEll(ctx, cx - 0.6, cy - 1, 0.55, 1.3, 'rgba(255,255,255,0.85)');
    } else if (k === 'esun') {
      ctx.save(); ctx.translate(cx, cy);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 15, '#ff9a3c', 0.8); ctx.restore();
      ctx.save(); ctx.rotate(t * 0.15); ctx.fillStyle = 'rgba(255,196,90,0.85)';
      for (let i = 0; i < 8; i++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(5.6, -1); ctx.lineTo(9.2, 0); ctx.lineTo(5.6, 1); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      D.fillEll(ctx, 0, 0, 5.0, 5.0, '#ff8a2c'); D.fillEll(ctx, 0, 0, 3.8, 3.8, '#ffd45e'); D.fillEll(ctx, -1.2, -1.2, 1.5, 1.5, '#fff7d6');
      ctx.restore();
    } else if (k === 'ebone') {
      const a = Math.atan2(this.vy, this.vx);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 0, 0, 9, '#c9b3ff', 0.55); ctx.restore();
      const g = ctx.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#b9a5dc');
      D.fillRR(ctx, -4.6, -1.7, 9.2, 3.4, 1.7, g);
      D.fillEll(ctx, -4.2, -1.8, 1.7, 1.7, g); D.fillEll(ctx, -4.2, 1.8, 1.7, 1.7, g);
      D.fillEll(ctx, 4.2, -1.8, 1.7, 1.7, g); D.fillEll(ctx, 4.2, 1.8, 1.7, 1.7, g);
      ctx.restore();
    } else {
      orb(ctx, cx, cy, 3, '#ffffff', this.color || '#ffd23e', 8, 0.7);
    }
  };

  // ---------- 掉落物 ----------
  RM.Pickup.prototype.draw = function (ctx, cam) {
    const cx = this.x + 6 - cam.x, bob = Math.sin(this.timer * 0.09) * 1.4, cy = this.y + 6 + bob;
    if (cx < -28 || cx > 284) return;
    const kind = this.kind;
    ctx.save();
    if (this.life < 150 && Math.floor(this.timer / 4) % 2 === 0) ctx.globalAlpha = 0.35;
    const glowCol = kind === 'weapon' ? '#ffd23e' : (kind === 'life' ? '#8fe8ff' : (kind === 'big' ? '#6fe8a8' : '#59c8ff'));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    D.glow(ctx, cx, cy, 14 + Math.sin(this.timer * 0.12) * 1.4, glowCol, 0.5);
    ctx.restore();
    if (kind === 'small' || kind === 'big') {
      const big = kind === 'big', rx = big ? 5.2 : 4.2, ry = big ? 6.4 : 5.4;
      // 胶囊玻璃体
      const g = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
      g.addColorStop(0, big ? '#d6f8ff' : '#a9e6ff'); g.addColorStop(0.45, big ? '#42c0ff' : '#2f8cff'); g.addColorStop(1, '#123f9c');
      D.ell(ctx, cx, cy, rx, ry); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(8,20,52,0.85)'; ctx.lineWidth = 1.05; ctx.stroke();
      // 顶部瓶盖
      D.fillRR(ctx, cx - rx * 0.62, cy - ry - 1.7, rx * 1.24, 2.6, 1.2, '#dff3ff'); ctx.strokeStyle = 'rgba(8,20,52,0.8)'; ctx.lineWidth = 0.8; D.rr(ctx, cx - rx * 0.62, cy - ry - 1.7, rx * 1.24, 2.6, 1.2); ctx.stroke();
      // 玻璃高光
      ctx.beginPath(); ctx.ellipse(cx - rx * 0.42, cy - ry * 0.35, rx * 0.24, ry * 0.46, -0.35, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fill();
      // 十字
      D.fillRR(ctx, cx - 0.95, cy - ry * 0.55, 1.9, ry * 1.1, 0.9, '#ffffff');
      D.fillRR(ctx, cx - rx * 0.55, cy - 0.95, rx * 1.1, 1.9, 0.9, '#ffffff');
      if (big) { D.glow(ctx, cx, cy, 11, '#8fffc0', 0.35); D.spark(ctx, cx + rx + 1.6, cy - ry + 0.5, 2.2, '#ffffff'); }
    } else if (kind === 'weapon') {
      // 能量电池
      const g = ctx.createLinearGradient(cx - 5, cy - 7, cx + 5, cy + 7);
      g.addColorStop(0, '#fff3b0'); g.addColorStop(0.4, '#ffd23e'); g.addColorStop(1, '#a86a12');
      D.rr(ctx, cx - 5.2, cy - 6.2, 10.4, 12.6, 2.4); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(60,32,0,0.85)'; ctx.lineWidth = 1.05; ctx.stroke();
      D.fillRR(ctx, cx - 2.8, cy - 8.2, 5.6, 2.6, 1.1, '#f4f6ff'); D.strokeRR(ctx, cx - 2.8, cy - 8.2, 5.6, 2.6, 1.1, 'rgba(40,40,60,0.8)', 0.8);
      D.fillRR(ctx, cx - 3.8, cy - 5.2, 1.5, 8.6, 0.7, 'rgba(255,255,255,0.55)');
      // 闪电标记
      ctx.beginPath(); ctx.moveTo(cx + 0.8, cy - 3.8); ctx.lineTo(cx - 2.0, cy + 0.5); ctx.lineTo(cx - 0.2, cy + 0.5); ctx.lineTo(cx - 1.0, cy + 3.8); ctx.lineTo(cx + 2.2, cy - 0.6); ctx.lineTo(cx + 0.4, cy - 0.6); ctx.closePath();
      ctx.fillStyle = '#5a3600'; ctx.fill();
      D.spark(ctx, cx + 6, cy - 6, 2.0, '#fff6c9');
    } else if (kind === 'life') {
      // 洛克人小头盔
      const g = ctx.createLinearGradient(cx - 6, cy - 6, cx + 6, cy + 6);
      g.addColorStop(0, '#9fe0ff'); g.addColorStop(0.45, '#3f8bff'); g.addColorStop(1, '#16358f');
      ctx.beginPath(); ctx.arc(cx, cy - 0.6, 5.6, Math.PI * 0.98, Math.PI * 2.02); ctx.quadraticCurveTo(cx + 6.2, cy + 3.2, cx + 4.4, cy + 4.6); ctx.lineTo(cx - 4.4, cy + 4.6); ctx.quadraticCurveTo(cx - 6.2, cy + 3.2, cx - 5.6, cy - 0.6); ctx.closePath();
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(7,18,51,0.9)'; ctx.lineWidth = 1.05; ctx.stroke();
      // 脸
      D.fillRR(ctx, cx - 2.9, cy + 0.4, 6.2, 4.2, 1.8, '#ffd7ad');
      D.fillEll(ctx, cx + 0.6, cy + 2.2, 1.1, 1.5, '#10265e'); D.fillEll(ctx, cx + 0.3, cy + 1.8, 0.45, 0.5, '#ffffff');
      // 宝石
      D.fillEll(ctx, cx - 0.8, cy - 3.2, 1.2, 1.5, '#86f4ff');
      D.fillRR(ctx, cx - 5.2, cy + 3.6, 10.4, 2.2, 1.1, '#2f6bff');
      D.spark(ctx, cx + 5.6, cy - 5.2, 2.1, '#ffffff');
    }
    ctx.restore();
  };

  // ---------- 粒子（加法混合辉光） ----------
  RM.Particles.draw = function (ctx, cam, arr) {
    if (!arr || !arr.length) return;
    ctx.save();
    for (let i = 0; i < arr.length; i++) {
      const p = arr[i], x = p.x - cam.x, y = p.y, a = Math.max(0, p.life / p.max);
      if (x < -40 || x > 296) continue;
      if (p.shape === 'ring') {
        const r = Math.max(1.5, p.size * (1.25 - a * 0.7));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a * 1.2);
        ctx.strokeStyle = p.color; ctx.lineWidth = 1.4 + a * 1.6;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      } else if (p.shape === 'circle') {
        const r = Math.max(0.6, p.size * (0.55 + a * 0.9));
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a * 1.5);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, p.color); g.addColorStop(1, RM.rgba(p.color, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, a * 1.4);
        const s = Math.max(0.8, p.size * (0.6 + a * 0.6));
        D.fillRR(ctx, x - s, y - s * 0.5, s * 2, s, s * 0.5, p.color);
        ctx.restore();
      }
    }
    ctx.restore();
  };
})();
