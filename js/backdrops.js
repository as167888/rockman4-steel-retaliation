/* backdrops.js — 9 套高清主题背景（平滑渐变、辉光、多层视差与动态元素） */
(function () {
  'use strict';
  const RM = window.RM;
  const D = RM.Draw, K = RM.K;
  const W = 256, H = 240;

  function wrap(v, m) { return ((v % m) + m) % m; }
  function grad(ctx, stops) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function poly(ctx, pts, fill) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function stars(ctx, t, seed, n, ymax, color) {
    const rnd = RM.rng(seed);
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * (ymax || 140), ph = rnd() * 6.28, s = rnd() > 0.8 ? 0.7 : 0.42;
      ctx.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(t * 1.3 + ph));
      ctx.fillStyle = color || '#e8f2ff';
      ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function softCloud(ctx, x, y, s, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha;
    D.fillEll(ctx, x, y, 26 * s, 8 * s, color);
    D.fillEll(ctx, x + 16 * s, y - 4 * s, 18 * s, 9 * s, color);
    D.fillEll(ctx, x - 16 * s, y - 2 * s, 16 * s, 7 * s, color);
    ctx.restore();
  }
  function bottomFog(ctx, color, a) {
    const g = ctx.createLinearGradient(0, 176, 0, H);
    g.addColorStop(0, RM.rgba(color, 0));
    g.addColorStop(1, RM.rgba(color, a));
    ctx.fillStyle = g; ctx.fillRect(0, 176, W, 64);
  }

  const BG = RM.Backdrops = {};

  // ============ 青蛙人：雨水处理厂 ============
  BG.toad = function (ctx, t, cam) {
    grad(ctx, [[0, '#03111b'], [0.45, '#0a2b38'], [0.8, '#124753'], [1, '#0b3038']]);
    // 月光与光晕
    D.glow(ctx, 204, 42, 78, '#a9e8ff', 0.30);
    D.fillEll(ctx, 204, 42, 17, 17, '#dff6ff');
    ctx.fillStyle = 'rgba(140,200,225,0.5)';
    ctx.beginPath(); ctx.arc(200, 38, 3.2, 0, 6.3); ctx.arc(210, 46, 2.2, 0, 6.3); ctx.arc(206, 34, 1.4, 0, 6.3); ctx.fill();
    // 云层
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 92 - t * 5 - cam * 0.04, 400) - 70;
      softCloud(ctx, x, 52 + (i % 2) * 16, 1.35, '#123c4a', 0.65);
    }
    // 远景处理罐
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 112 - cam * 0.1, 448) - 70;
      const g = ctx.createLinearGradient(x, 0, x + 72, 0);
      g.addColorStop(0, '#2a7f86'); g.addColorStop(0.25, '#12424c'); g.addColorStop(1, '#071e26');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, 240); ctx.lineTo(x, 132); ctx.arc(x + 36, 132, 36, Math.PI, 0); ctx.lineTo(x + 72, 240); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(140,235,235,0.18)'; ctx.fillRect(x + 5, 100, 4, 120);
      ctx.fillStyle = '#061a21'; ctx.fillRect(x, 140, 72, 5); ctx.fillRect(x, 184, 72, 4);
      for (let k = 0; k < 3; k++) { D.glow(ctx, x + 16 + k * 20, 164, 9, (k + i) % 2 ? '#ffd86b' : '#7ff0e0', 0.35); ctx.fillStyle = (k + i) % 2 ? '#ffe6a0' : '#b8fff2'; ctx.beginPath(); ctx.arc(x + 16 + k * 20, 164, 2.2, 0, 6.3); ctx.fill(); }
      ctx.strokeStyle = 'rgba(120,220,220,0.22)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x + 14, 96); ctx.lineTo(x + 14, 70); ctx.moveTo(x + 58, 96); ctx.lineTo(x + 58, 70); ctx.stroke();
    }
    // 中层管道
    for (let i = 0; i < 3; i++) {
      const x = wrap(i * 186 - cam * 0.3, 548) - 96;
      const g = ctx.createLinearGradient(0, 74, 0, 88);
      g.addColorStop(0, '#2b6b72'); g.addColorStop(0.35, '#164048'); g.addColorStop(1, '#081f26');
      D.fillRR(ctx, x, 74, 126, 12, 6, g);
      D.fillRR(ctx, x, 74.6, 126, 2.2, 1.1, 'rgba(160,240,235,0.35)');
      for (const jx of [x + 20, x + 102]) { D.fillRR(ctx, jx - 4, 72, 8, 16, 2, '#1d545c'); D.fillRR(ctx, jx - 4, 72.5, 8, 1.8, 0.9, 'rgba(170,245,240,0.45)'); }
      // 阀门轮
      ctx.strokeStyle = '#4b9aa0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 62, 68, 5.5, 0, 6.3); ctx.moveTo(x + 56.5, 68); ctx.lineTo(x + 67.5, 68); ctx.moveTo(x + 62, 62.5); ctx.lineTo(x + 62, 73.5); ctx.stroke();
      ctx.fillStyle = '#123b44'; ctx.fillRect(x + 16, 86, 5, 26); ctx.fillRect(x + 104, 86, 5, 26);
      // 滴水
      const d = wrap(t * 46 + i * 31, 78);
      if (d < 46) { ctx.fillStyle = 'rgba(150,235,245,0.75)'; D.fillRR(ctx, x + 17.4, 114 + d * 1.9, 2.2, 5.5, 1.1, 'rgba(150,235,245,0.75)'); D.fillRR(ctx, x + 105.4, 114 + wrap(d + 23, 78) * 1.9, 2.2, 5.5, 1.1, 'rgba(150,235,245,0.75)'); }
    }
    // 细雨（两层）
    ctx.lineCap = 'round';
    for (let layer = 0; layer < 2; layer++) {
      const rnd = RM.rng(11 + layer * 7); const n = layer ? 54 : 72;
      ctx.strokeStyle = layer ? 'rgba(190,240,255,0.42)' : 'rgba(140,215,235,0.28)';
      ctx.lineWidth = layer ? 0.9 : 0.6;
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const bx = rnd() * 290, sp = 190 + rnd() * 150, len = 7 + rnd() * 8;
        const x = wrap(bx - t * sp * 0.3, 290) - 16, y = wrap(rnd() * 260 + t * sp * 1.15, 262) - 10;
        ctx.moveTo(x, y); ctx.lineTo(x - len * 0.16, y + len);
      }
      ctx.stroke();
    }
    bottomFog(ctx, '#5fd8d8', 0.16);
  };

  // ============ 闪光人：电力工厂 ============
  BG.bright = function (ctx, t, cam) {
    grad(ctx, [[0, '#05051a'], [0.5, '#141138'], [1, '#211748']]);
    // 远处辉光
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    D.glow(ctx, 196, 92, 90, '#ffd23e', 0.10 + pulse * 0.05);
    D.glow(ctx, 48, 140, 70, '#59c8ff', 0.08);
    // 远层厂房剪影
    const rnd = RM.rng(21);
    for (let i = 0; i < 10; i++) {
      const bx = wrap(i * 44 - cam * 0.08, 440) - 70, bw = 30 + rnd() * 22, bh = 46 + rnd() * 70;
      const g = ctx.createLinearGradient(0, 160 - bh, 0, 240);
      g.addColorStop(0, '#1a1d4a'); g.addColorStop(1, '#0a0c24');
      ctx.fillStyle = g; ctx.fillRect(bx, 164 - bh, bw, bh + 80);
      ctx.fillStyle = 'rgba(120,150,255,0.16)'; ctx.fillRect(bx, 164 - bh, bw, 1.4);
      for (let wy = 0; wy < 5; wy++) for (let wx = 0; wx < 3; wx++) {
        const on = ((i * 7 + wy * 3 + wx * 5 + Math.floor(t * 1.6 + i)) % 6) !== 0;
        if (on) { const lit = (i + wy + wx) % 3 === 0; ctx.fillStyle = lit ? 'rgba(255,225,110,0.9)' : 'rgba(110,200,255,0.7)'; ctx.fillRect(bx + 5 + wx * 8, 164 - bh + 8 + wy * 12, 4, 6); }
      }
      if (i % 3 === 0) { ctx.fillStyle = '#141638'; ctx.fillRect(bx + bw - 8, 164 - bh - 24, 5, 24); D.glow(ctx, bx + bw - 5.5, 164 - bh - 25, 5, '#ff5a6a', 0.6); ctx.fillStyle = '#ff9aa8'; ctx.beginPath(); ctx.arc(bx + bw - 5.5, 164 - bh - 25, 1.3, 0, 6.3); ctx.fill(); }
    }
    // 输电塔
    for (let i = 0; i < 2; i++) {
      const x = wrap(i * 190 + 40 - cam * 0.2, 420) - 60;
      ctx.strokeStyle = 'rgba(22,26,66,0.95)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 9, 176); ctx.lineTo(x, 70); ctx.lineTo(x + 9, 176); ctx.moveTo(x - 6, 130); ctx.lineTo(x + 6, 130); ctx.moveTo(x - 3.5, 100); ctx.lineTo(x + 3.5, 100); ctx.stroke();
      ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 14, 86); ctx.lineTo(x, 78); ctx.lineTo(x + 14, 86); ctx.stroke();
      D.glow(ctx, x - 14, 86, 4, '#ffd84a', 0.6); D.glow(ctx, x + 14, 86, 4, '#ffd84a', 0.6);
    }
    // 空中电线
    ctx.strokeStyle = 'rgba(60,74,140,0.55)'; ctx.lineWidth = 0.8;
    for (let k = 0; k < 3; k++) {
      const y0 = 46 + k * 9; ctx.beginPath(); ctx.moveTo(0, y0);
      for (let x = 0; x <= 256; x += 32) ctx.quadraticCurveTo(x + 8, y0 + 11 + k * 2, x + 16, y0);
      ctx.stroke();
    }
    // 霓虹灯管
    for (let i = 0; i < 3; i++) {
      const x = wrap(i * 120 + 24 - cam * 0.35, 380) - 50;
      D.glow(ctx, x + 20, 200, 34, i % 2 ? '#59c8ff' : '#ffd23e', 0.22);
      D.fillRR(ctx, x, 198, 40, 2.4, 1.2, i % 2 ? '#9fe8ff' : '#ffe680');
    }
    // 电火花
    const sp = Math.sin(t * 3.1) * Math.sin(t * 1.7 + 1);
    if (sp > 0.5) {
      const bx = 40 + wrap(Math.floor(t * 1.3) * 53, 176);
      ctx.save(); ctx.shadowColor = '#ffe36a'; ctx.shadowBlur = 10 * K;
      ctx.strokeStyle = 'rgba(255,240,150,0.95)'; ctx.lineWidth = 1.3; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(bx, 54); ctx.lineTo(bx + 6, 66); ctx.lineTo(bx - 2, 73); ctx.lineTo(bx + 7, 86); ctx.lineTo(bx + 1, 95); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,232,120,0.05)'; ctx.fillRect(0, 0, W, H);
    }
    // 漂浮光尘（向上）
    for (let i = 0; i < 18; i++) {
      const x = wrap(i * 47 + Math.sin(t * 0.7 + i) * 10 - cam * 0.5, 272) - 8;
      const y = wrap(i * 37 - t * (8 + (i % 4) * 4), 250);
      D.glow(ctx, x, y, 4, i % 2 ? '#ffe36a' : '#7fd8ff', 0.5);
    }
    bottomFog(ctx, '#3a2f88', 0.25);
  };

  // ============ 法老人：沙漠金字塔 ============
  BG.pharaoh = function (ctx, t, cam) {
    grad(ctx, [[0, '#1a103f'], [0.34, '#4b2060'], [0.6, '#b8435a'], [0.8, '#f08b45'], [1, '#f9b355']]);
    stars(ctx, t, 31, 34, 84, '#ffe9c9');
    // 落日
    const sx = 190, sy = 118;
    D.glow(ctx, sx, sy, 96, '#ffb347', 0.42);
    D.glow(ctx, sx, sy, 56, '#ffe08a', 0.42);
    D.ell(ctx, sx, sy, 29, 29); ctx.fillStyle = D.lin(ctx, sx - 29, sy - 29, sx + 29, sy + 29, [[0, '#fff3c4'], [0.55, '#ffcf6b'], [1, '#ff9a3c']]); ctx.fill();
    // 太阳上的薄云
    ctx.save(); ctx.globalAlpha = 0.32; D.fillRR(ctx, sx - 38, sy + 7, 76, 2.4, 1.2, '#a8405a'); D.fillRR(ctx, sx - 30, sy + 15, 60, 3.4, 1.7, '#8a3555'); D.fillRR(ctx, sx - 22, sy - 3, 44, 1.6, 0.8, '#ffd9a0'); ctx.restore();
    // 金字塔群
    for (let i = 0; i < 4; i++) {
      const px = wrap(i * 138 + 18 - cam * 0.07, 470) - 100;
      const w = i % 2 ? 72 : 96, h = i % 2 ? 54 : 72, base = 206;
      // 亮面
      ctx.beginPath(); ctx.moveTo(px, base); ctx.lineTo(px + w * 0.45, base - h); ctx.lineTo(px, base); ctx.closePath();
      ctx.fillStyle = D.lin(ctx, px, base - h, px + w * 0.45, base, [[0, '#ffbe72'], [1, '#b0585a']]); ctx.fill();
      // 暗面
      ctx.beginPath(); ctx.moveTo(px + w * 0.45, base - h); ctx.lineTo(px + w, base); ctx.lineTo(px, base); ctx.closePath();
      ctx.fillStyle = D.lin(ctx, px + w * 0.45, base - h, px, base, [[0, '#6a3560'], [1, '#35204a']]); ctx.fill();
      // 水平砖纹（亮面）
      ctx.save(); ctx.beginPath(); ctx.moveTo(px, base); ctx.lineTo(px + w * 0.45, base - h); ctx.lineTo(px + w * 0.45, base); ctx.closePath(); ctx.clip();
      ctx.strokeStyle = 'rgba(255,220,160,0.22)'; ctx.lineWidth = 0.7;
      for (let k = 1; k < 7; k++) { const yy = base - (h * k) / 7; ctx.beginPath(); ctx.moveTo(px, yy); ctx.lineTo(px + w * 0.45, yy); ctx.stroke(); }
      ctx.restore();
    }
    // 沙丘
    function dune(yBase, amp, phase, col1, col2, k) {
      const g = ctx.createLinearGradient(0, yBase - amp, 0, H);
      g.addColorStop(0, col1); g.addColorStop(1, col2);
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) {
        const wx = x + cam * k;
        ctx.lineTo(x, yBase + Math.sin(wx * 0.03 + phase) * amp + Math.sin(wx * 0.075 + phase * 2) * amp * 0.35);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    }
    dune(212, 7, 0.8, '#c25a5e', '#6a2c52', 0.16);
    dune(222, 8, 2.4, '#7a3358', '#3e1c46', 0.3);
    dune(232, 6, 4.2, '#3c1a40', '#1f0e2c', 0.5);
    // 风沙
    ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = wrap(i * 61 - t * (36 + (i % 5) * 16) - cam * 0.6, 286) - 12;
      const y = 128 + wrap(i * 37 + Math.sin(t * 0.9 + i) * 8, 104);
      ctx.strokeStyle = 'rgba(255,225,170,' + (0.22 + (i % 3) * 0.1) + ')'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 4 + (i % 3), y - 0.4); ctx.stroke();
    }
    bottomFog(ctx, '#ffcf8a', 0.16);
  };

  // ============ 圆环人：圆环游乐场 ============
  BG.ring = function (ctx, t, cam) {
    grad(ctx, [[0, '#0c0826'], [0.5, '#221043'], [1, '#3a1658']]);
    stars(ctx, t, 41, 46, 130, '#f4e6ff');
    // 马戏棚顶（条纹布幔）
    for (let i = 0; i < 15; i++) {
      const x = i * 20 - wrap(cam * 0.08, 20) - 10;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 20, 0); ctx.lineTo(x + 28, 32); ctx.lineTo(x + 8, 38); ctx.lineTo(x - 4, 30); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#5d2274' : '#3d1658'; ctx.fill();
    }
    const g = ctx.createLinearGradient(0, 34, 0, 46);
    g.addColorStop(0, '#7a2f96'); g.addColorStop(1, '#2a1046');
    ctx.fillStyle = g; ctx.fillRect(0, 34, W, 12);
    // 彩灯串
    for (let i = 0; i < 18; i++) {
      const x = i * 15 + 3, y = 39 + Math.sin(i * 1.1) * 1.6;
      const on = (Math.floor(t * 4 + i) % 3) !== 0;
      const col = i % 3 === 0 ? '#ffe14a' : (i % 3 === 1 ? '#ff7fb5' : '#7fe0ff');
      D.glow(ctx, x, y, 6.5, col, on ? 0.75 : 0.15);
      ctx.fillStyle = on ? col : '#5a3a70'; ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 6.3); ctx.fill();
    }
    // 摩天轮
    const wx = 198 - cam * 0.07 % 60, wy = 132, R = 60;
    D.glow(ctx, wx, wy, 90, '#ff7fb5', 0.10);
    ctx.strokeStyle = 'rgba(150,100,220,0.55)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(wx, wy, R, 0, 6.3); ctx.stroke();
    ctx.strokeStyle = 'rgba(110,70,190,0.45)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(wx, wy, R - 11, 0, 6.3); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + t * 0.12;
      const px = wx + Math.cos(a) * R, py = wy + Math.sin(a) * R;
      ctx.strokeStyle = 'rgba(120,80,200,0.38)'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(px, py); ctx.stroke();
      const cols = ['#ff5c96', '#59c8ff', '#ffd23e', '#67e0a0'];
      const c = cols[i % 4];
      D.glow(ctx, px, py + 4, 9, c, 0.4);
      D.fillRR(ctx, px - 5, py, 10, 8.5, 2.4, '#1b0d30');
      D.fillRR(ctx, px - 4.2, py + 0.8, 8.4, 7, 1.8, c);
      D.fillRR(ctx, px - 2.8, py + 2.2, 5.6, 2.6, 1, 'rgba(20,10,40,0.55)');
    }
    // 支架
    ctx.strokeStyle = '#3a1c5c'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wx - 26, 240); ctx.lineTo(wx, wy); ctx.lineTo(wx + 26, 240); ctx.stroke();
    ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(wx - 13, 202); ctx.lineTo(wx + 13, 202); ctx.stroke();
    D.glow(ctx, wx, wy, 14, '#ffe14a', 0.7); D.fillEll(ctx, wx, wy, 4.5, 4.5, '#ffe36a'); D.fillEll(ctx, wx - 1, wy - 1, 1.6, 1.6, '#fff8d0');
    // 聚光灯束
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) {
      const a = Math.sin(t * 0.5 + i * 2.4) * 0.5 + 0.35;
      const ox = i ? 250 : 6, oy = 236;
      const len = 190, spread = 0.16;
      const lg = ctx.createLinearGradient(ox, oy, ox + Math.cos(a) * len, oy - Math.sin(a) * len);
      lg.addColorStop(0, 'rgba(255,220,255,0.18)'); lg.addColorStop(1, 'rgba(255,220,255,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a - spread) * len, oy - Math.sin(a - spread) * len);
      ctx.lineTo(ox + Math.cos(a + spread) * len, oy - Math.sin(a + spread) * len);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 彩纸屑
    const cols = ['#ff6b9d', '#ffe14a', '#59c8ff', '#7dffb0', '#ff9f4a', '#c99bff'];
    for (let i = 0; i < 34; i++) {
      const x = wrap(i * 71 + Math.sin(t * 1.3 + i) * 15 - cam * 0.5, 276) - 10;
      const y = wrap(i * 43 + t * (22 + (i % 4) * 9), 252) - 6;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (1 + (i % 3) * 0.4) + i); ctx.globalAlpha = 0.85;
      D.fillRR(ctx, -1.6, -0.9, 3.2, 1.8, 0.7, cols[i % cols.length]); ctx.restore();
    }
    bottomFog(ctx, '#ff7fb5', 0.12);
  };

  // ============ 尘埃人：垃圾处理厂 ============
  BG.dust = function (ctx, t, cam) {
    grad(ctx, [[0, '#1a110b'], [0.45, '#3a2418'], [0.78, '#6b4526'], [1, '#4a2e1a']]);
    // 朦胧落日
    D.glow(ctx, 92, 142, 110, '#ffb45e', 0.30);
    D.fillEll(ctx, 92, 142, 20, 20, 'rgba(255,214,150,0.85)');
    // 烟雾云
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 82 - t * 5 - cam * 0.04, 420) - 80;
      const y = 36 + (i % 3) * 22;
      softCloud(ctx, x, y, 1.6 + (i % 2) * 0.5, i % 2 ? '#2c1e14' : '#3a2718', 0.6);
      softCloud(ctx, x + 14, y + 2, 1.1, 'rgba(255,180,110,0.22)', 0.5);
    }
    // 远景垃圾山
    function heap(base, amp, col, par, seed, detail) {
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) {
        const wx = x + cam * par;
        const y = base - Math.abs(Math.sin(wx * 0.021 + seed)) * amp - Math.sin(wx * 0.09 + seed) * 4;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      if (detail) {
        const rnd = RM.rng(detail);
        for (let i = 0; i < 22; i++) {
          const x = wrap(rnd() * 430 - cam * par, 276) - 10, y = base - 6 - rnd() * amp * 0.45, s = 3 + rnd() * 5;
          ctx.save(); ctx.translate(x, y); ctx.rotate((rnd() - 0.5) * 0.5);
          ctx.fillStyle = i % 3 === 0 ? '#5a4028' : (i % 3 === 1 ? '#452f1e' : '#33231a'); ctx.fillRect(-s / 2, -s / 2, s, s * 0.74);
          ctx.fillStyle = 'rgba(255,180,110,0.18)'; ctx.fillRect(-s / 2, -s / 2, s, 0.8);
          ctx.restore();
        }
      }
    }
    heap(196, 26, '#4a3420', 0.14, 0.4, 0);
    heap(206, 24, '#33251a', 0.26, 2.1, 51);
    heap(220, 16, '#221710', 0.42, 4.3, 71);
    // 吊车
    const cx = wrap(118 - cam * 0.22, 520) - 90;
    ctx.fillStyle = '#1b120c'; ctx.fillRect(cx, 52, 5, 150);
    D.fillRR(ctx, cx - 2, 50, 84, 5, 2, '#1b120c');
    ctx.strokeStyle = '#1b120c'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx + 2, 54); ctx.lineTo(cx + 40, 72); ctx.moveTo(cx + 5, 54); ctx.lineTo(cx + 82, 52); ctx.stroke();
    const sw = Math.sin(t * 0.8) * 5;
    ctx.strokeStyle = '#3a2a1a'; ctx.beginPath(); ctx.moveTo(cx + 52, 55); ctx.lineTo(cx + 52 + sw, 110); ctx.stroke();
    D.fillRR(ctx, cx + 44 + sw, 110, 16, 10, 3, '#3a2a1a');
    D.glow(ctx, cx + 52 + sw, 120, 14, '#ffb347', 0.5);
    // 飞纸与火星
    for (let i = 0; i < 24; i++) {
      const x = wrap(i * 59 - t * (20 + (i % 3) * 8) - cam * 0.5, 284) - 9;
      const y = 64 + wrap(i * 47 + Math.sin(t * 2 + i) * 14, 134);
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2 + i) * 0.6 + i); ctx.globalAlpha = 0.7;
      D.fillRR(ctx, -1.8, -1, 3.6, 2.2, 0.5, i % 3 === 0 ? '#d9c4a0' : '#a8906c'); ctx.restore();
    }
    for (let i = 0; i < 16; i++) {
      const x = wrap(i * 67 + Math.sin(t * 0.7 + i) * 18 - cam * 0.4, 270), y = wrap(238 - t * (12 + (i % 4) * 6) - i * 13, 230);
      D.glow(ctx, x, y, 5, i % 2 ? '#ffb347' : '#ff7a3c', 0.55);
    }
    bottomFog(ctx, '#c78a4a', 0.14);
  };

  // ============ 潜水人：海底基地 ============
  BG.dive = function (ctx, t, cam) {
    grad(ctx, [[0, '#02142c'], [0.5, '#07315b'], [1, '#0d5680']]);
    // 水面光柱
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 66 - cam * 0.05 + Math.sin(t * 0.2 + i) * 6, 400) - 60;
      const w1 = 18 + (i % 3) * 6;
      const g = ctx.createLinearGradient(0, 0, 0, 230);
      g.addColorStop(0, 'rgba(130,220,255,0.16)'); g.addColorStop(1, 'rgba(130,220,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w1, 0); ctx.lineTo(x + w1 + 66, 240); ctx.lineTo(x + 22, 240); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 远方海沟与遗迹
    ctx.fillStyle = '#062a4c';
    ctx.beginPath(); ctx.moveTo(0, 240);
    for (let x = 0; x <= W; x += 6) {
      const wx = x + cam * 0.12;
      ctx.lineTo(x, 196 - Math.sin(wx * 0.03) * 18 - Math.abs(Math.sin(wx * 0.011)) * 24);
    }
    ctx.lineTo(W, 240); ctx.fill();
    // 海底基地圆顶（远处）
    for (let i = 0; i < 2; i++) {
      const x = wrap(i * 190 + 40 - cam * 0.16, 430) - 70;
      const g2 = ctx.createLinearGradient(0, 150, 0, 200);
      g2.addColorStop(0, '#114b78'); g2.addColorStop(1, '#07243f');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, 186, 34, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 34, 186, 68, 22);
      ctx.fillStyle = 'rgba(140,230,255,0.35)'; ctx.fillRect(x - 30, 180, 60, 2);
      for (let k = 0; k < 3; k++) { D.glow(ctx, x - 16 + k * 16, 192, 8, '#7ff0e0', 0.5); ctx.fillStyle = '#c9fbff'; ctx.beginPath(); ctx.arc(x - 16 + k * 16, 192, 2, 0, 6.3); ctx.fill(); }
    }
    // 海草
    for (let i = 0; i < 8; i++) {
      const bx = wrap(i * 41 + 14 - cam * 0.32, 310) - 24;
      const col = i % 2 ? '#0d5a50' : '#0a4844';
      for (let k = 0; k < 4; k++) {
        const sway = Math.sin(t * 1.4 + i + k * 0.7) * (4 + k * 2.4);
        ctx.strokeStyle = col; ctx.lineWidth = 3.2 - k * 0.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(bx, 224);
        ctx.quadraticCurveTo(bx + sway * 0.5, 206 - k * 10, bx + sway, 194 - k * 16);
        ctx.stroke();
      }
    }
    // 珊瑚
    for (let i = 0; i < 5; i++) {
      const bx = wrap(i * 74 + 30 - cam * 0.4, 340) - 40, by = 226;
      ctx.strokeStyle = 'rgba(60,120,170,0.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 4, by - 14); ctx.moveTo(bx, by - 6); ctx.lineTo(bx + 6, by - 18); ctx.moveTo(bx - 2, by - 10); ctx.lineTo(bx - 8, by - 22); ctx.stroke();
      D.glow(ctx, bx, by - 16, 10, '#59d8ff', 0.25);
    }
    // 鱼群剪影
    ctx.fillStyle = 'rgba(6,30,56,0.8)';
    for (let i = 0; i < 7; i++) {
      const fx = wrap(i * 46 + t * (10 + (i % 3) * 4) - cam * 0.2, 320) - 30, fy = 76 + (i % 3) * 15 + Math.sin(t + i) * 4;
      ctx.save(); ctx.translate(fx, fy); ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.2, 0, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-8, -2.6); ctx.lineTo(-8, 2.6); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // 气泡
    for (let i = 0; i < 26; i++) {
      const rnd = RM.rng(51 + i);
      const bx = wrap(rnd() * 256 + Math.sin(t * 1.5 + i) * 8, 264) - 4;
      const by = 244 - wrap(rnd() * 240 + t * (20 + rnd() * 26), 262);
      const r = 1.2 + rnd() * 3.2;
      ctx.strokeStyle = 'rgba(190,245,255,' + (0.3 + rnd() * 0.35) + ')'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, 6.3); ctx.stroke();
      ctx.fillStyle = 'rgba(235,252,255,0.75)'; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.35, Math.max(0.4, r * 0.22), 0, 6.3); ctx.fill();
    }
    // 悬浮微粒
    for (let i = 0; i < 24; i++) {
      const x = wrap(i * 97 - t * 6 - cam * 0.5, 272) - 8, y = wrap(i * 71 + Math.sin(t + i) * 12, 232);
      D.glow(ctx, x, y, 3.2, '#9fe8ff', 0.5);
    }
    bottomFog(ctx, '#2aa0d8', 0.2);
  };

  // ============ 骷髅人：骸骨遗迹 ============
  BG.skull = function (ctx, t, cam) {
    grad(ctx, [[0, '#070312'], [0.5, '#190c31'], [1, '#2c1449']]);
    stars(ctx, t, 61, 52, 165, '#e3d3ff');
    // 骷髅月亮
    const mx = 192 - cam * 0.03, my = 60;
    D.glow(ctx, mx, my, 96, '#b79bff', 0.26);
    D.glow(ctx, mx, my, 56, '#e6dcff', 0.3);
    D.ell(ctx, mx, my, 33, 33); ctx.fillStyle = D.lin(ctx, mx - 30, my - 30, mx + 30, my + 30, [[0, '#fbf7ff'], [0.6, '#d6c8f2'], [1, '#9d8bc8']]); ctx.fill();
    // 眼窝与鼻腔
    D.fillEll(ctx, mx - 12, my - 6, 7.2, 8, '#1a0f30'); D.fillEll(ctx, mx + 12, my - 6, 7.2, 8, '#1a0f30');
    D.glow(ctx, mx - 12, my - 5, 8, '#ff5a8a', 0.55); D.glow(ctx, mx + 12, my - 5, 8, '#ff5a8a', 0.55);
    D.fillEll(ctx, mx - 12, my - 5, 2.4, 2.8, '#ff9ab8'); D.fillEll(ctx, mx + 12, my - 5, 2.4, 2.8, '#ff9ab8');
    poly(ctx, [mx, my + 3, mx - 4.4, my + 12, mx + 4.4, my + 12], '#1a0f30');
    for (let i = 0; i < 4; i++) D.fillRR(ctx, mx - 11 + i * 6.2, my + 17, 3.6, 8, 1.2, '#2a1a48');
    // 云掠过
    softCloud(ctx, wrap(210 - t * 4, 420) - 80, 74, 1.5, '#1a0d2e', 0.55);
    softCloud(ctx, wrap(60 - t * 3, 420) - 80, 48, 1.3, '#1a0d2e', 0.45);
    // 幽灵灯火
    for (let i = 0; i < 8; i++) {
      const x = wrap(i * 63 + Math.sin(t * 0.7 + i * 1.7) * 22 - cam * 0.28, 290) - 16;
      const y = 108 + Math.sin(t * 1.1 + i * 2.1) * 17 + (i % 3) * 18;
      D.glow(ctx, x, y, 15, i % 3 === 0 ? '#9fe8ff' : '#8affd0', 0.34 + 0.1 * Math.sin(t * 3 + i));
      D.fillEll(ctx, x, y, 2.3, 2.8, 'rgba(225,255,245,0.9)');
    }
    // 遗迹立柱
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 74 - cam * 0.4, 430) - 60, h = 52 + (i * 37 % 42), w = 14 + (i % 2) * 7;
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, '#3a2a60'); g.addColorStop(0.4, '#1c1234'); g.addColorStop(1, '#120a24');
      ctx.fillStyle = g; ctx.fillRect(x, 208 - h, w, h + 32);
      D.fillRR(ctx, x - 3, 208 - h, w + 6, 5, 1.6, '#291c48'); D.fillRR(ctx, x - 2, 206 - h + 1, w + 4, 2, 1, 'rgba(190,160,255,0.3)');
      ctx.fillStyle = 'rgba(150,120,220,0.32)'; ctx.fillRect(x + 1.2, 208 - h + 5, 1.4, h - 4);
      // 裂纹/符文
      D.glow(ctx, x + w / 2, 208 - h * 0.55, 7, '#b79bff', 0.35);
      D.fillRR(ctx, x + w / 2 - 1, 208 - h * 0.55 - 3, 2, 6, 1, 'rgba(220,200,255,0.75)');
    }
    // 低雾
    bottomFog(ctx, '#8a6fd0', 0.22);
  };

  // ============ 钻头人：矿山隧道 ============
  BG.drill = function (ctx, t, cam) {
    grad(ctx, [[0, '#120a06'], [0.5, '#2a170d'], [1, '#462614']]);
    // 洞壁圆拱纹理
    ctx.strokeStyle = 'rgba(90,52,26,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { const x = wrap(i * 130 - cam * 0.08, 500) - 110; ctx.beginPath(); ctx.arc(x + 60, 250, 130 - i * 12, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    // 洞顶钟乳石
    ctx.fillStyle = '#1d110a';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0);
    for (let x = W; x >= 0; x -= 6) {
      const wx = x + cam * 0.12;
      ctx.lineTo(x, 22 + Math.sin(wx * 0.09) * 9 + Math.abs(Math.sin(wx * 0.03)) * 16);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(120,70,40,0.25)'; ctx.fillRect(0, 26, W, 1.2);
    // 支撑木架与矿灯
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 148 - cam * 0.45, 560) - 86;
      const wg = ctx.createLinearGradient(x, 0, x + 10, 0);
      wg.addColorStop(0, '#6b4024'); wg.addColorStop(0.45, '#422615'); wg.addColorStop(1, '#24130a');
      ctx.fillStyle = wg; ctx.fillRect(x, 0, 9, H); ctx.fillRect(x + 108, 0, 9, H);
      D.fillRR(ctx, x - 8, 22, 133, 9, 2.5, '#3a2113'); D.fillRR(ctx, x - 8, 22, 133, 2, 1, 'rgba(200,140,90,0.5)');
      // 矿灯
      const lx = x + 54, ly = 42 + Math.sin(t * 2 + i) * 0.8;
      ctx.strokeStyle = '#1b0f08'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(lx, 31); ctx.lineTo(lx, ly - 3); ctx.stroke();
      // 灯光锥
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createLinearGradient(0, ly, 0, 196);
      cg.addColorStop(0, 'rgba(255,190,90,0.22)'); cg.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(lx - 4, ly + 4); ctx.lineTo(lx + 4, ly + 4); ctx.lineTo(lx + 34, 200); ctx.lineTo(lx - 34, 200); ctx.closePath(); ctx.fill();
      ctx.restore();
      D.glow(ctx, lx, ly, 22, '#ffc866', 0.55);
      D.fillRR(ctx, lx - 4, ly - 3, 8, 9, 2.2, '#2a170c');
      D.fillRR(ctx, lx - 2.8, ly - 1.8, 5.6, 6.4, 1.6, '#ffd98a');
      D.fillRR(ctx, lx - 1.2, ly - 0.6, 2.4, 3.4, 1, '#fff8dc');
    }
    // 矿车轨道
    ctx.strokeStyle = 'rgba(160,120,90,0.35)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, 228); ctx.lineTo(W, 228); ctx.moveTo(0, 234); ctx.lineTo(W, 234); ctx.stroke();
    ctx.strokeStyle = 'rgba(50,30,18,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const x = wrap(i * 24 - cam * 0.7, 288) - 16; ctx.beginPath(); ctx.moveTo(x, 225); ctx.lineTo(x + 2, 237); ctx.stroke(); }
    // 矿石闪光与落尘
    const rnd = RM.rng(81);
    for (let i = 0; i < 16; i++) {
      const x = rnd() * 256, y = 60 + rnd() * 140, ph = rnd() * 6.3;
      D.glow(ctx, x, y, 4.5, i % 3 === 0 ? '#ffd45e' : '#ffb347', 0.25 + 0.3 * Math.abs(Math.sin(t * 1.4 + ph)));
    }
    for (let i = 0; i < 28; i++) {
      const x = wrap(i * 83 - t * 8 - cam * 0.7, 280) - 8, y = wrap(i * 57 + t * (24 + (i % 4) * 12), 250) - 5;
      ctx.fillStyle = 'rgba(230,190,140,0.3)'; ctx.beginPath(); ctx.arc(x, y, 0.7, 0, 6.3); ctx.fill();
    }
    bottomFog(ctx, '#000000', 0.35);
  };

  // ============ 威利要塞 ============
  BG.fortress = function (ctx, t, cam) {
    grad(ctx, [[0, '#0c0308'], [0.45, '#2a0813'], [0.8, '#5a1120'], [1, '#7a1a26']]);
    // 翻涌的雷云
    for (let i = 0; i < 6; i++) {
      const x = wrap(i * 84 - t * 6 - cam * 0.05, 460) - 90;
      softCloud(ctx, x, 32 + (i % 3) * 20, 2 + (i % 2) * 0.5, i % 2 ? '#1c0710' : '#2c0a16', 0.7);
      softCloud(ctx, x + 22, 36 + (i % 3) * 20, 1.4, 'rgba(255,90,110,0.18)', 0.5);
    }
    // 远方城堡
    const rnd = RM.rng(71);
    for (let i = 0; i < 9; i++) {
      const x = wrap(i * 48 - cam * 0.1, 420) - 52, w = 24 + rnd() * 18, h = 46 + rnd() * 76;
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, '#3a0d1c'); g.addColorStop(0.5, '#200711'); g.addColorStop(1, '#12040a');
      ctx.fillStyle = g; ctx.fillRect(x, 210 - h, w, h + 30);
      if (i % 2 === 0) { ctx.beginPath(); ctx.moveTo(x - 3, 210 - h); ctx.lineTo(x + w / 2, 210 - h - 20); ctx.lineTo(x + w + 3, 210 - h); ctx.closePath(); ctx.fillStyle = '#1c0610'; ctx.fill(); }
      const on = 0.45 + 0.4 * Math.sin(t * 3 + i);
      D.glow(ctx, x + 8, 210 - h + 15, 6, '#ffb347', on * 0.5); ctx.fillStyle = 'rgba(255,214,120,' + on + ')'; ctx.fillRect(x + 6.8, 210 - h + 13, 2.4, 4);
      D.glow(ctx, x + w - 10, 210 - h + 27, 6, '#ffb347', (1 - on) * 0.35); ctx.fillStyle = 'rgba(255,214,120,' + (1 - on) + ')'; ctx.fillRect(x + w - 11, 210 - h + 25, 2.4, 4);
    }
    // 闪电
    const cyc = t % 3.8;
    if (cyc < 0.13 || (cyc > 0.22 && cyc < 0.3)) {
      ctx.fillStyle = 'rgba(255,225,235,0.10)'; ctx.fillRect(0, 0, W, H);
      const bx = 54 + wrap(Math.floor(t / 3.8) * 97, 150);
      ctx.save(); ctx.shadowColor = '#ffe8f0'; ctx.shadowBlur = 12 * K; ctx.strokeStyle = '#fff4f8'; ctx.lineWidth = 1.8; ctx.lineJoin = 'round';
      ctx.beginPath(); let px = bx, py = 0; ctx.moveTo(px, py);
      for (let k = 0; k < 9; k++) { const nx = px + (k % 2 ? 8 : -6) + (k % 3), ny = py + 11 + (k % 2) * 3; ctx.lineTo(nx, ny); if (k === 4) { ctx.lineTo(nx + 10, ny + 9); ctx.moveTo(nx, ny); } px = nx; py = ny; }
      ctx.stroke(); ctx.restore();
    }
    // 垂下的锁链
    for (let i = 0; i < 3; i++) {
      const x0 = wrap(i * 104 + 46 - cam * 0.28, 380) - 50;
      const sw = Math.sin(t * 0.55 + i) * 4;
      ctx.strokeStyle = 'rgba(90,26,40,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x0, 0); ctx.quadraticCurveTo(x0 + sw * 0.3, 60, x0 + sw, 124); ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const u = k / 8, xx = x0 + sw * (u * u) * 0.9 + sw * 0.3 * Math.sin(u * Math.PI);
        const yy = k * 15;
        ctx.strokeStyle = '#6a1c2c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(xx, yy + 5, 2.1, 3.6, (k % 2 ? 0.5 : -0.5), 0, 6.3); ctx.stroke();
      }
    }
    // 上升的火星
    for (let i = 0; i < 22; i++) {
      const x = wrap(i * 43 + Math.sin(t * 0.8 + i) * 10 - cam * 0.4, 272), y = wrap(240 - t * (14 + (i % 5) * 6) - i * 17, 244);
      D.glow(ctx, x, y, 5.5, i % 2 ? '#ff8a4a' : '#ff5a5a', 0.55);
      ctx.fillStyle = 'rgba(255,220,170,0.8)'; ctx.beginPath(); ctx.arc(x, y, 0.7, 0, 6.3); ctx.fill();
    }
    bottomFog(ctx, '#ff5a6a', 0.18);
  };
})();
