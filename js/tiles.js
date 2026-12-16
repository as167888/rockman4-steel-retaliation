/* tiles.js — 高清矢量瓦片：按主题缓存材质精灵，逐屏拼接绘制 */
(function () {
  'use strict';
  const RM = window.RM;
  const K = RM.K, T = RM.T, D = RM.Draw;
  const cache = new Map();

  const ACC = {
    toad:     { top: '#93f6cf', top2: '#1f7a63', accent: '#ffd86b', glow: '#5ff5c0', metal: '#c9d6df' },
    bright:   { top: '#fff08a', top2: '#b58a16', accent: '#ffe14a', glow: '#ffd84a', metal: '#aeb9ff' },
    pharaoh:  { top: '#ffeab0', top2: '#b07f2c', accent: '#7fe8ff', glow: '#ffd27a', metal: '#ffe7a3' },
    ring:     { top: '#ffd3e6', top2: '#c9487f', accent: '#7fe4ff', glow: '#ff8fc8', metal: '#ffe8f2' },
    dust:     { top: '#ffbe70', top2: '#915f22', accent: '#ffb347', glow: '#ffb347', metal: '#d9c3a0' },
    dive:     { top: '#a9ecff', top2: '#1f6ea8', accent: '#7ff0e0', glow: '#6fdcff', metal: '#bfe9ff' },
    skull:    { top: '#e3d5ff', top2: '#584196', accent: '#b79bff', glow: '#b79bff', metal: '#efe6ff' },
    drill:    { top: '#f0b477', top2: '#7c4920', accent: '#ffd23e', glow: '#ffb347', metal: '#e6c08a' },
    fortress: { top: '#ff8095', top2: '#7e1c31', accent: '#ffd23e', glow: '#ff5a72', metal: '#ffc2cf' }
  };

  function newCanvas() {
    const c = document.createElement('canvas');
    c.width = 16 * K; c.height = 16 * K;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = true;
    x.scale(K, K);
    return { c: c, x: x };
  }
  function glowDot(x, cx, cy, r, color, a) {
    D.glow(x, cx, cy, r * 3.2, color, a === undefined ? 0.5 : a);
    x.fillStyle = color; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  }

  // ---------- 实心块 ----------
  function buildSolid(themeKey, pal, acc, top, left, right, variant) {
    const cv = newCanvas(), x = cv.x, S = 16, style = RM.THEMES[themeKey].style;
    const g = x.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, RM.shade(pal.base, 0.16));
    g.addColorStop(0.5, pal.base);
    g.addColorStop(1, RM.shade(pal.base, -0.3));
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(0, 0, S, 0.7); x.fillRect(0, 0, 0.7, S);
    x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(0, S - 0.9, S, 0.9); x.fillRect(S - 0.8, 0, 0.8, S);

    if (style === 'brick') {
      x.strokeStyle = 'rgba(6,20,18,0.5)'; x.lineWidth = 0.9;
      x.beginPath(); x.moveTo(0, 5.4); x.lineTo(S, 5.4); x.moveTo(0, 10.8); x.lineTo(S, 10.8); x.stroke();
      const off = variant ? 5 : 11;
      x.beginPath(); x.moveTo(off, 0); x.lineTo(off, 5.4); x.moveTo(off - 5, 5.4); x.lineTo(off - 5, 10.8); x.moveTo(off, 10.8); x.lineTo(off, S); x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(2, 1.8, 4, 0.8); x.fillRect(2, 7.2, 5, 0.8);
      if (variant) { x.fillStyle = 'rgba(150,255,200,0.28)'; x.fillRect(9, 12.2, 4, 1.4); x.fillRect(10, 11.2, 2, 1); }
    } else if (style === 'metal') {
      D.fillRR(x, 2, 2, 12, 12, 2, 'rgba(8,10,30,0.34)');
      D.strokeRR(x, 2, 2, 12, 12, 2, 'rgba(170,190,255,0.38)', 0.7);
      x.fillStyle = 'rgba(255,255,255,0.10)'; x.fillRect(4, 3.4, 8, 0.8);
      for (const p of [[3.6, 3.6], [12.4, 3.6], [3.6, 12.4], [12.4, 12.4]]) {
        D.fillEll(x, p[0], p[1], 0.95, 0.95, 'rgba(230,236,255,0.75)');
        D.fillEll(x, p[0] - 0.25, p[1] - 0.25, 0.4, 0.4, 'rgba(255,255,255,0.85)');
      }
      glowDot(x, 8, 8, variant ? 1.1 : 0.7, acc.accent, variant ? 0.55 : 0.25);
      if (variant) { x.strokeStyle = 'rgba(255,225,74,0.7)'; x.lineWidth = 0.8; x.beginPath(); x.moveTo(6, 10); x.lineTo(10, 10); x.stroke(); }
    } else if (style === 'sand') {
      x.strokeStyle = 'rgba(80,50,18,0.42)'; x.lineWidth = 0.8;
      x.beginPath(); x.moveTo(0, 5.6); x.lineTo(S, 5.6); x.moveTo(0, 11); x.lineTo(S, 11); x.stroke();
      x.fillStyle = 'rgba(255,245,210,0.24)'; x.fillRect(0, 0.6, S, 0.8); x.fillRect(1, 5.9, S - 2, 0.7);
      // 太阳/荷鲁斯之眼小刻纹
      x.save(); x.translate(8, 8.3); x.rotate(variant ? 0.78 : 0);
      x.strokeStyle = 'rgba(90,55,18,0.55)'; x.lineWidth = 0.8;
      x.beginPath(); x.arc(0, 0, 1.9, 0, Math.PI * 2); x.stroke();
      x.fillStyle = RM.rgba(acc.accent, 0.75); x.beginPath(); x.arc(0, 0, 0.8, 0, Math.PI * 2); x.fill();
      x.restore();
      x.fillStyle = 'rgba(255,240,190,0.5)'; x.fillRect(2 + (variant ? 6 : 1), 2.6, 1, 1); x.fillRect(11 - (variant ? 5 : 0), 13.2, 1.4, 0.8);
    } else if (style === 'circus') {
      x.fillStyle = 'rgba(255,255,255,0.14)'; x.fillRect(2, 0, 4, S); x.fillRect(10, 0, 4, S);
      x.fillStyle = 'rgba(50,10,50,0.16)'; x.fillRect(6, 0, 1, S); x.fillRect(14, 0, 1, S);
      x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.moveTo(1.5, 10); x.lineTo(6, 1.5); x.lineTo(8.4, 1.5); x.lineTo(3.9, 10); x.closePath(); x.fill();
      glowDot(x, 8, 7.2 + (variant ? 5 : 0), 1.05, '#fff6c9', 0.5);
      x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 0.6; x.beginPath(); x.arc(8, 7.2 + (variant ? 5 : 0), 2, 0, Math.PI * 2); x.stroke();
    } else if (style === 'trash') {
      D.fillRR(x, 1.6, 2.2, 6.2, 5.2, 1.2, 'rgba(255,255,255,0.09)');
      D.fillRR(x, 8.2, 8.2, 6.2, 5.6, 1.2, 'rgba(0,0,0,0.16)');
      x.fillStyle = 'rgba(60,40,25,0.5)';
      x.fillRect(2, 2.2, 5, 0.8); x.fillRect(8.6, 8.2, 5, 0.8);
      D.fillEll(x, 3.4, 4.4, 0.9, 0.9, 'rgba(225,205,170,0.75)');
      D.fillEll(x, 12.4, 11.6, 0.9, 0.9, 'rgba(225,205,170,0.75)');
      // 橙色警示条
      x.save(); x.beginPath(); x.rect(1, 12.2, 7.6, 2.1); x.clip();
      x.fillStyle = acc.accent; x.fillRect(1, 12.2, 7.6, 2.1);
      x.fillStyle = 'rgba(40,25,12,0.65)';
      for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(1 + i * 3, 14.3); x.lineTo(2.6 + i * 3, 12.2); x.lineTo(4 + i * 3, 12.2); x.lineTo(2.4 + i * 3, 14.3); x.fill(); }
      x.restore();
    } else if (style === 'sea') {
      x.strokeStyle = 'rgba(190,240,255,0.32)'; x.lineWidth = 0.85;
      x.beginPath(); x.moveTo(1, 5.4); x.quadraticCurveTo(4, 3.6, 7.5, 5.4); x.quadraticCurveTo(11, 7, 15, 5); x.stroke();
      x.beginPath(); x.moveTo(1, 11.4); x.quadraticCurveTo(4.5, 9.6, 8, 11.4); x.quadraticCurveTo(11.5, 13, 15, 11); x.stroke();
      x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.ellipse(4.6, 2.4, 2.4, 0.8, -0.3, 0, Math.PI * 2); x.fill();
      D.fillEll(x, 11.6, 8.2 + (variant ? 2 : -1.5), 1.15, 1.15, 'rgba(200,245,255,0.16)');
      x.strokeStyle = 'rgba(200,245,255,0.45)'; x.lineWidth = 0.6; x.beginPath(); x.arc(11.6, 8.2 + (variant ? 2 : -1.5), 1.15, 0, Math.PI * 2); x.stroke();
    } else if (style === 'bone') {
      x.fillStyle = 'rgba(18,10,36,0.55)'; x.fillRect(1.4, 1.6, 13.2, 12.8);
      D.strokeRR(x, 1.4, 1.6, 13.2, 12.8, 1.4, 'rgba(216,196,255,0.28)', 0.7);
      x.strokeStyle = 'rgba(238,228,255,0.78)'; x.lineWidth = 1.25; x.lineCap = 'round';
      if (variant) {
        x.beginPath(); x.moveTo(4.6, 5); x.lineTo(11.4, 11); x.moveTo(11.4, 5); x.lineTo(4.6, 11); x.stroke();
      } else {
        // 肋骨状弧线
        x.beginPath(); x.moveTo(4.4, 4.6); x.quadraticCurveTo(8, 2.4, 11.6, 4.6); x.moveTo(4.4, 8); x.quadraticCurveTo(8, 5.8, 11.6, 8); x.moveTo(4.4, 11.4); x.quadraticCurveTo(8, 9.2, 11.6, 11.4); x.stroke();
      }
      glowDot(x, 8, 8, 0.95, acc.accent, 0.5);
    } else if (style === 'rock') {
      x.strokeStyle = 'rgba(40,20,8,0.45)'; x.lineWidth = 1.1; x.lineCap = 'round';
      x.beginPath(); x.moveTo(0, 6); x.quadraticCurveTo(4, 4, 8, 6.2); x.quadraticCurveTo(12, 8, 16, 5.6); x.stroke();
      x.beginPath(); x.moveTo(0, 12.4); x.quadraticCurveTo(5, 10.6, 9, 12.6); x.quadraticCurveTo(13, 14, 16, 12); x.stroke();
      x.strokeStyle = 'rgba(255,210,150,0.34)'; x.lineWidth = 0.8;
      x.beginPath(); x.moveTo(0, 5); x.quadraticCurveTo(4, 3, 8, 5.2); x.stroke();
      // 金矿颗粒
      glowDot(x, variant ? 4.2 : 11.6, variant ? 8.8 : 3.6, 0.95, '#ffd45e', 0.5);
      glowDot(x, variant ? 11.2 : 4.4, variant ? 13.2 : 9.4, 0.6, '#ffe9a8', 0.4);
    } else if (style === 'fortress' || style === 'tech') {
      D.fillRR(x, 1.8, 1.8, 12.4, 12.4, 1.6, 'rgba(15,4,12,0.36)');
      D.strokeRR(x, 1.8, 1.8, 12.4, 12.4, 1.6, 'rgba(255,170,190,0.32)', 0.7);
      // 金色警示斜纹
      x.save(); x.beginPath(); x.rect(2.6, 10.6, 10.8, 2.6); x.clip();
      x.fillStyle = acc.accent; x.fillRect(2.6, 10.6, 10.8, 2.6);
      x.fillStyle = 'rgba(40,8,16,0.78)';
      for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(1.4 + i * 3.4, 13.2); x.lineTo(3.4 + i * 3.4, 10.6); x.lineTo(5.2 + i * 3.4, 10.6); x.lineTo(3.2 + i * 3.4, 13.2); x.fill(); }
      x.restore();
      glowDot(x, 8, 6.3, variant ? 1.25 : 0.85, variant ? acc.accent : '#ff5a72', 0.55);
      x.fillStyle = 'rgba(255,255,255,0.20)'; x.fillRect(3.2, 2.8, 4.4, 0.7);
    }

    // 暴露的左右边缘
    if (left) { x.fillStyle = RM.rgba(acc.top, 0.5); x.fillRect(0, 0, 1, S); }
    if (right) { x.fillStyle = 'rgba(0,0,0,0.34)'; x.fillRect(S - 1.3, 0, 1.3, S); }

    // 顶层表面
    if (top) {
      const tg = x.createLinearGradient(0, 0, 0, 4.2);
      tg.addColorStop(0, acc.top); tg.addColorStop(0.4, RM.mix(acc.top, acc.top2, 0.35)); tg.addColorStop(1, acc.top2);
      x.fillStyle = tg; x.fillRect(0, 0, S, 3.4);
      x.fillStyle = 'rgba(255,255,255,0.68)'; x.fillRect(0, 0.25, S, 0.8);
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, 3.4, S, 0.9);
      x.fillStyle = RM.rgba(acc.top, 0.35); x.fillRect(0, 4.3, S, 0.5);
      // 主题顶层纹理
      if (style === 'brick') { x.fillStyle = 'rgba(10,60,45,0.4)'; for (let i = 0; i < 3; i++) { const px0 = 1.4 + ((i * 5.3 + (variant ? 2 : 0)) % 12); x.fillRect(px0, 1.1, 2.2, 0.8); } }
      else if (style === 'circus') { x.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 4; i++) D.fillEll(x, 2 + i * 4, 1.3, 0.9, 0.55, 'rgba(255,255,255,0.8)'); }
      else if (style === 'sand') { x.fillStyle = 'rgba(120,80,30,0.4)'; for (let i = 0; i < 4; i++) x.fillRect(1 + i * 4 + (variant ? 1 : 0), 1.5, 1.6, 0.8); }
      else if (style === 'trash') { x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillRect(2, 1, 3, 0.7); x.fillRect(10, 1, 2, 0.7); }
      else if (style === 'sea') { x.fillStyle = 'rgba(225,250,255,0.6)'; for (let i = 0; i < 3; i++) D.fillEll(x, 3 + i * 5, 1.5, 1.7, 0.55, 'rgba(225,250,255,0.6)'); }
      else if (style === 'bone') { x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(0, 1.1, S, 0.6); x.fillStyle = 'rgba(60,40,110,0.5)'; x.fillRect(3, 2.1, 1, 1.1); x.fillRect(12, 2.1, 1, 1.1); }
      else if (style === 'rock') { x.fillStyle = 'rgba(60,32,12,0.4)'; x.fillRect(4, 1.3, 2.4, 0.8); x.fillRect(11, 2, 1.8, 0.7); }
      else if (style === 'metal') { x.fillStyle = 'rgba(255,244,160,0.8)'; x.fillRect(4, 1.1, 8, 0.7); }
      else if (style === 'fortress') { x.fillStyle = 'rgba(30,6,12,0.55)'; x.fillRect(2, 1.2, 3, 0.9); x.fillRect(11, 1.2, 3, 0.9); }
    }
    return cv.c;
  }

  // ---------- 单向平台 ----------
  function buildPlat(themeKey, pal, acc, variant) {
    const cv = newCanvas(), x = cv.x, S = 16, style = RM.THEMES[themeKey].style;
    // 底部阴影
    D.fillRR(x, 1, 8, 14, 2.4, 1.2, 'rgba(0,0,0,0.28)');
    const g = x.createLinearGradient(0, 2, 0, 8);
    g.addColorStop(0, RM.shade(pal.plat, 0.45));
    g.addColorStop(0.45, pal.plat);
    g.addColorStop(1, pal.platDark);
    D.rr(x, 0.4, 2, 15.2, 5.6, 2.2); x.fillStyle = g; x.fill();
    x.strokeStyle = 'rgba(10,12,26,0.55)'; x.lineWidth = 0.7; x.stroke();
    // 顶部高光
    D.fillRR(x, 1.4, 2.5, 13.2, 1.25, 0.6, 'rgba(255,255,255,0.62)');
    // 底部发光条
    D.fillRR(x, 2, 6.3, 12, 0.8, 0.4, RM.rgba(acc.accent, 0.75));
    // 铆钉/端点
    D.fillEll(x, 2.4, 5, 0.72, 0.72, 'rgba(255,255,255,0.8)');
    D.fillEll(x, 13.6, 5, 0.72, 0.72, 'rgba(255,255,255,0.8)');
    D.glow(x, 8, 4.5, 8, acc.accent, 0.12);
    // 中央小反光
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillRect(5.5, 4.1, 5, 0.55);
    if (style === 'circus' || style === 'fortress') {
      x.fillStyle = RM.rgba(acc.accent, 0.85); x.fillRect(6.6, 4.4, 2.8, 1.1);
    }
    return cv.c;
  }

  // ---------- 尖刺 ----------
  function buildSpike(themeKey, color, variant) {
    const cv = newCanvas(), x = cv.x;
    // 底座
    D.fillRR(x, 0, 13.4, 16, 2.4, 1, 'rgba(8,10,26,0.8)');
    const cols = ['#e9eefc', color, '#9aa6c8'];
    for (let i = 0; i < 4; i++) {
      const cx = 2 + i * 4, tip = 2.6 + (i % 2 ? 0.9 : 0);
      const g = x.createLinearGradient(cx - 2, 0, cx + 2, 0);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, cols[1]); g.addColorStop(1, '#586184');
      x.beginPath(); x.moveTo(cx - 2.2, 15); x.lineTo(cx, tip); x.lineTo(cx + 2.2, 15); x.closePath();
      x.fillStyle = g; x.fill();
      x.strokeStyle = 'rgba(10,14,34,0.6)'; x.lineWidth = 0.5; x.stroke();
      D.fillEll(x, cx + 0.5, 6.5 + (i % 2 ? 0.8 : 0), 0.45, 1.3, 'rgba(255,255,255,0.7)');
    }
    D.glow(x, 8, 12, 9, color, 0.15);
    return cv.c;
  }

  // ---------- 梯子 ----------
  function buildLadder(themeKey, pal, acc) {
    const cv = newCanvas(), x = cv.x;
    const g = x.createLinearGradient(0, 0, 16, 0);
    g.addColorStop(0, RM.shade(pal.ladder || pal.light, -0.2));
    g.addColorStop(0.5, RM.shade(pal.ladder || pal.light, 0.35));
    g.addColorStop(1, RM.shade(pal.ladder || pal.light, -0.35));
    D.fillRR(x, 2.6, 0, 2, 16, 1, g);
    D.fillRR(x, 11.4, 0, 2, 16, 1, g);
    D.fillRR(x, 2.2, 4, 11.6, 1.8, 0.9, g);
    D.fillRR(x, 2.2, 10.6, 11.6, 1.8, 0.9, g);
    x.fillStyle = 'rgba(255,255,255,0.55)'; x.fillRect(3.1, 4.3, 10, 0.5); x.fillRect(3.1, 10.9, 10, 0.5);
    D.fillEll(x, 3.6, 1.4, 0.7, 0.7, 'rgba(255,255,255,0.75)'); D.fillEll(x, 12.4, 14.6, 0.7, 0.7, 'rgba(255,255,255,0.75)');
    return cv.c;
  }

  function getSprite(key, build) {
    let s = cache.get(key);
    if (!s) { s = build(); cache.set(key, s); }
    return s;
  }

  // ---------- 对外绘制 ----------
  RM.Tiles = {
    draw: function (ctx, stage, camX) {
      const cols = stage.cols, grid = stage.grid, themeKey = stage.themeKey;
      const pal = RM.THEMES[themeKey].tile, acc = ACC[themeKey];
      const tx0 = Math.max(0, Math.floor(camX / 16) - 1), tx1 = Math.min(cols - 1, Math.floor((camX + 256) / 16) + 1);
      for (let ty = 0; ty < 15; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          const t = grid[ty * cols + tx];
          if (!t) continue;
          const x = tx * 16 - camX, y = ty * 16;
          if (t === T.SOLID) {
            const top = (ty === 0 || grid[(ty - 1) * cols + tx] !== T.SOLID) ? 1 : 0;
            const left = (tx === 0 || grid[ty * cols + tx - 1] !== T.SOLID) ? 1 : 0;
            const right = (tx === cols - 1 || grid[ty * cols + tx + 1] !== T.SOLID) ? 1 : 0;
            const variant = (tx * 3 + ty * 5) & 1;
            const key = 's|' + themeKey + '|' + top + left + right + '|' + variant;
            const spr = getSprite(key, function () { return buildSolid(themeKey, pal, acc, top, left, right, variant); });
            ctx.drawImage(spr, x, y, 16, 16);
          } else if (t === T.PLAT) {
            const variant = tx & 1;
            const key = 'p|' + themeKey + '|' + variant;
            const spr = getSprite(key, function () { return buildPlat(themeKey, pal, acc, variant); });
            ctx.drawImage(spr, x, y, 16, 16);
          } else if (t === T.SPIKE) {
            const key = 'k|' + themeKey;
            const spr = getSprite(key, function () { return buildSpike(themeKey, stage.theme.spike, 0); });
            ctx.drawImage(spr, x, y, 16, 16);
          } else if (t === T.LADDER) {
            const key = 'l|' + themeKey;
            const spr = getSprite(key, function () { return buildLadder(themeKey, pal, acc); });
            ctx.drawImage(spr, x, y, 16, 16);
          }
        }
      }
    },
    _acc: ACC
  };
})();
