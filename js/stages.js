/* stages.js — 瓦片、关卡构建器、9 个主题背景、8 关 + 最终要塞 */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};
  const T = RM.T = { EMPTY: 0, SOLID: 1, PLAT: 2, LADDER: 3, SPIKE: 4 };
  const TS = 16, ROWS = 15;

  // ============================================================
  // 关卡构建器
  // ============================================================
  class Builder {
    constructor(screens, theme) {
      this.screens = screens;
      this.cols = screens * 16;
      this.rows = ROWS;
      this.grid = new Uint8Array(this.cols * ROWS);
      this.spawns = [];
      this.start = { tx: 2, ty: 13 };
      this.checkpoint = { tx: 2, ty: 13 };
      this.theme = theme;
    }
    inb(x, y) { return x >= 0 && x < this.cols && y >= 0 && y < ROWS; }
    set(x, y, t) { if (this.inb(x, y)) this.grid[y * this.cols + x] = t; }
    get(x, y) { return this.inb(x, y) ? this.grid[y * this.cols + x] : T.SOLID; }
    fill(x, y, w, h, t) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, t);
    }
    ground(x, w, rows) { rows = rows || 2; this.fill(x, ROWS - rows, w, rows, T.SOLID); }
    hole(x, w) { this.fill(x, 13, w, 2, T.EMPTY); }
    plat(x, row, w) { this.fill(x, row, w, 1, T.PLAT); }
    block(x, row, w, h) { this.fill(x, row, w, h, T.SOLID); }
    pillar(x, h) { this.fill(x, 13 - h, 1, h, T.SOLID); }
    spikes(x, row, w) { this.fill(x, row, w, 1, T.SPIKE); }
    ladder(x, top, bottom) { for (let y = top; y <= bottom; y++) this.set(x, y, T.LADDER); }
    enemy(type, tx, ty, opts) { this.spawns.push({ type, tx, ty, opts: opts || {} }); }
    item(kind, tx, ty) { this.spawns.push({ type: 'item', kind, tx, ty, opts: {} }); }
    setStart(tx, ty) { this.start = { tx, ty: ty === undefined ? 13 : ty }; }
    setCheckpoint(tx, ty) { this.checkpoint = { tx, ty: ty === undefined ? 13 : ty }; }
    // 竞技场：最后 16 列清空，铺 2 行地面，右侧高墙
    arena() {
      const a = this.cols - 16;
      this.fill(a, 0, 16, ROWS, T.EMPTY);
      this.ground(a, 16, 2);
      this.fill(this.cols - 1, 0, 1, 13, T.SOLID);
      return a;
    }
  }

  function groundBase(b, holes) {
    // 游戏区地面（不含竞技场）
    b.ground(0, b.cols - 16, 2);
    (holes || []).forEach(function (h) { b.hole(h[0], h[1]); });
  }
  function stairsUp(b, x, n) {
    // 上升台阶：n 级，第 i 级高度 i+1
    for (let i = 0; i < n; i++) b.fill(x + i, 12 - i, 1, 1 + i, T.SOLID);
  }
  function stairsDown(b, x, n) {
    for (let i = 0; i < n; i++) b.fill(x + i, 11 + i, 1, 2 - i, T.SOLID);
  }

  // ============================================================
  // 主题色板
  // ============================================================
  const THEMES = {
    toad: {
      name: '雨水处理厂', style: 'brick',
      tile: { base: '#2f6f5e', light: '#7bdca4', dark: '#163c35', plat: '#d69a3c', platDark: '#7a4d18', ladder: '#e0b060' },
      spike: '#e6f2ee', bgTop: '#06171f', bgBot: '#124247'
    },
    bright: {
      name: '电力工厂', style: 'metal',
      tile: { base: '#3c4170', light: '#98a6f0', dark: '#1a1d3c', plat: '#ffcf33', platDark: '#8a671a', ladder: '#c9cff0' },
      spike: '#ffe27a', bgTop: '#080818', bgBot: '#1b1638'
    },
    pharaoh: {
      name: '沙漠金字塔', style: 'sand',
      tile: { base: '#c39a45', light: '#f7de95', dark: '#68451c', plat: '#8a6a3a', platDark: '#4a3214', ladder: '#e7c27a' },
      spike: '#ffeec0', bgTop: '#2a1648', bgBot: '#e2793c'
    },
    ring: {
      name: '圆环游乐场', style: 'circus',
      tile: { base: '#c95488', light: '#ffb3d4', dark: '#611c40', plat: '#5cc9ff', platDark: '#215a94', ladder: '#ffe14a' },
      spike: '#fff3a6', bgTop: '#120a28', bgBot: '#2e1048'
    },
    dust: {
      name: '垃圾处理厂', style: 'trash',
      tile: { base: '#7c6a52', light: '#c4b08c', dark: '#3a3026', plat: '#d9983a', platDark: '#6a4718', ladder: '#e6c27a' },
      spike: '#e3dccb', bgTop: '#20170f', bgBot: '#5b3d25'
    },
    dive: {
      name: '海底基地', style: 'sea',
      tile: { base: '#2a5c9a', light: '#86d8ff', dark: '#0f2a52', plat: '#45bfd2', platDark: '#17586e', ladder: '#9be9ff' },
      spike: '#d9f5ff', bgTop: '#03172e', bgBot: '#0d517d'
    },
    skull: {
      name: '骸骨遗迹', style: 'bone',
      tile: { base: '#4b3a66', light: '#ab90d6', dark: '#1f1633', plat: '#cfc0e6', platDark: '#5a477a', ladder: '#b9a5dc' },
      spike: '#f4edff', bgTop: '#090513', bgBot: '#27133c'
    },
    drill: {
      name: '矿山隧道', style: 'rock',
      tile: { base: '#7b4a2c', light: '#d6965c', dark: '#371d0f', plat: '#e6a83e', platDark: '#724716', ladder: '#efc98e' },
      spike: '#f3d9ad', bgTop: '#150c07', bgBot: '#3d2213'
    },
    fortress: {
      name: '威利要塞', style: 'fortress',
      tile: { base: '#5c2238', light: '#cc516c', dark: '#280c1a', plat: '#ffd23e', platDark: '#7a5a12', ladder: '#e6c36a' },
      spike: '#ffdada', bgTop: '#16050d', bgBot: '#5c1322'
    }
  };
  RM.THEMES = THEMES;

  // ============================================================
  // 瓦片绘制（预渲染到离屏画布）
  // ============================================================
  function hash2(x, y) { const h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663)) >>> 0; return (h % 1000) / 1000; }

  function drawSolid(ctx, x, y, pal, style, topOpen, leftOpen, rightOpen, tx, ty) {
    ctx.fillStyle = pal.base; ctx.fillRect(x, y, 16, 16);
    const r = hash2(tx, ty);
    if (style === 'brick') {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x, y + 7, 16, 1); ctx.fillRect(x, y + 15, 16, 1);
      if ((ty & 1) === 0) { ctx.fillRect(x + 7, y, 1, 7); ctx.fillRect(x + 15, y + 8, 1, 7); }
      else { ctx.fillRect(x + 15, y, 1, 7); ctx.fillRect(x + 7, y + 8, 1, 7); }
      ctx.fillStyle = RM.shade(pal.base, 0.08); ctx.fillRect(x + 2, y + 3, 4, 1); ctx.fillRect(x + 9, y + 11, 4, 1);
    } else if (style === 'metal') {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x, y + 7, 16, 1); ctx.fillRect(x + 7, y, 1, 16);
      ctx.fillRect(x, y, 1, 7); ctx.fillRect(x + 8, y + 8, 1, 8);
      ctx.fillStyle = pal.light;
      ctx.fillRect(x + 2, y + 2, 2, 2); ctx.fillRect(x + 12, y + 2, 2, 2);
      ctx.fillRect(x + 2, y + 11, 2, 2); ctx.fillRect(x + 12, y + 11, 2, 2);
      if (r > 0.72) { ctx.fillStyle = '#ffe36a'; ctx.fillRect(x + 11, y + 10, 3, 3); }
    } else if (style === 'sand') {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x, y + 5, 16, 1); ctx.fillRect(x + 4, y + 11, 12, 1);
      ctx.fillStyle = RM.shade(pal.base, -0.12);
      for (let i = 0; i < 5; i++) { const hx = Math.floor(hash2(tx * 7 + i, ty * 3 + 1) * 14); const hy = Math.floor(hash2(tx + i, ty * 5) * 13); ctx.fillRect(x + hx, y + hy + 2, 1, 1); }
      ctx.fillStyle = pal.light; ctx.fillRect(x + 1 + Math.floor(r * 8), y + 9, 2, 1);
    } else if (style === 'circus') {
      ctx.fillStyle = RM.shade(pal.base, 0.1);
      ctx.fillRect(x + 2, y, 4, 16); ctx.fillRect(x + 10, y, 4, 16);
      ctx.fillStyle = pal.dark; ctx.fillRect(x, y, 1, 16); ctx.fillRect(x + 15, y, 1, 16);
      ctx.fillStyle = '#ffe14a'; ctx.fillRect(x + 7, y + 7, 2, 2);
    } else if (style === 'trash') {
      ctx.fillStyle = r > 0.5 ? RM.shade(pal.base, -0.14) : RM.shade(pal.base, 0.08);
      ctx.fillRect(x + 1, y + 3, 6, 5); ctx.fillRect(x + 8, y + 8, 6, 5);
      ctx.fillStyle = pal.dark; ctx.fillRect(x, y + 7, 3, 1); ctx.fillRect(x + 13, y + 3, 3, 1); ctx.fillRect(x + 6, y + 12, 2, 1);
      ctx.fillStyle = '#c9853a'; if (r > 0.8) { ctx.fillRect(x + 10, y + 3, 3, 2); }
    } else if (style === 'sea') {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x, y + 5, 6, 1); ctx.fillRect(x + 8, y + 5, 8, 1);
      ctx.fillRect(x + 2, y + 11, 8, 1); ctx.fillRect(x + 12, y + 11, 4, 1);
      ctx.fillStyle = pal.light; ctx.fillRect(x + 1, y + 9, 2, 1); ctx.fillRect(x + 11, y + 14, 2, 1);
      ctx.fillStyle = RM.rgba('#ffffff', 0.25); ctx.fillRect(x + 5, y + 2, 3, 1);
    } else if (style === 'bone') {
      ctx.fillStyle = pal.dark; ctx.fillRect(x, y + 7, 16, 1); ctx.fillRect(x + 7, y, 1, 16);
      ctx.fillStyle = pal.light;
      ctx.fillRect(x + 2, y + 3, 3, 1); ctx.fillRect(x + 2, y + 4, 1, 1); ctx.fillRect(x + 4, y + 4, 1, 1);
      ctx.fillRect(x + 11, y + 11, 3, 1); ctx.fillRect(x + 11, y + 12, 1, 1); ctx.fillRect(x + 13, y + 12, 1, 1);
      if (r > 0.7) { ctx.fillStyle = pal.dark; ctx.fillRect(x + 9, y + 2, 2, 3); ctx.fillRect(x + 3, y + 11, 3, 2); }
    } else if (style === 'rock') {
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x, y + 6 + Math.floor(r * 2), 16, 1);
      ctx.fillRect(x + Math.floor(r * 6), y + 12, 10, 1);
      ctx.fillStyle = RM.shade(pal.base, 0.12); ctx.fillRect(x + 2, y + 3, 5, 1); ctx.fillRect(x + 9, y + 9, 4, 1);
      ctx.fillStyle = '#3b2011'; if (r > 0.78) { ctx.fillRect(x + 11, y + 3, 1, 3); ctx.fillRect(x + 12, y + 5, 2, 1); }
    } else if (style === 'fortress' || style === 'tech') {
      ctx.fillStyle = pal.dark; ctx.fillRect(x, y + 7, 16, 1); ctx.fillRect(x + 7, y, 1, 7);
      ctx.fillStyle = pal.light; ctx.fillRect(x + 11, y + 10, 3, 2); ctx.fillRect(x + 2, y + 2, 2, 2);
      if (r > 0.7) { ctx.fillStyle = '#ffd23e'; ctx.fillRect(x + 2, y + 10, 3, 1); ctx.fillRect(x + 2, y + 12, 3, 1); }
    }
    if (topOpen) {
      ctx.fillStyle = pal.light; ctx.fillRect(x, y, 16, 2);
      ctx.fillStyle = RM.rgba('#ffffff', 0.35); ctx.fillRect(x, y, 16, 1);
      ctx.fillStyle = pal.dark; ctx.fillRect(x, y + 2, 16, 1);
    }
    if (leftOpen) { ctx.fillStyle = pal.light; ctx.fillRect(x, y, 1, 16); }
    if (rightOpen) { ctx.fillStyle = pal.dark; ctx.fillRect(x + 15, y, 1, 16); }
    if (!topOpen) { ctx.fillStyle = RM.rgba(pal.dark, 0.45); ctx.fillRect(x, y, 16, 1); }
  }

  function drawPlat(ctx, x, y, pal) {
    ctx.fillStyle = pal.platDark; ctx.fillRect(x, y + 5, 16, 2);
    ctx.fillStyle = pal.plat; ctx.fillRect(x, y + 2, 16, 4);
    ctx.fillStyle = RM.shade(pal.plat, 0.45); ctx.fillRect(x, y, 16, 2);
    ctx.fillStyle = pal.platDark; ctx.fillRect(x, y + 1, 1, 3); ctx.fillRect(x + 15, y + 1, 1, 3);
  }

  function drawSpike(ctx, x, y, color) {
    for (let i = 0; i < 4; i++) {
      const cx = x + 2 + i * 4;
      for (let row = 0; row < 11; row++) {
        const half = Math.floor(row / 3.2);
        const yy = y + 5 + row;
        ctx.fillStyle = row < 3 ? '#ffffff' : color;
        ctx.fillRect(cx - half, yy, half * 2 + 1, 1);
      }
      ctx.fillStyle = RM.shade(color, -0.45); ctx.fillRect(cx + 1, y + 11, 1, 4);
    }
    ctx.fillStyle = RM.shade(color, -0.6); ctx.fillRect(x, y + 15, 16, 1);
  }

  function drawLadder(ctx, x, y, pal) {
    const c = pal.ladder || '#d9a55b';
    ctx.fillStyle = RM.shade(c, -0.45);
    ctx.fillRect(x + 2, y, 3, 16); ctx.fillRect(x + 11, y, 3, 16);
    ctx.fillStyle = c;
    ctx.fillRect(x + 3, y, 1, 16); ctx.fillRect(x + 12, y, 1, 16);
    ctx.fillRect(x + 3, y + 3, 10, 2); ctx.fillRect(x + 3, y + 10, 10, 2);
    ctx.fillStyle = RM.shade(c, 0.35);
    ctx.fillRect(x + 3, y + 3, 10, 1); ctx.fillRect(x + 3, y + 10, 10, 1);
  }

  function renderMap(b) {
    const cv = document.createElement('canvas');
    cv.width = b.cols * 16; cv.height = ROWS * 16;
    const c = cv.getContext('2d');
    const pal = THEMES[b.theme].tile, style = THEMES[b.theme].style;
    for (let ty = 0; ty < ROWS; ty++) {
      for (let tx = 0; tx < b.cols; tx++) {
        const t = b.get(tx, ty), x = tx * 16, y = ty * 16;
        if (t === T.SOLID) {
          const topOpen = b.get(tx, ty - 1) !== T.SOLID;
          const leftOpen = b.get(tx - 1, ty) !== T.SOLID && tx > 0;
          const rightOpen = tx < b.cols - 1 && b.get(tx + 1, ty) !== T.SOLID;
          drawSolid(c, x, y, pal, style, topOpen, leftOpen, rightOpen, tx, ty);
        } else if (t === T.PLAT) drawPlat(c, x, y, pal);
        else if (t === T.SPIKE) drawSpike(c, x, y, THEMES[b.theme].spike);
        else if (t === T.LADDER) drawLadder(c, x, y, pal);
      }
    }
    return cv;
  }

  // ============================================================
  // 背景绘制（每帧，屏幕空间）
  // ============================================================
  function wrap(v, m) { return ((v % m) + m) % m; }
  function grad(ctx, top, bot) {
    const g = ctx.createLinearGradient(0, 0, 0, RM.H);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, RM.W, RM.H);
  }
  function fillStarField(ctx, t, seed, n, color, ymax) {
    const rnd = RM.rng(seed);
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const x = Math.floor(rnd() * 256), y = Math.floor(rnd() * (ymax || 140)), ph = rnd() * 6.28;
      ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.3 + ph));
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  const BG = {
    toad: function (ctx, t, cam) {
      grad(ctx, '#06171f', '#124247');
      // 远处处理罐
      for (let i = 0; i < 4; i++) {
        const x = wrap(i * 120 - cam * 0.12, 480) - 80;
        ctx.fillStyle = '#0b2c34'; ctx.fillRect(x, 118, 74, 100);
        ctx.beginPath(); ctx.arc(x + 37, 118, 37, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#0f3a40'; ctx.fillRect(x + 6, 126, 62, 8); ctx.fillRect(x + 6, 170, 62, 5);
        ctx.fillStyle = '#154a4d'; ctx.fillRect(x + 16, 92, 4, 30); ctx.fillRect(x + 54, 92, 4, 30);
        for (let k = 0; k < 6; k++) { ctx.fillStyle = (k % 2 ? '#1b5a58' : '#0d3038'); ctx.fillRect(x + 10, 188 + (k % 2) * 4, 54, 3); }
      }
      // 中层管道
      for (let i = 0; i < 3; i++) {
        const x = wrap(i * 190 - cam * 0.3, 560) - 100;
        ctx.fillStyle = '#0a252b'; ctx.fillRect(x, 68, 120, 12);
        ctx.fillStyle = '#154246'; ctx.fillRect(x, 68, 120, 2);
        ctx.fillRect(x + 18, 80, 5, 26); ctx.fillRect(x + 96, 80, 5, 26);
        ctx.fillStyle = '#0a252b'; ctx.fillRect(x + 14, 104, 13, 6); ctx.fillRect(x + 92, 104, 13, 6);
        // 滴水
        const d = wrap(t * 40 + i * 37, 60);
        ctx.fillStyle = '#5fb7c4'; ctx.globalAlpha = 0.7;
        if (d < 30) { ctx.fillRect(x + 20, 110 + d * 2, 1, 4); ctx.fillRect(x + 98, 110 + wrap(d + 20, 60) * 2, 1, 4); }
        ctx.globalAlpha = 1;
      }
      // 雨
      const rnd = RM.rng(11);
      ctx.strokeStyle = 'rgba(150,220,230,0.38)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 70; i++) {
        const bx = rnd() * 280, sp = 180 + rnd() * 160, len = 4 + rnd() * 6;
        const x = wrap(bx - t * sp * 0.25, 280) - 12, y = wrap(rnd() * 240 + t * sp, 260) - 10;
        ctx.moveTo(x, y); ctx.lineTo(x - 1, y + len);
      }
      ctx.stroke();
      // 地面积水雾气
      const g = ctx.createLinearGradient(0, 190, 0, 240);
      g.addColorStop(0, 'rgba(80,180,180,0)'); g.addColorStop(1, 'rgba(80,180,180,0.22)');
      ctx.fillStyle = g; ctx.fillRect(0, 190, 256, 50);
    },

    bright: function (ctx, t, cam) {
      grad(ctx, '#080818', '#1b1638');
      // 远处厂房
      const rnd = RM.rng(21);
      for (let i = 0; i < 9; i++) {
        const bx = wrap(i * 46 - cam * 0.1, 420) - 70;
        const bw = 34 + Math.floor(rnd() * 20), bh = 50 + Math.floor(rnd() * 60);
        ctx.fillStyle = '#0e1029'; ctx.fillRect(bx, 150 - bh, bw, bh + 90);
        ctx.fillStyle = '#e8c84a';
        for (let wy = 0; wy < 4; wy++) for (let wx = 0; wx < 3; wx++) {
          if (((i * 7 + wy * 3 + wx * 5 + Math.floor(t * 1.5 + i)) % 5) === 0) { ctx.globalAlpha = 0.85; ctx.fillRect(bx + 5 + wx * 8, 150 - bh + 8 + wy * 11, 4, 5); ctx.globalAlpha = 1; }
        }
        if (i % 3 === 0) { ctx.fillStyle = '#0e1029'; ctx.fillRect(bx + bw - 8, 150 - bh - 22, 6, 22); }
      }
      // 输电线
      ctx.strokeStyle = '#252a55'; ctx.lineWidth = 1; ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const y0 = 44 + k * 9;
        ctx.moveTo(0, y0);
        for (let x = 0; x <= 256; x += 32) ctx.quadraticCurveTo(x + 8, y0 + 10, x + 16, y0);
      }
      ctx.stroke();
      // 电火花
      const sp = Math.sin(t * 3.1) * Math.sin(t * 1.7 + 1);
      if (sp > 0.55) {
        ctx.strokeStyle = 'rgba(255,235,120,0.9)'; ctx.lineWidth = 1;
        const bx = 40 + wrap(Math.floor(t * 1.2) * 53, 170);
        ctx.beginPath(); ctx.moveTo(bx, 56);
        ctx.lineTo(bx + 6, 68); ctx.lineTo(bx - 2, 74); ctx.lineTo(bx + 7, 88); ctx.lineTo(bx + 1, 96);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,230,110,0.08)'; ctx.fillRect(0, 0, 256, 240);
      }
      // 脉动光晕
      ctx.fillStyle = 'rgba(255,200,60,' + (0.04 + 0.03 * Math.sin(t * 4)).toFixed(3) + ')';
      ctx.fillRect(0, 0, 256, 240);
    },

    pharaoh: function (ctx, t, cam) {
      grad(ctx, '#2a1648', '#e2793c');
      fillStarField(ctx, t, 31, 26, '#ffe9c9', 80);
      // 落日
      const sx = 186 - cam * 0.02 % 40, sy = 112;
      RLcircle(ctx, sx, sy, 34, 'rgba(255,180,90,0.25)');
      RLcircle(ctx, sx, sy, 26, '#ffcf6b');
      RLcircle(ctx, sx, sy, 26, '#ffcf6b');
      ctx.fillStyle = '#e2793c'; ctx.fillRect(sx - 30, sy + 8, 60, 3); ctx.fillRect(sx - 30, sy + 15, 60, 5);
      // 金字塔（远景）
      for (let i = 0; i < 3; i++) {
        const x = wrap(i * 150 - cam * 0.1, 470) - 100, w = 120 - i * 16, h = 84 - i * 12;
        ctx.fillStyle = i === 0 ? '#3a2150' : '#4a2752';
        for (let k = 0; k < h; k++) { const ww = Math.round(w * (k / h)); ctx.fillRect(x - ww, 208 - k, ww * 2, 1); }
        ctx.fillStyle = 'rgba(255,190,110,0.28)';
        for (let k = 0; k < h; k += 2) { const ww = Math.round(w * (k / h)); ctx.fillRect(x, 208 - k, ww, 1); }
      }
      // 沙丘
      ctx.fillStyle = '#3c1e3e';
      ctx.beginPath(); ctx.moveTo(0, 240);
      for (let x = 0; x <= 256; x += 8) ctx.lineTo(x, 204 + Math.sin((x - cam * 0.25) * 0.03) * 9 + Math.sin((x - cam * 0.25) * 0.07) * 4);
      ctx.lineTo(256, 240); ctx.fill();
      ctx.fillStyle = '#28142d';
      ctx.beginPath(); ctx.moveTo(0, 240);
      for (let x = 0; x <= 256; x += 8) ctx.lineTo(x, 220 + Math.sin((x - cam * 0.45) * 0.045 + 2) * 6);
      ctx.lineTo(256, 240); ctx.fill();
      // 风沙
      ctx.fillStyle = 'rgba(255,214,150,0.5)';
      for (let i = 0; i < 34; i++) {
        const x = wrap(i * 61 - t * (40 + (i % 5) * 14) - cam * 0.6, 280) - 10;
        const y = 130 + wrap(i * 37 + Math.sin(t + i) * 12, 100);
        ctx.fillRect(x, y, 2 + (i % 2), 1);
      }
    },

    ring: function (ctx, t, cam) {
      grad(ctx, '#120a28', '#2e1048');
      // 马戏团大棚顶
      ctx.fillStyle = '#3a1550';
      for (let i = 0; i < 14; i++) {
        const x = i * 22 - wrap(cam * 0.1, 22);
        ctx.fillStyle = i % 2 ? '#57206a' : '#3a1550';
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 22, 0); ctx.lineTo(x + 30, 34); ctx.lineTo(x + 8, 34); ctx.fill();
      }
      ctx.fillStyle = '#25103c'; ctx.fillRect(0, 34, 256, 8);
      // 彩灯
      for (let i = 0; i < 16; i++) {
        const x = i * 17 + 4, on = (Math.floor(t * 5 + i) % 3) !== 0;
        ctx.fillStyle = on ? (i % 2 ? '#ffe14a' : '#ff7fb5') : '#5a3a60';
        ctx.fillRect(x, 36, 3, 3);
      }
      // 摩天轮
      const wx = 196 - cam * 0.08, wy = 128, R = 62;
      ctx.strokeStyle = '#3d1d5c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(wx, wy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(wx, wy, R - 10, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6 + t * 0.15;
        const px = wx + Math.cos(a) * R, py = wy + Math.sin(a) * R;
        ctx.strokeStyle = '#35184f'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(px, py); ctx.stroke();
        ctx.fillStyle = ['#e14a7a', '#4a9bd8', '#ffd23e', '#58d68d'][i % 4];
        ctx.fillRect(px - 4, py, 8, 7);
        ctx.fillStyle = '#1c0c2e'; ctx.fillRect(px - 3, py + 1, 6, 2);
      }
      ctx.fillStyle = '#3d1d5c';
      ctx.beginPath(); ctx.moveTo(wx - 30, 240); ctx.lineTo(wx, wy); ctx.lineTo(wx + 30, 240); ctx.lineTo(wx + 18, 240); ctx.lineTo(wx, wy + 18); ctx.lineTo(wx - 18, 240); ctx.fill();
      RLcircle(ctx, wx, wy, 5, '#ffd23e');
      // 彩色纸屑
      const cols = ['#ff6b9d', '#ffe14a', '#59c8ff', '#7dffb0', '#ff9f4a'];
      for (let i = 0; i < 36; i++) {
        const x = wrap(i * 67 + Math.sin(t * 1.3 + i) * 14 - cam * 0.5, 270) - 8;
        const y = wrap(i * 43 + t * (24 + (i % 4) * 10), 250) - 6;
        ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = 0.8;
        ctx.fillRect(x, y, 2 + (i % 2), 3);
      }
      ctx.globalAlpha = 1;
    },

    dust: function (ctx, t, cam) {
      grad(ctx, '#20170f', '#5b3d25');
      // 烟雾云
      for (let i = 0; i < 6; i++) {
        const x = wrap(i * 90 - t * 5 - cam * 0.06, 420) - 80;
        ctx.fillStyle = 'rgba(40,30,22,0.55)';
        RLcircle(ctx, x, 52 + (i % 3) * 18, 26, 'rgba(40,30,22,0.5)');
        RLcircle(ctx, x + 28, 60 + (i % 3) * 18, 20, 'rgba(40,30,22,0.45)');
        RLcircle(ctx, x - 24, 64 + (i % 3) * 16, 18, 'rgba(40,30,22,0.4)');
      }
      // 垃圾山剪影
      ctx.fillStyle = '#2f2318';
      ctx.beginPath(); ctx.moveTo(0, 240);
      for (let x = 0; x <= 256; x += 4) {
        const wx = x + cam * 0.25;
        ctx.lineTo(x, 190 - Math.abs(Math.sin(wx * 0.021)) * 30 - Math.sin(wx * 0.09) * 6);
      }
      ctx.lineTo(256, 240); ctx.fill();
      // 细节方块
      const rnd = RM.rng(41);
      for (let i = 0; i < 26; i++) {
        const x = wrap(rnd() * 420 - cam * 0.25, 280) - 12, y = 170 + rnd() * 40, s = 3 + Math.floor(rnd() * 6);
        ctx.fillStyle = i % 4 === 0 ? '#4a3826' : (i % 4 === 1 ? '#3a2c1d' : '#2f2318');
        ctx.fillRect(x, y, s, s);
      }
      // 吊车剪影
      const cx = wrap(120 - cam * 0.2, 500) - 80;
      ctx.fillStyle = '#1c130c'; ctx.fillRect(cx, 70, 5, 130); ctx.fillRect(cx, 70, 76, 4);
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(cx + 40, 74, 1, 34 + Math.sin(t) * 8); ctx.fillRect(cx + 34, 108 + Math.sin(t) * 8, 13, 7);
      // 飞纸
      for (let i = 0; i < 24; i++) {
        const x = wrap(i * 59 - t * (22 + (i % 3) * 9) - cam * 0.5, 280) - 8;
        const y = 70 + wrap(i * 47 + Math.sin(t * 2 + i) * 16, 130);
        ctx.fillStyle = i % 3 === 0 ? '#cbb998' : '#9a8669'; ctx.globalAlpha = 0.75;
        ctx.fillRect(x, y, 3, 2); ctx.fillRect(x + 1, y + 2, 2, 1);
      }
      ctx.globalAlpha = 1;
      // 底部毒雾
      const g = ctx.createLinearGradient(0, 180, 0, 240);
      g.addColorStop(0, 'rgba(120,160,60,0)'); g.addColorStop(1, 'rgba(120,160,60,0.16)');
      ctx.fillStyle = g; ctx.fillRect(0, 180, 256, 60);
    },

    dive: function (ctx, t, cam) {
      grad(ctx, '#03172e', '#0d517d');
      // 光柱
      ctx.save();
      for (let i = 0; i < 5; i++) {
        const x = wrap(i * 78 - cam * 0.05, 360) - 50;
        ctx.fillStyle = 'rgba(120,210,255,' + (0.045 + 0.02 * Math.sin(t * 0.8 + i)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 26, 0); ctx.lineTo(x + 70, 240); ctx.lineTo(x + 18, 240); ctx.fill();
      }
      ctx.restore();
      // 远处礁石
      ctx.fillStyle = '#082743';
      ctx.beginPath(); ctx.moveTo(0, 240);
      for (let x = 0; x <= 256; x += 6) {
        const wx = x + cam * 0.15;
        ctx.lineTo(x, 196 - Math.sin(wx * 0.03) * 20 - Math.abs(Math.sin(wx * 0.011)) * 26);
      }
      ctx.lineTo(256, 240); ctx.fill();
      // 海草
      for (let i = 0; i < 7; i++) {
        const bx = wrap(i * 44 + 18 - cam * 0.35, 300) - 20;
        ctx.fillStyle = i % 2 ? '#0c4640' : '#093a3a';
        for (let k = 0; k < 5; k++) {
          const sway = Math.sin(t * 1.8 + i + k * 0.5) * (3 + k);
          ctx.fillRect(bx + sway, 214 - k * 12, 3, 14);
        }
      }
      // 气泡
      ctx.strokeStyle = 'rgba(170,235,255,0.55)'; ctx.lineWidth = 1;
      const rnd = RM.rng(51);
      for (let i = 0; i < 26; i++) {
        const bx = wrap(rnd() * 256 + Math.sin(t * 1.5 + i) * 8, 256);
        const by = 240 - wrap(rnd() * 240 + t * (22 + rnd() * 26), 256);
        const r = 1 + Math.floor(rnd() * 3);
        ctx.globalAlpha = 0.35 + rnd() * 0.4;
        ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(200,245,255,0.5)'; ctx.fillRect(bx - 1, by - 1, 1, 1);
      }
      ctx.globalAlpha = 1;
      // 悬浮微粒
      ctx.fillStyle = 'rgba(140,220,255,0.35)';
      for (let i = 0; i < 24; i++) {
        const x = wrap(i * 97 - t * 6 - cam * 0.5, 272) - 8, y = wrap(i * 71 + Math.sin(t + i) * 12, 230);
        ctx.fillRect(x, y, 1, 1);
      }
    },

    skull: function (ctx, t, cam) {
      grad(ctx, '#090513', '#27133c');
      fillStarField(ctx, t, 61, 40, '#d9c8ff', 150);
      // 骷髅月亮
      const mx = 196 - cam * 0.03, my = 58;
      RLcircle(ctx, mx, my, 42, 'rgba(190,170,235,0.12)');
      RLcircle(ctx, mx, my, 32, '#cdbfe8');
      ctx.fillStyle = '#2b1c40';
      RLcircle(ctx, mx - 11, my - 5, 6, '#2b1c40'); RLcircle(ctx, mx + 11, my - 5, 6, '#2b1c40');
      ctx.beginPath(); ctx.moveTo(mx, my + 4); ctx.lineTo(mx - 4, my + 11); ctx.lineTo(mx + 4, my + 11); ctx.fill();
      for (let i = 0; i < 4; i++) ctx.fillRect(mx - 10 + i * 6, my + 16, 3, 7);
      // 幽灵灯火
      for (let i = 0; i < 7; i++) {
        const x = wrap(i * 69 + Math.sin(t * 0.7 + i * 1.7) * 22 - cam * 0.3, 290) - 16;
        const y = 104 + Math.sin(t * 1.1 + i * 2.1) * 18 + (i % 3) * 20;
        ctx.fillStyle = 'rgba(130,255,210,' + (0.10 + 0.05 * Math.sin(t * 3 + i)).toFixed(3) + ')';
        RLcircle(ctx, x, y, 9, 'rgba(130,255,210,0.12)');
        ctx.fillStyle = 'rgba(150,255,220,0.75)'; ctx.fillRect(x - 1, y - 2, 3, 4);
      }
      // 断壁残垣
      ctx.fillStyle = '#150c24';
      for (let i = 0; i < 6; i++) {
        const x = wrap(i * 78 - cam * 0.4, 430) - 60, h = 46 + (i * 37 % 44), w = 16 + (i % 2) * 8;
        ctx.fillRect(x, 206 - h, w, h + 30);
        ctx.fillStyle = '#1e1232'; ctx.fillRect(x - 3, 206 - h, w + 6, 5); ctx.fillRect(x + 2, 206 - h + 12, 3, 12);
        ctx.fillStyle = '#150c24';
      }
      // 低雾
      const g = ctx.createLinearGradient(0, 180, 0, 240);
      g.addColorStop(0, 'rgba(120,90,180,0)'); g.addColorStop(1, 'rgba(120,90,180,0.25)');
      ctx.fillStyle = g; ctx.fillRect(0, 180, 256, 60);
    },

    drill: function (ctx, t, cam) {
      grad(ctx, '#150c07', '#3d2213');
      // 远洞壁
      ctx.fillStyle = '#1e110a';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(256, 0);
      for (let x = 256; x >= 0; x -= 16) {
        const wx = x + cam * 0.1;
        ctx.lineTo(x, 60 + Math.sin(wx * 0.04) * 16 + Math.sin(wx * 0.11) * 8);
      }
      ctx.fill();
      // 支撑木架
      for (let i = 0; i < 4; i++) {
        const x = wrap(i * 150 - cam * 0.45, 560) - 90;
        ctx.fillStyle = '#2a170c'; ctx.fillRect(x, 0, 10, 240); ctx.fillRect(x + 112, 0, 10, 240);
        ctx.fillRect(x - 6, 24, 134, 9);
        ctx.fillStyle = '#3a2111'; ctx.fillRect(x, 0, 3, 240); ctx.fillRect(x + 112, 0, 3, 240); ctx.fillRect(x - 6, 24, 134, 2);
        // 矿灯
        const lx = x + 56, ly = 44 + Math.sin(t * 2 + i) * 1;
        ctx.fillStyle = '#1a0e08'; ctx.fillRect(lx - 1, 33, 2, 8);
        ctx.fillStyle = 'rgba(255,180,70,0.16)'; RLcircle(ctx, lx, ly + 4, 16, 'rgba(255,180,70,0.14)');
        ctx.fillStyle = '#ffcf6b'; ctx.fillRect(lx - 3, ly, 6, 7); ctx.fillStyle = '#fff3c4'; ctx.fillRect(lx - 1, ly + 1, 2, 4);
      }
      // 落尘
      for (let i = 0; i < 30; i++) {
        const x = wrap(i * 83 - t * 8 - cam * 0.7, 280) - 8, y = wrap(i * 57 + t * (26 + (i % 4) * 14), 250) - 5;
        ctx.fillStyle = 'rgba(210,170,120,0.32)'; ctx.fillRect(x, y, 1, 2);
      }
      // 底部阴影
      const g = ctx.createLinearGradient(0, 190, 0, 240);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
      ctx.fillStyle = g; ctx.fillRect(0, 190, 256, 50);
    },

    fortress: function (ctx, t, cam) {
      grad(ctx, '#16050d', '#5c1322');
      // 乌云
      for (let i = 0; i < 5; i++) {
        const x = wrap(i * 96 - t * 8 - cam * 0.05, 440) - 80;
        RLcircle(ctx, x, 44 + (i % 2) * 22, 30, 'rgba(30,8,18,0.6)');
        RLcircle(ctx, x + 30, 50 + (i % 2) * 22, 22, 'rgba(30,8,18,0.5)');
      }
      // 闪电
      const cyc = t % 3.6;
      if (cyc < 0.14 || (cyc > 0.24 && cyc < 0.32)) {
        ctx.fillStyle = 'rgba(255,220,230,0.10)'; ctx.fillRect(0, 0, 256, 240);
        const bx = 60 + wrap(Math.floor(t / 3.6) * 73, 140);
        ctx.fillStyle = '#ffe8f0';
        let px = bx, py = 0;
        for (let k = 0; k < 9; k++) { const nx = px + (k % 2 ? 6 : -5) + (k % 3), ny = py + 10; ctx.fillRect(Math.min(px, nx), py, 2, ny - py + 1); px = nx; py = ny; }
      }
      // 远方城堡
      const rnd = RM.rng(71);
      for (let i = 0; i < 8; i++) {
        const x = wrap(i * 52 - cam * 0.12, 430) - 50, w = 28 + Math.floor(rnd() * 18), h = 50 + Math.floor(rnd() * 70);
        ctx.fillStyle = '#2a0a18'; ctx.fillRect(x, 208 - h, w, h + 40);
        if (i % 2 === 0) { ctx.beginPath(); ctx.moveTo(x - 3, 208 - h); ctx.lineTo(x + w / 2, 208 - h - 18); ctx.lineTo(x + w + 3, 208 - h); ctx.fill(); }
        ctx.fillStyle = 'rgba(255,200,90,' + (0.5 + 0.4 * Math.sin(t * 3 + i)).toFixed(2) + ')';
        ctx.fillRect(x + 7, 208 - h + 14, 3, 5); ctx.fillRect(x + w - 12, 208 - h + 26, 3, 5);
      }
      // 锁链
      ctx.strokeStyle = '#3a1020'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const x = wrap(i * 110 + 40 - cam * 0.3, 380) - 50;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + Math.sin(t * 0.6 + i) * 5, 120); ctx.stroke();
        ctx.fillStyle = '#4a1526'; for (let k = 0; k < 7; k++) ctx.fillRect(x - 2 + Math.sin(t * 0.6 + i) * k, 6 + k * 15, 5, 8);
      }
      const g = ctx.createLinearGradient(0, 170, 0, 240);
      g.addColorStop(0, 'rgba(255,60,80,0)'); g.addColorStop(1, 'rgba(255,60,80,0.14)');
      ctx.fillStyle = g; ctx.fillRect(0, 170, 256, 70);
    }
  };
  // 背景里用小圆
  function RLcircle(ctx, cx, cy, r, color) {
    const prev = ctx.fillStyle;
    RM.pxCircle(ctx, cx, cy, r, color);
    ctx.fillStyle = prev;
  }

  // ============================================================
  // 8 位机器人首领关卡 + 最终要塞
  // ============================================================
  function buildToad() {
    const b = new Builder(10, 'toad');
    groundBase(b, [[21, 3], [50, 4], [91, 3], [118, 3]]);
    b.setStart(2, 13);
    // s0
    b.enemy('walker', 9, 12); b.plat(11, 10, 3); b.item('small', 12, 9);
    // s1
    b.plat(20, 10, 3); b.enemy('hopper', 27, 12); b.item('small', 25, 8); b.block(29, 12, 1, 1);
    // s2
    b.block(35, 12, 2, 1); b.enemy('met', 40, 12); b.ladder(42, 9, 12); b.plat(43, 9, 4); b.item('life', 45, 7);
    // s3
    b.plat(50, 11, 2); b.plat(53, 10, 2); b.enemy('flyer', 52, 5); b.enemy('walker', 58, 12); b.setCheckpoint(56, 13);
    // s4
    b.block(68, 11, 4, 2); b.enemy('turret', 70, 10); b.enemy('walker', 75, 12); b.plat(73, 9, 3); b.item('small', 75, 8);
    // s5
    b.enemy('hopper', 83, 12); b.enemy('met', 87, 12); b.spikes(85, 12, 2); b.plat(90, 11, 2); b.plat(93, 10, 2); b.enemy('flyer', 92, 5);
    // s6
    stairsUp(b, 98, 3); b.block(101, 10, 4, 3); b.enemy('turret', 103, 9); b.item('weapon', 102, 8);
    stairsDown(b, 105, 2); b.enemy('walker', 110, 12);
    // s7
    b.spikes(115, 12, 2); b.plat(117, 11, 2); b.plat(120, 10, 2); b.enemy('flyer', 119, 5); b.enemy('walker', 124, 12);
    // s8
    b.plat(131, 10, 4); b.item('big', 133, 9); b.enemy('met', 130, 12); b.enemy('hopper', 137, 12);
    b.arena();
    return b;
  }

  function buildBright() {
    const b = new Builder(10, 'bright');
    groundBase(b, [[23, 3], [47, 4], [79, 4], [103, 3], [131, 3]]);
    b.setStart(2, 13);
    // s0
    b.plat(5, 10, 3); b.plat(9, 8, 3); b.item('small', 10, 7); b.enemy('walker', 12, 12);
    // s1
    b.enemy('met', 18, 12); b.plat(22, 11, 2); b.plat(25, 10, 2); b.enemy('turret', 29, 12);
    // s2
    stairsUp(b, 34, 3); b.block(37, 10, 3, 3); b.item('small', 38, 9);
    stairsDown(b, 40, 2); b.enemy('charger', 44, 12);
    // s3
    b.plat(46, 11, 2); b.plat(49, 10, 2); b.enemy('flyer', 48, 6); b.enemy('flyer', 52, 4); b.item('small', 51, 7); b.setCheckpoint(55, 13);
    // s4
    b.pillar(60, 2); b.pillar(63, 2); b.pillar(66, 2); b.enemy('turret', 63, 10); b.enemy('met', 70, 12);
    // s5
    b.plat(78, 11, 2); b.plat(81, 10, 2); b.spikes(88, 12, 2); b.enemy('hopper', 91, 12);
    // s6
    b.block(94, 11, 2, 2); b.plat(96, 9, 6); b.item('life', 99, 8); b.enemy('turret', 100, 8); b.block(102, 11, 2, 2);
    // s7
    b.plat(105, 10, 2); b.enemy('flyer', 104, 5); b.enemy('walker', 108, 12);
    b.spikes(110, 12, 2); b.enemy('met', 114, 12); b.plat(112, 10, 3);
    // s8
    b.pillar(121, 2); b.pillar(125, 2); b.pillar(129, 2); b.enemy('charger', 137, 12); b.enemy('hopper', 133, 12);
    b.plat(134, 10, 3); b.item('weapon', 135, 9);
    b.arena();
    return b;
  }

  function buildPharaoh() {
    const b = new Builder(10, 'pharaoh');
    groundBase(b, [[18, 3], [40, 4], [68, 4], [95, 4], [122, 3]]);
    b.setStart(2, 13);
    // s0
    b.enemy('walker', 8, 12); b.plat(11, 10, 3); b.item('small', 12, 9);
    // s1
    b.plat(17, 11, 2); b.plat(20, 10, 2); b.spikes(25, 12, 2); b.enemy('met', 28, 12); b.block(30, 11, 3, 2); b.item('small', 31, 10);
    // s2
    b.enemy('turret', 36, 12); b.plat(39, 11, 2); b.plat(42, 10, 2); b.plat(45, 11, 2); b.enemy('flyer', 41, 5); b.enemy('hopper', 48, 12);
    // s3
    stairsUp(b, 52, 3); b.block(55, 10, 3, 3); b.item('life', 56, 8); b.enemy('hopper', 57, 9);
    stairsDown(b, 58, 2); b.setCheckpoint(62, 13); b.enemy('hopper', 63, 12); b.spikes(65, 12, 2);
    // s4
    b.plat(67, 11, 2); b.plat(70, 10, 2); b.enemy('flyer', 69, 5); b.enemy('met', 75, 12); b.block(76, 11, 2, 2); b.enemy('turret', 77, 10);
    // s5
    b.plat(95, 11, 2); b.plat(98, 9, 2); b.plat(101, 11, 2); b.enemy('flyer', 96, 4); b.enemy('flyer', 100, 6);
    b.spikes(104, 12, 2); b.enemy('met', 107, 12);
    // s6
    b.block(110, 11, 4, 2); b.enemy('turret', 112, 10); b.plat(114, 10, 4); b.item('weapon', 116, 9);
    // s7
    b.enemy('walker', 118, 12); b.plat(121, 11, 2); b.plat(124, 10, 2); b.enemy('hopper', 128, 12); b.spikes(131, 12, 2);
    // s8
    b.block(134, 12, 1, 1); b.block(135, 11, 1, 2); b.block(136, 10, 1, 3); b.block(137, 10, 4, 3);
    b.item('big', 139, 9); b.enemy('met', 142, 12);
    b.arena();
    return b;
  }

  function buildRing() {
    const b = new Builder(10, 'ring');
    groundBase(b, [[15, 3], [38, 4], [61, 5], [90, 4], [117, 4]]);
    b.setStart(2, 13);
    // s0
    b.plat(6, 10, 3); b.item('small', 7, 9); b.enemy('walker', 10, 12); b.enemy('hopper', 13, 12);
    // s1
    b.plat(14, 11, 2); b.plat(17, 10, 2); b.enemy('met', 21, 12); b.block(23, 12, 2, 1); b.plat(24, 10, 3); b.enemy('hopper', 27, 12);
    // s2
    b.plat(37, 11, 2); b.plat(40, 10, 2); b.enemy('flyer', 39, 5); b.enemy('flyer', 43, 4); b.item('small', 41, 7); b.enemy('charger', 46, 12);
    // s3
    stairsUp(b, 50, 3); b.block(53, 10, 3, 3); b.enemy('hopper', 54, 9);
    stairsDown(b, 56, 2); b.setCheckpoint(59, 13); b.enemy('met', 58, 12);
    // s4
    b.plat(60, 11, 2); b.plat(63, 9, 2); b.plat(66, 11, 2); b.enemy('flyer', 62, 4);
    b.enemy('turret', 70, 12); b.enemy('met', 73, 12); b.plat(72, 10, 3); b.item('big', 74, 9);
    // s5
    b.block(78, 11, 4, 2); b.enemy('turret', 80, 10); b.plat(82, 10, 4); b.item('life', 84, 9); b.enemy('walker', 88, 12);
    // s6
    b.plat(89, 11, 2); b.plat(92, 10, 2); b.enemy('met', 97, 12); b.enemy('hopper', 100, 12);
    b.plat(102, 10, 4); b.item('weapon', 104, 9);
    // s7
    b.plat(116, 11, 2); b.plat(119, 10, 2); b.plat(122, 11, 2); b.enemy('flyer', 118, 5);
    b.spikes(125, 12, 2); b.enemy('met', 128, 12); b.enemy('hopper', 133, 12); b.plat(130, 10, 3); b.item('small', 131, 9);
    // s8
    b.block(134, 12, 2, 1); b.enemy('walker', 137, 12); b.spikes(138, 12, 2); b.enemy('met', 141, 12);
    b.arena();
    return b;
  }

  function buildDust() {
    const b = new Builder(10, 'dust');
    groundBase(b, [[20, 3], [44, 4], [70, 4], [98, 4], [124, 4]]);
    b.setStart(2, 13);
    // s0
    b.block(7, 12, 2, 1); b.enemy('walker', 10, 12); b.plat(11, 10, 4); b.item('small', 13, 9); b.enemy('met', 14, 12);
    // s1
    b.plat(19, 11, 2); b.plat(22, 10, 2); b.enemy('hopper', 26, 12); b.spikes(28, 12, 2); b.block(30, 10, 2, 3); b.enemy('turret', 31, 9);
    // s2
    b.enemy('met', 41, 12); b.plat(43, 11, 2); b.plat(46, 10, 2); b.enemy('flyer', 45, 5); b.enemy('charger', 52, 12); b.plat(54, 10, 3); b.item('small', 55, 9);
    // s3
    b.block(58, 11, 2, 2); b.block(60, 9, 2, 4); b.enemy('turret', 61, 8); b.item('life', 63, 7);
    b.setCheckpoint(65, 13); b.spikes(66, 12, 2);
    // s4
    b.plat(69, 11, 2); b.plat(72, 10, 2); b.enemy('flyer', 71, 5); b.enemy('walker', 77, 12); b.enemy('met', 80, 12); b.plat(78, 10, 4); b.item('small', 80, 9);
    // s5
    b.enemy('turret', 95, 12); b.plat(97, 11, 2); b.plat(100, 10, 2); b.enemy('hopper', 105, 12); b.spikes(107, 12, 2);
    b.block(109, 11, 3, 2); b.enemy('turret', 110, 10);
    // s6
    b.plat(113, 10, 4); b.item('weapon', 115, 9); b.enemy('walker', 112, 12); b.enemy('hopper', 119, 12); b.block(120, 12, 2, 1);
    // s7
    b.plat(123, 11, 2); b.plat(126, 10, 2); b.enemy('met', 131, 12); b.enemy('charger', 134, 12); b.spikes(137, 12, 2);
    // s8
    b.enemy('walker', 140, 12); b.item('big', 139, 11);
    b.arena();
    return b;
  }

  function buildDive() {
    const b = new Builder(10, 'dive');
    groundBase(b, [[19, 4], [41, 4], [63, 5], [88, 4], [110, 4], [128, 4]]);
    b.setStart(2, 13);
    // s0
    b.enemy('walker', 7, 12); b.plat(9, 10, 3); b.plat(12, 8, 3); b.item('small', 13, 7); b.enemy('hopper', 15, 12);
    // s1
    b.plat(18, 11, 2); b.plat(21, 10, 2); b.plat(24, 11, 2); b.enemy('flyer', 20, 5); b.enemy('flyer', 25, 6);
    b.enemy('turret', 28, 12); b.block(30, 11, 2, 2); b.enemy('met', 34, 12);
    // s2
    b.plat(40, 11, 2); b.plat(43, 10, 2); b.spikes(48, 12, 2); b.enemy('hopper', 51, 12); b.plat(50, 10, 3); b.item('big', 52, 9);
    // s3
    b.enemy('met', 58, 12); b.setCheckpoint(59, 13); b.plat(62, 11, 2); b.plat(65, 9, 2); b.plat(68, 11, 2);
    b.enemy('flyer', 64, 5); b.enemy('flyer', 66, 4);
    // s4
    b.plat(72, 10, 3); b.item('life', 73, 9); b.enemy('charger', 76, 12); b.block(78, 11, 3, 2); b.enemy('turret', 79, 10);
    // s5
    b.plat(87, 11, 2); b.plat(90, 10, 2); b.enemy('flyer', 89, 5); b.enemy('met', 95, 12); b.spikes(97, 12, 2);
    // s6
    b.enemy('hopper', 105, 12); b.enemy('hopper', 108, 12); b.plat(109, 11, 2); b.plat(112, 10, 2);
    b.enemy('turret', 117, 12); b.plat(117, 10, 4); b.item('weapon', 119, 9);
    // s7
    b.enemy('met', 124, 12); b.plat(127, 11, 2); b.plat(130, 10, 2); b.spikes(135, 12, 2); b.block(137, 11, 2, 2); b.enemy('hopper', 141, 12);
    // s8
    b.enemy('flyer', 142, 5); b.item('small', 140, 11); b.enemy('walker', 138, 12);
    b.arena();
    return b;
  }

  function buildSkull() {
    const b = new Builder(10, 'skull');
    groundBase(b, [[17, 3], [39, 4], [58, 4], [79, 5], [102, 4], [121, 4]]);
    b.setStart(2, 13);
    // s0
    b.spikes(8, 12, 2); b.enemy('walker', 11, 12); b.plat(9, 10, 3); b.item('small', 10, 9);
    // s1
    b.plat(16, 11, 2); b.plat(19, 10, 2); b.enemy('met', 23, 12); b.plat(22, 10, 3); b.enemy('hopper', 27, 12); b.block(28, 11, 2, 2);
    // s2
    b.plat(38, 11, 2); b.plat(41, 10, 2); b.enemy('flyer', 40, 5); b.enemy('charger', 46, 12); b.spikes(48, 12, 2); b.enemy('met', 51, 12);
    // s3
    b.enemy('walker', 55, 12); b.setCheckpoint(54, 13); b.plat(57, 11, 2); b.plat(60, 10, 2); b.enemy('hopper', 65, 12); b.plat(64, 10, 3); b.item('life', 66, 9);
    // s4
    b.plat(78, 11, 2); b.plat(81, 9, 2); b.plat(84, 11, 2); b.enemy('flyer', 80, 5); b.enemy('flyer', 82, 4);
    b.enemy('met', 88, 12); b.block(87, 11, 3, 2); b.enemy('turret', 88, 10);
    // s5
    b.spikes(92, 12, 2); b.enemy('hopper', 95, 12); b.plat(93, 10, 3); b.item('big', 95, 9);
    b.plat(101, 11, 2); b.plat(104, 10, 2); b.enemy('flyer', 103, 5);
    // s6
    stairsUp(b, 109, 3); b.block(112, 10, 3, 3); b.enemy('turret', 113, 9); b.item('weapon', 114, 8);
    stairsDown(b, 115, 2);
    // s7
    b.plat(120, 11, 2); b.plat(123, 10, 2); b.enemy('met', 128, 12); b.spikes(130, 12, 2); b.enemy('charger', 133, 12); b.plat(131, 10, 3); b.item('small', 132, 9);
    // s8
    b.enemy('hopper', 137, 12); b.enemy('met', 141, 12);
    b.arena();
    return b;
  }

  function buildDrill() {
    const b = new Builder(10, 'drill');
    groundBase(b, [[18, 3], [36, 4], [57, 5], [77, 4], [123, 5]]);
    b.setStart(2, 13);
    // s0
    b.block(6, 12, 2, 1); b.enemy('walker', 9, 12); b.plat(10, 10, 3); b.item('small', 11, 9); b.enemy('hopper', 14, 12);
    // s1
    b.plat(17, 11, 2); b.plat(20, 10, 2); b.enemy('charger', 23, 12); b.enemy('met', 27, 12); b.block(29, 11, 3, 2);
    // s2
    b.plat(35, 11, 2); b.plat(38, 10, 2); b.enemy('flyer', 37, 5); b.enemy('hopper', 44, 12); b.spikes(46, 12, 2); b.plat(43, 10, 3); b.item('small', 44, 9);
    // s3
    b.enemy('met', 51, 12); b.setCheckpoint(52, 13); b.plat(56, 11, 2); b.plat(59, 9, 2); b.plat(62, 11, 2);
    b.enemy('walker', 65, 12); b.block(66, 11, 2, 2); b.enemy('turret', 68, 12);
    // s4
    b.plat(76, 11, 2); b.plat(79, 10, 2); b.enemy('charger', 83, 12); b.plat(82, 10, 4); b.item('life', 84, 9); b.spikes(87, 12, 2); b.enemy('hopper', 90, 12);
    // s5
    b.plat(98, 11, 2); b.plat(101, 10, 2); b.enemy('met', 95, 12); b.block(105, 11, 3, 2); b.enemy('turret', 106, 10); b.item('big', 109, 8);
    // s6
    b.plat(114, 10, 4); b.item('weapon', 116, 9); b.enemy('hopper', 118, 12);
    // s7
    b.plat(122, 11, 2); b.plat(125, 9, 2); b.plat(128, 11, 2); b.enemy('flyer', 124, 5); b.enemy('flyer', 126, 4);
    // s8
    b.enemy('met', 133, 12); b.item('small', 135, 11); b.enemy('charger', 138, 12);
    b.arena();
    return b;
  }

  function buildFortress() {
    const b = new Builder(10, 'fortress');
    groundBase(b, [[20, 3], [44, 4], [70, 4], [96, 4], [120, 3]]);
    b.setStart(2, 13);
    // s0
    b.enemy('walker', 8, 12); b.plat(10, 10, 3); b.item('small', 11, 9); b.enemy('turret', 14, 12);
    // s1
    b.plat(19, 11, 2); b.plat(22, 10, 2); b.enemy('met', 27, 12); b.spikes(30, 12, 2); b.block(32, 11, 2, 2);
    // s2
    b.plat(43, 11, 2); b.plat(46, 10, 2); b.enemy('flyer', 45, 5); b.enemy('hopper', 52, 12); b.block(53, 11, 3, 2); b.enemy('turret', 54, 10);
    // s3
    b.enemy('met', 57, 12); b.setCheckpoint(58, 13); b.enemy('charger', 62, 12); b.plat(60, 10, 4); b.item('big', 62, 9); b.spikes(66, 12, 2);
    // s4
    b.plat(69, 11, 2); b.plat(72, 10, 2); b.enemy('flyer', 71, 5); b.enemy('turret', 77, 12); b.enemy('met', 81, 12); b.plat(79, 10, 3);
    // s5
    b.enemy('charger', 88, 12); b.spikes(91, 12, 2); b.enemy('hopper', 94, 12); b.plat(95, 11, 2); b.plat(98, 10, 2);
    // s6
    b.block(104, 11, 3, 2); b.enemy('turret', 105, 10); b.plat(103, 9, 4); b.item('weapon', 105, 8);
    // s7
    b.enemy('met', 114, 12); b.spikes(116, 12, 2); b.plat(119, 11, 2); b.plat(122, 10, 2); b.enemy('flyer', 121, 5); b.enemy('walker', 126, 12);
    // s8
    b.enemy('hopper', 133, 12); b.enemy('met', 137, 12); b.item('big', 140, 11);
    b.arena();
    return b;
  }

  // ============================================================
  // 关卡定义
  // ============================================================
  const STAGES = [
    { id: 'toad', boss: 'toad', name: 'TOAD MAN', cn: '青蛙人', place: '雨水处理厂', theme: 'toad', track: 'toad', weak: 'ring', build: buildToad },
    { id: 'bright', boss: 'bright', name: 'BRIGHT MAN', cn: '闪光人', place: '电力工厂', theme: 'bright', track: 'bright', weak: 'rain', build: buildBright },
    { id: 'pharaoh', boss: 'pharaoh', name: 'PHARAOH MAN', cn: '法老人', place: '沙漠金字塔', theme: 'pharaoh', track: 'pharaoh', weak: 'flash', build: buildPharaoh },
    { id: 'ring', boss: 'ring', name: 'RING MAN', cn: '圆环人', place: '圆环游乐场', theme: 'ring', track: 'ring', weak: 'pharaoh', build: buildRing },
    { id: 'dust', boss: 'dust', name: 'DUST MAN', cn: '尘埃人', place: '垃圾处理厂', theme: 'dust', track: 'dust', weak: 'drill', build: buildDust },
    { id: 'dive', boss: 'dive', name: 'DIVE MAN', cn: '潜水人', place: '海底基地', theme: 'dive', track: 'dive', weak: 'skull', build: buildDive },
    { id: 'skull', boss: 'skull', name: 'SKULL MAN', cn: '骷髅人', place: '骸骨遗迹', theme: 'skull', track: 'skull', weak: 'dust', build: buildSkull },
    { id: 'drill', boss: 'drill', name: 'DRILL MAN', cn: '钻头人', place: '矿山隧道', theme: 'drill', track: 'drill', weak: 'dive', build: buildDrill }
  ];

  const FINAL_STAGE = {
    id: 'fortress', boss: 'wily', name: 'DR. WILY', cn: '威利博士', place: '威利要塞', theme: 'fortress', track: 'fortress',
    weak: '', build: buildFortress,
    bossRush: ['pharaoh', 'ring', 'dust', 'drill'],
    finalBoss: 'wily'
  };

  // ============================================================
  // 运行时关卡对象
  // ============================================================
  function createStage(def) {
    const b = def.build();
    const arenaCol = b.cols - 16;
    const stage = {
      def: def,
      b: b,
      cols: b.cols,
      rows: ROWS,
      grid: b.grid,
      theme: THEMES[def.theme],
      themeKey: def.theme,
      map: null,   // 高清渲染：瓦片由 tiles.js 按主题实时拼贴
      pxW: b.cols * TS,
      pxH: ROWS * TS,
      arenaX: arenaCol * TS,              // 竞技场左边界 / 锁定后相机 x
      triggerX: arenaCol * TS + 104,
      spawns: b.spawns,
      start: { x: b.start.tx * TS + 2, y: b.start.ty * TS - 22 },
      checkpoint: { x: b.checkpoint.tx * TS + 2, y: b.checkpoint.ty * TS - 22 }
    };
    return stage;
  }

  RM.Stages = { STAGES, FINAL_STAGE, create: createStage, THEMES, BG };
})();
