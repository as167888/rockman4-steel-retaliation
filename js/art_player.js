/* art_player.js — 高清多角色立绘与动作（洛克人 / 杰洛 / 飞行装甲 / 超级装甲） */
(function () {
  'use strict';
  const RM = window.RM, D = RM.Draw, T = RM.Text, K = RM.K;

  const STYLES = {
    rock: { id: 'rock', armor: '#2f6bff', hi: '#7db8ff', mid: '#3f8bff', dk: '#16358f', accent: '#86f4ff', outline: '#071233', skin: '#ffd7ad', skinSh: '#e2a374', plate: '#0b1a46', face: 'eye', bulky: false, wcol: '#ffd23e' },
    zero: { id: 'zero', armor: '#e6303c', hi: '#ff9088', mid: '#f24a52', dk: '#861220', accent: '#8dff6a', outline: '#2a0610', skin: '#ffd7ad', skinSh: '#e2a374', plate: '#26060c', face: 'eye', bulky: false, wcol: '#8dff6a', hair: '#ffe36a', hairHi: '#fff6b8', silver: '#eef2ff' },
    jet: { id: 'jet', armor: '#2f9ee0', hi: '#b8f0ff', mid: '#56c8ff', dk: '#0f4a86', accent: '#9ff4ff', outline: '#062038', skin: '#ffd7ad', skinSh: '#e2a374', plate: '#f2fbff', face: 'visor', bulky: false, wcol: '#6fe4ff', silver: '#eef6ff' },
    super: { id: 'super', armor: '#e8a020', hi: '#ffe28a', mid: '#ffbf3a', dk: '#8a4e0a', accent: '#7ff0ff', outline: '#2a1604', skin: '#ffd7ad', skinSh: '#e2a374', plate: '#525c74', face: 'visor', bulky: true, wcol: '#ffb347', silver: '#dfe8ff' }
  };
  const WCOL = {
    buster: '#ffd23e', rain: '#59d8ff', flash: '#ffe84a', pharaoh: '#ffb347', ring: '#ff7fd6', dust: '#e6bd7a', dive: '#6fdcff', skull: '#c2a8ff', drill: '#ff9a3c'
  };
  function styleOf(p) {
    const id = p.charId || (p.char && p.char.id) || 'rock';
    return STYLES[id] || STYLES.rock;
  }
  function pick(flash, c) { return flash ? '#f4f8ff' : c; }
  function outlineStroke(ctx, S, w) { ctx.strokeStyle = S.outline; ctx.lineWidth = w || 1.25; ctx.lineJoin = 'round'; }

  function limb(ctx, pts, width, color, S, flash) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.strokeStyle = S.outline; ctx.lineWidth = width + 1.5; ctx.stroke();
    ctx.strokeStyle = pick(flash, color); ctx.lineWidth = width; ctx.stroke();
    ctx.strokeStyle = flash ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.42)'; ctx.lineWidth = Math.max(0.6, width * 0.28); ctx.stroke();
  }
  function boot(ctx, x, y, rot, S, flash, back, big) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    const k = big ? 1.16 : 1;
    ctx.scale(k, k);
    const g = ctx.createLinearGradient(0, -2.6, 0, 2.4);
    g.addColorStop(0, pick(flash, back ? S.dk : S.mid));
    g.addColorStop(1, pick(flash, back ? RM.shade(S.dk, -0.25) : S.armor));
    const accent = S.plate && S.id === 'jet' ? S.plate : (S.id === 'super' ? S.plate : null);
    const bodyCol = (S.id === 'super' || S.id === 'jet') ? g : g;
    ctx.beginPath(); ctx.moveTo(-3.2, -1); ctx.quadraticCurveTo(-3.6, 1.8, -1.2, 2.2); ctx.lineTo(4.4, 2.2); ctx.quadraticCurveTo(5.6, 2.1, 5.2, 0.6); ctx.quadraticCurveTo(4.6, -1.2, 2.2, -1.8); ctx.quadraticCurveTo(-0.6, -2.6, -3.2, -1); ctx.closePath();
    ctx.fillStyle = bodyCol; ctx.fill(); outlineStroke(ctx, S, 1.15); ctx.stroke();
    if (S.id === 'zero') { ctx.fillStyle = flash ? '#fff' : '#f4f6ff'; ctx.fillRect(-2.4, -1.6, 3.4, 0.8); }
    if (S.id === 'super') { ctx.fillStyle = pick(flash, S.silver); ctx.fillRect(-3.0, 0.4, 8.2, 1.0); }
    if (S.id === 'jet') { ctx.fillStyle = pick(flash, S.hi); ctx.beginPath(); ctx.ellipse(1.6, -0.9, 1.9, 0.55, -0.2, 0, 6.3); ctx.fill(); }
    if (S.id === 'rock') { ctx.fillStyle = flash ? '#fff' : 'rgba(190,228,255,0.6)'; ctx.beginPath(); ctx.ellipse(1.6, -0.9, 1.9, 0.55, -0.2, 0, 6.3); ctx.fill(); }
    ctx.restore();
  }

  // 后层：杰洛的金色长发
  function drawHair(ctx, S, p, flash, t) {
    if (!S.hair) return;
    const air = !p.onGround;
    const sw = Math.sin(t * 0.13) * 1.6 + (air ? -1.8 : 0) + (p.vx < 0 ? 1.2 : -0.8);
    const g = ctx.createLinearGradient(-12, -22, 0, -6);
    g.addColorStop(0, pick(flash, S.hairHi)); g.addColorStop(0.5, pick(flash, S.hair)); g.addColorStop(1, '#c98a18');
    ctx.beginPath();
    ctx.moveTo(-3.6, -22.4);
    ctx.quadraticCurveTo(-10.6, -23.6, -12.4, -15.2 + sw * 0.4);
    ctx.quadraticCurveTo(-13.8 - sw * 0.4, -8.8 + sw, -16.2 - sw, -4.6 + sw);
    ctx.quadraticCurveTo(-12.6 - sw * 0.6, -6.4 + sw * 0.6, -10.8 - sw * 0.2, -10.2 + sw * 0.5);
    ctx.quadraticCurveTo(-9.4, -14.2, -6.2, -16.4);
    ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); outlineStroke(ctx, S, 1.05); ctx.stroke();
    // 发丝高光
    ctx.strokeStyle = flash ? '#fff' : 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6.0, -20.4); ctx.quadraticCurveTo(-10.4, -19.6, -11.6, -14.2); ctx.stroke();
    // 发绳
    D.fillRR(ctx, -5.8, -22.6, 2.6, 2.0, 0.9, pick(flash, S.silver));
  }

  // 后层：飞行装甲的喷射背包
  function drawJetPack(ctx, S, p, flash, t) {
    if (S.id !== 'jet') return;
    const active = p.jetActive || p.djFlash > 0 || p.state === 'airdash';
    const pulse = 0.6 + 0.4 * Math.sin(t * 1.7);
    // 双翼
    for (let s = 0; s < 2; s++) {
      const fx = -7.4 - s * 2.4, fy = -14.6 + s * 2.2;
      const wg = ctx.createLinearGradient(fx, fy, fx - 8, fy + 3);
      wg.addColorStop(0, pick(flash, S.plate)); wg.addColorStop(1, pick(flash, S.mid));
      ctx.beginPath(); ctx.moveTo(fx + 1.6, fy - 1.4); ctx.lineTo(fx - 7.8, fy - 2.6 - s); ctx.lineTo(fx - 5.2, fy + 2.6); ctx.lineTo(fx + 1.2, fy + 2.8); ctx.closePath();
      ctx.fillStyle = wg; ctx.fill(); outlineStroke(ctx, S, 0.95); ctx.stroke();
      D.fillRR(ctx, fx - 4.8, fy - 0.6, 4.2, 0.8, 0.4, 'rgba(255,255,255,0.7)');
    }
    // 推进器舱体
    const pg = ctx.createLinearGradient(-11, -15, -4, -8);
    pg.addColorStop(0, pick(flash, S.hi)); pg.addColorStop(0.5, pick(flash, S.mid)); pg.addColorStop(1, pick(flash, S.dk));
    D.rr(ctx, -10.8, -15.4, 5.8, 8.6, 2.5); ctx.fillStyle = pg; ctx.fill(); outlineStroke(ctx, S, 1.1); ctx.stroke();
    D.fillRR(ctx, -9.8, -14.4, 2.0, 4.6, 1.0, 'rgba(255,255,255,0.55)');
    D.fillEll(ctx, -7.9, -12.4, 1.1, 1.1, pick(flash, S.accent));
    // 喷口与火焰
    D.fillRR(ctx, -10.2, -7.2, 4.6, 2.2, 1.0, pick(flash, '#22335a'));
    if (active) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const fl = 7 + Math.random() * 4 + pulse * 2;
      D.glow(ctx, -7.9, -3, 10, '#ffb347', 0.75);
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath(); ctx.moveTo(-9.8, -6.0); ctx.lineTo(-7.9 + Math.sin(t * 2) * 0.8, -6.0 + fl); ctx.lineTo(-5.6, -6.0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.moveTo(-8.8, -6.0); ctx.lineTo(-7.9 + Math.sin(t * 2.4) * 0.5, -6.0 + fl * 0.6); ctx.lineTo(-6.8, -6.0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    D.glow(ctx, -7.9, -12.4, 5.2, S.accent, 0.45);
  }

  function drawHead(ctx, S, cx, cy, flash, look, t) {
    ctx.save(); ctx.translate(cx, cy);
    const face = S.face;
    // 头盔主体
    const hg = ctx.createLinearGradient(-8, -8, 7, 8);
    hg.addColorStop(0, pick(flash, S.hi)); hg.addColorStop(0.36, pick(flash, S.armor)); hg.addColorStop(1, pick(flash, S.dk));
    ctx.beginPath();
    ctx.moveTo(-7.7, 1.6); ctx.quadraticCurveTo(-9.0, -4.4, -4.5, -7.4); ctx.quadraticCurveTo(0.6, -9.8, 5.8, -7.3);
    ctx.quadraticCurveTo(8.8, -5.5, 8.5, -1.6); ctx.quadraticCurveTo(8.0, 0.7, 6.6, 2.3); ctx.lineTo(2.4, 3.5);
    ctx.quadraticCurveTo(-2.6, 5.7, -6.2, 3.5); ctx.closePath();
    ctx.fillStyle = hg; ctx.fill(); outlineStroke(ctx, S, 1.25); ctx.stroke();
    // 头盔高光
    ctx.beginPath(); ctx.ellipse(-2.4, -5.5, 3.4, 1.25, -0.45, 0, 6.3); ctx.fillStyle = flash ? '#fff' : 'rgba(255,255,255,0.58)'; ctx.fill();

    // 顶部/侧面装饰
    if (S.id === 'zero') {
      // 银色 V 形头冠
      ctx.beginPath(); ctx.moveTo(-4.8, -7.8); ctx.lineTo(-1.2, -11.4); ctx.lineTo(1.2, -8.6); ctx.lineTo(4.6, -10.2); ctx.lineTo(5.0, -7.0); ctx.lineTo(1.0, -5.2); ctx.closePath();
      ctx.fillStyle = pick(flash, S.silver); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
      D.fillRR(ctx, -0.6, -9.6, 3.2, 2.2, 1.0, pick(flash, S.accent));
    } else if (S.id === 'jet') {
      // 流线型头鳍
      ctx.beginPath(); ctx.moveTo(-6.8, -4.2); ctx.quadraticCurveTo(-5.4, -9.4, 1.0, -10.2); ctx.lineTo(0.4, -7.8); ctx.quadraticCurveTo(-3.2, -6.4, -3.4, -3.4); ctx.closePath();
      ctx.fillStyle = pick(flash, S.plate); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
    } else if (S.id === 'super') {
      // 重型钢盔脊
      ctx.beginPath(); ctx.moveTo(-6.2, -4.4); ctx.quadraticCurveTo(-4.6, -9.6, 0.4, -10.0); ctx.lineTo(3.2, -8.6); ctx.lineTo(-1.2, -7.8); ctx.lineTo(-3.0, -4.2); ctx.closePath();
      ctx.fillStyle = pick(flash, S.silver); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
      D.fillRR(ctx, -2.6, -9.8, 3.0, 1.4, 0.7, pick(flash, S.mid));
    }
    // 额头宝石 / 传感器
    D.glow(ctx, 2.6, -5.5, 5.4, pick(flash, S.accent), 0.55);
    if (S.id === 'super') {
      D.fillRR(ctx, 0.8, -7.4, 5.0, 2.8, 1.2, pick(flash, S.mid)); outlineStroke(ctx, S, 0.8); ctx.stroke();
      D.fillRR(ctx, 1.8, -6.6, 3.0, 1.2, 0.6, pick(flash, '#fffbe0'));
    } else if (S.id === 'jet') {
      ctx.beginPath(); ctx.ellipse(2.8, -5.6, 2.0, 2.8, 0.25, 0, 6.3); ctx.fillStyle = pick(flash, S.accent); ctx.fill(); outlineStroke(ctx, S, 0.8); ctx.stroke();
      D.fillEll(ctx, 2.2, -6.4, 0.6, 0.9, '#ffffff');
    } else {
      ctx.beginPath(); ctx.ellipse(2.6, -5.6, 1.75, 2.5, 0, 0, 6.3); ctx.fillStyle = pick(flash, S.accent); ctx.fill(); outlineStroke(ctx, S, 0.8); ctx.stroke();
      D.fillEll(ctx, 2.1, -6.3, 0.6, 0.9, '#ffffff');
    }

    if (face === 'eye') {
      // 脸部皮肤
      ctx.beginPath(); ctx.moveTo(-1.2, -2.2); ctx.quadraticCurveTo(3.2, -3.4, 6.2, -1.8); ctx.quadraticCurveTo(6.8, 2.4, 4.6, 5.0); ctx.quadraticCurveTo(1.2, 6.4, -1.8, 4.6); ctx.quadraticCurveTo(-3.4, 1.4, -1.2, -2.2); ctx.closePath();
      ctx.fillStyle = pick(flash, S.skin); ctx.fill(); outlineStroke(ctx, S, 1.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1.4, 4.6); ctx.quadraticCurveTo(1.4, 6.0, 4.4, 4.6); ctx.quadraticCurveTo(2.6, 6.6, -1.0, 5.4); ctx.closePath(); ctx.fillStyle = flash ? '#fff' : 'rgba(200,130,90,0.55)'; ctx.fill();
      // 眼睛（锐利感）
      const ex = look * 0.5;
      ctx.beginPath(); ctx.ellipse(2.6 + ex, 0.4, 1.9, 2.85, -0.08, 0, 6.3); ctx.fillStyle = '#ffffff'; ctx.fill(); outlineStroke(ctx, S, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(3.15 + ex, 0.9, 1.15, 1.95, 0, 0, 6.3); ctx.fillStyle = pick(flash, S.id === 'zero' ? '#1b4a3a' : '#10265e'); ctx.fill();
      ctx.beginPath(); ctx.ellipse(2.75 + ex, -0.15, 0.55, 0.75, 0, 0, 6.3); ctx.fillStyle = '#ffffff'; ctx.fill();
      // 眉线 & 嘴
      ctx.strokeStyle = S.outline; ctx.lineWidth = 0.95; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.4, -3.05); ctx.lineTo(4.9, -2.55); ctx.stroke();
      if (S.id === 'zero') { ctx.beginPath(); ctx.moveTo(0.6, -3.1); ctx.lineTo(4.9, -3.6); ctx.stroke(); }
      ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(2.0, 3.9); ctx.lineTo(4.0, 3.85); ctx.stroke();
    } else {
      // 面甲 / 护目镜
      D.rr(ctx, 0.2, -3.2, 7.4, 6.4, 2.6); ctx.fillStyle = pick(flash, S.id === 'super' ? '#2a2f44' : '#0a2440'); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
      // 发光双眼
      const ex = look * 0.5;
      for (let s = -1; s <= 1; s += 2) {
        const exx = 3.4 + ex + s * 1.85, eyy = -0.2;
        D.glow(ctx, exx, eyy, 3.4, pick(flash, S.accent), 0.75);
        ctx.beginPath(); ctx.moveTo(exx - 1.5, eyy - 0.9 + (s > 0 ? -0.2 : 0.2)); ctx.lineTo(exx + 1.5, eyy - 0.2); ctx.lineTo(exx + 1.2, eyy + 1.2); ctx.lineTo(exx - 1.1, eyy + 0.8); ctx.closePath();
        ctx.fillStyle = pick(flash, s > 0 ? S.accent : '#e8fbff'); ctx.fill();
      }
      // 面甲下沿 / 下颌
      ctx.beginPath(); ctx.moveTo(0.8, 3.4); ctx.lineTo(6.2, 3.0); ctx.quadraticCurveTo(6.4, 5.2, 4.4, 5.6); ctx.quadraticCurveTo(1.8, 5.8, 0.8, 3.4); ctx.closePath();
      ctx.fillStyle = pick(flash, S.id === 'super' ? S.plate : S.mid); ctx.fill(); outlineStroke(ctx, S, 0.95); ctx.stroke();
    }
    // 耳部侧甲
    ctx.beginPath(); ctx.arc(-5.4, 0.8, 2.9, 0, 6.3); ctx.fillStyle = pick(flash, S.plate === '#f2fbff' ? S.mid : S.mid); ctx.fill(); outlineStroke(ctx, S, 1.05); ctx.stroke();
    ctx.beginPath(); ctx.arc(-5.4, 0.8, 1.5, 0, 6.3); ctx.fillStyle = pick(flash, S.accent); ctx.fill(); ctx.strokeStyle = S.outline; ctx.lineWidth = 0.7; ctx.stroke();
    D.fillEll(ctx, -6.0, 0.1, 0.6, 0.4, 'rgba(255,255,255,0.85)', -0.6);
    ctx.restore();
  }

  function drawTorso(ctx, S, flash, bulky) {
    const w = bulky ? 1.16 : 1;
    const g = ctx.createLinearGradient(-6, -14, 6, -5);
    g.addColorStop(0, pick(flash, S.hi)); g.addColorStop(0.42, pick(flash, S.armor)); g.addColorStop(1, pick(flash, S.dk));
    ctx.beginPath(); ctx.moveTo(-6.2 * w, -13.4); ctx.quadraticCurveTo(0, -15.4, 6.2 * w, -13.4); ctx.lineTo(5.4 * w, -7.2); ctx.quadraticCurveTo(0, -5.6, -5.4 * w, -7.2); ctx.closePath();
    ctx.fillStyle = g; ctx.fill(); outlineStroke(ctx, S, 1.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4.4, -12.6); ctx.quadraticCurveTo(-0.6, -13.6, 1.6, -12.8); ctx.quadraticCurveTo(-1.2, -11.6, -3.8, -10.8); ctx.closePath();
    ctx.fillStyle = flash ? '#fff' : 'rgba(255,255,255,0.45)'; ctx.fill();
    if (S.id === 'zero') {
      // 白色胸甲 + 绿色核心
      ctx.beginPath(); ctx.moveTo(-3.6, -12.8); ctx.quadraticCurveTo(0.4, -13.8, 3.6, -12.4); ctx.lineTo(3.0, -9.4); ctx.quadraticCurveTo(0, -8.4, -3.0, -9.6); ctx.closePath();
      ctx.fillStyle = pick(flash, S.silver); ctx.fill(); outlineStroke(ctx, S, 0.9); ctx.stroke();
      D.fillRR(ctx, -1.6, -13.0, 3.4, 1.4, 0.7, pick(flash, S.mid));
    } else if (S.id === 'jet') {
      // 白色胸甲板与青色核心
      ctx.beginPath(); ctx.moveTo(-4.0, -12.8); ctx.quadraticCurveTo(0.2, -13.8, 3.8, -12.4); ctx.lineTo(3.2, -8.8); ctx.quadraticCurveTo(0, -7.8, -3.2, -9.0); ctx.closePath();
      ctx.fillStyle = pick(flash, S.plate); ctx.fill(); outlineStroke(ctx, S, 0.9); ctx.stroke();
      D.fillRR(ctx, -2.4, -11.8, 1.6, 2.6, 0.8, pick(flash, S.mid));
    } else if (S.id === 'super') {
      // 重装钢制胸甲 + 螺栓
      ctx.beginPath(); ctx.moveTo(-7.0, -12.6); ctx.lineTo(7.0, -12.6); ctx.lineTo(5.8, -8.0); ctx.lineTo(-5.8, -8.0); ctx.closePath();
      ctx.fillStyle = pick(flash, S.plate); ctx.fill(); outlineStroke(ctx, S, 1.05); ctx.stroke();
      D.fillRR(ctx, -4.6, -11.6, 9.2, 1.2, 0.6, 'rgba(255,255,255,0.35)');
      D.fillEll(ctx, -4.6, -9.2, 0.9, 0.9, pick(flash, S.silver)); D.fillEll(ctx, 4.6, -9.2, 0.9, 0.9, pick(flash, S.silver));
    } else {
      // 经典洛克人：深色内衬线条
      D.fillRR(ctx, -3.6, -11.8, 7.2, 1.2, 0.6, 'rgba(8,22,64,0.35)');
    }
    // 胸口核心宝石
    D.glow(ctx, 0.8, -10.2, 3.4, pick(flash, S.accent), 0.7);
    ctx.beginPath(); ctx.ellipse(0.8, -10.2, 1.35, 1.7, 0, 0, 6.3); ctx.fillStyle = pick(flash, S.accent); ctx.fill(); ctx.strokeStyle = S.outline; ctx.lineWidth = 0.7; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0.45, -10.7, 0.45, 0.55, 0, 0, 6.3); ctx.fillStyle = '#fff'; ctx.fill();
    // 腰带
    D.fillRR(ctx, -5.3 * w, -7.9, 10.6 * w, 2.2, 1.1, S.outline);
    D.fillRR(ctx, -4.4 * w, -7.6, 8.8 * w, 1.2, 0.6, pick(flash, S.id === 'jet' || S.id === 'super' ? S.plate : S.mid));
    D.fillRR(ctx, -1.3, -7.9, 2.6, 2.2, 0.8, pick(flash, S.accent));
  }

  function drawShoulder(ctx, S, x, y, big, flash) {
    const r = (big ? 4.0 : 3.3);
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, 0.5, x, y, r * 1.2);
    g.addColorStop(0, pick(flash, S.hi)); g.addColorStop(0.55, pick(flash, S.mid)); g.addColorStop(1, pick(flash, S.dk));
    D.ell(ctx, x, y, r, r * 0.96); ctx.fillStyle = g; ctx.fill(); outlineStroke(ctx, S, 1.15); ctx.stroke();
    if (S.id === 'super') { D.fillRR(ctx, x - r * 0.75, y - 0.7, r * 1.5, 1.4, 0.7, pick(flash, S.plate)); }
    if (S.id === 'jet' || S.id === 'zero') { D.fillEll(ctx, x - r * 0.25, y - r * 0.3, r * 0.35, r * 0.22, 'rgba(255,255,255,0.7)'); }
  }

  function drawCannon(ctx, S, p, flash, chargeT) {
    const wc = p.weapon === 'buster' ? S.wcol : (WCOL[p.weapon] || S.wcol);
    const isSaber = S.id === 'zero' && p.weapon === 'buster';
    if (isSaber) {
      // 杰洛护手 + 光刃剑柄
      const g = ctx.createLinearGradient(5, -15, 15, -9);
      g.addColorStop(0, pick(flash, S.hi)); g.addColorStop(0.5, pick(flash, S.mid)); g.addColorStop(1, pick(flash, S.dk));
      D.rr(ctx, 5.0, -14.6, 9.4, 5.8, 2.7); ctx.fillStyle = g; ctx.fill(); outlineStroke(ctx, S, 1.2); ctx.stroke();
      D.fillRR(ctx, 6.4, -14.0, 5.0, 1.1, 0.55, 'rgba(255,255,255,0.55)');
      D.glow(ctx, 12.8, -11.8, 4.4, S.accent, 0.7);
      D.fillEll(ctx, 12.8, -11.8, 1.35, 1.7, S.accent); D.fillEll(ctx, 12.5, -12.2, 0.5, 0.6, '#ffffff');
      // 剑柄
      D.fillRR(ctx, 13.4, -13.6, 3.4, 3.6, 1.0, pick(flash, S.silver)); outlineStroke(ctx, S, 0.8); ctx.stroke();
      return;
    }
    drawShoulder(ctx, S, 4.8, -12.6, S.bulky, flash);
    // 炮身
    const g = ctx.createLinearGradient(0, -15.2, 0, -8.6);
    g.addColorStop(0, pick(flash, S.hi)); g.addColorStop(0.45, pick(flash, S.mid)); g.addColorStop(1, pick(flash, S.dk));
    const long = S.id === 'super' ? 0.6 : 0;
    D.rr(ctx, 5.2, -15.0, 10.4 + long, 6.0, 2.8); ctx.fillStyle = g; ctx.fill(); outlineStroke(ctx, S, 1.2); ctx.stroke();
    if (S.id === 'jet') { D.fillRR(ctx, 5.4, -14.7, 9.8, 1.5, 0.75, pick(flash, S.plate)); D.fillRR(ctx, 7.6, -12.9, 4.4, 1.0, 0.5, pick(flash, S.plate)); }
    // 炮管能量环
    D.fillRR(ctx, 9.6, -14.5, 2.2, 5.0, 1.0, pick(flash, wc));
    D.fillRR(ctx, 7.0, -14.3, 4.2, 0.85, 0.42, flash ? '#fff' : 'rgba(255,255,255,0.55)');
    // 炮口
    const mx = 15.6 + long;
    ctx.beginPath(); ctx.ellipse(mx, -12.0, 1.8, 3.1, 0, 0, 6.3); ctx.fillStyle = '#0b1330'; ctx.fill(); outlineStroke(ctx, S, 0.9); ctx.stroke();
    const glowA = (p.muzzle > 0 || chargeT > 20) ? 0.95 : 0.42;
    ctx.save(); ctx.globalAlpha *= glowA;
    ctx.beginPath(); ctx.ellipse(mx + 0.25, -12.0, 1.0, 2.0, 0, 0, 6.3); ctx.fillStyle = pick(flash, wc); ctx.fill(); ctx.restore();
  }

  function drawArmIdle(ctx, S, flash, angle) {
    ctx.save(); ctx.translate(4.8, -12.4); ctx.rotate(angle || 0);
    drawShoulder(ctx, S, 0, 0, S.bulky, flash);
    limb(ctx, [0.2, 0.6, 1.6, 3.2, 1.8, 5.2], S.bulky ? 3.5 : 3.1, S.armor, S, flash);
    const fist = S.id === 'jet' || S.id === 'super' || S.id === 'zero' ? S.mid : S.hi;
    ctx.beginPath(); ctx.arc(1.9, 5.9, S.bulky ? 2.2 : 1.9, 0, 6.3); ctx.fillStyle = pick(flash, fist); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
    ctx.restore();
  }

  // ==================== 姿态 ====================
  function backLayers(ctx, S, p, flash, t) {
    drawJetPack(ctx, S, p, flash, t);
    drawHair(ctx, S, p, flash, t);
  }

  function poseIdle(ctx, p, S, flash, t) {
    const breathe = Math.sin(t * 0.07) * 0.35;
    const big = S.bulky;
    const bw = big ? 1.16 : 1;
    // 后腿 & 前腿
    limb(ctx, [-2.8 * bw, -6.8, -3.4 * bw, -3.4, -3.6 * bw, -1.4], big ? 4.2 : 3.6, S.dk, S, flash);
    boot(ctx, -3.6 * bw, -0.8, 0, S, flash, true, big);
    limb(ctx, [2.4 * bw, -6.8, 2.8 * bw, -3.4, 3.0 * bw, -1.4], big ? 4.4 : 3.8, S.armor, S, flash);
    boot(ctx, 2.8 * bw, -0.7, 0, S, flash, false, big);
    // 后臂
    limb(ctx, [-5.4 * bw, -11.6, -7.0 * bw, -8.8, -7.2 * bw, -6.4], big ? 3.7 : 3.1, S.dk, S, flash);
    ctx.beginPath(); ctx.arc(-7.2 * bw, -5.8, big ? 2.2 : 1.8, 0, 6.3); ctx.fillStyle = pick(flash, S.dk); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
    const isCannon = !(S.id === 'zero' && p.weapon === 'buster') && (p.muzzle > 0 || p.chargeT > 0 || p.weapon !== 'buster');
    ctx.save(); ctx.translate(0, -breathe);
    drawTorso(ctx, S, flash, big);
    drawHead(ctx, S, 0.6, -18.4, flash, 1, t);
    if (S.id === 'zero' && p.weapon === 'buster') {
      // 杰洛待机时手持剑柄（前臂）
      drawShoulder(ctx, S, 4.8, -12.6, false, flash);
      limb(ctx, [5.2, -12.0, 7.6, -10.2, 8.8, -8.4], 3.0, S.mid, S, flash);
      ctx.save(); ctx.translate(9.2, -8.6); ctx.rotate(-0.9);
      D.rr(ctx, -1.2, -1.4, 2.4, 7.6, 1.1); ctx.fillStyle = pick(flash, S.silver); ctx.fill(); outlineStroke(ctx, S, 0.85); ctx.stroke();
      D.fillRR(ctx, -1.0, 1.2, 2.0, 2.2, 0.6, pick(flash, S.dk));
      ctx.restore();
    } else if (isCannon) drawCannon(ctx, S, p, flash, p.chargeT);
    else drawArmIdle(ctx, S, flash, 0.08);
    ctx.restore();
  }

  function poseRun(ctx, p, S, flash, t) {
    const S1 = S;
    const ph = t * 0.42, s = Math.sin(ph), c = Math.cos(ph);
    const bob = -Math.abs(s) * 0.9;
    const big = S.bulky;
    const bw = big ? 1.12 : 1;
    const hipB = [-2.2 * bw, -6.8], hipF = [2.0 * bw, -6.8];
    const aB = -s * 0.85, aF = s * 0.85;
    ctx.save(); ctx.translate(hipB[0], hipB[1]); ctx.rotate(aB);
    const liftB = Math.max(0, c) * 1.6;
    limb(ctx, [0, 0, -0.5, 3.2 - liftB * 0.5, -1.2, 5.0 - liftB], big ? 4.2 : 3.5, S.dk, S, flash);
    boot(ctx, -1.2 - Math.sin(aB) * 0.4, 5.6 - liftB, -0.15 + Math.max(0, -s) * 0.35, S, flash, true, big);
    ctx.restore();
    ctx.save(); ctx.translate(0, bob * 0.5);
    // 后臂
    ctx.save(); ctx.translate(-5.2 * bw, -11.8); ctx.rotate(-s * 0.85);
    drawShoulder(ctx, S, 0, 0, big, flash);
    limb(ctx, [0, 0.4, -1.2, 2.6, -1.8, 4.6], big ? 3.5 : 3.0, S.dk, S, flash);
    ctx.beginPath(); ctx.arc(-1.9, 5.1, big ? 2.0 : 1.7, 0, 6.3); ctx.fillStyle = pick(flash, S.dk); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
    ctx.restore();
    drawTorso(ctx, S, flash, big);
    drawHead(ctx, S, 0.8, -18.4 + bob * 0.3, flash, 1, t);
    // 前腿
    ctx.save(); ctx.translate(hipF[0], hipF[1]); ctx.rotate(aF);
    const liftF = Math.max(0, -c) * 1.6;
    limb(ctx, [0, 0, 0.5, 3.2 - liftF * 0.5, 1.0, 5.0 - liftF], big ? 4.4 : 3.7, S.armor, S, flash);
    boot(ctx, 1.0 + Math.sin(aF) * 0.4, 5.6 - liftF, Math.min(0.3, Math.max(-0.2, aF * 0.3)), S, flash, false, big);
    ctx.restore();
    // 前臂
    const isCannon = !(S.id === 'zero') && (p.chargeT > 0 || p.weapon !== 'buster');
    if (S.id === 'zero' && p.weapon === 'buster') {
      ctx.save(); ctx.translate(0.4, -s * 0.9); drawShoulder(ctx, S, 4.8, -12.6, false, flash);
      limb(ctx, [5.2, -12.0, 7.4, -10.2, 8.6, -8.6], 3.0, S.mid, S, flash);
      ctx.save(); ctx.translate(9.0, -8.8); ctx.rotate(0.9 + s * 0.4);
      D.rr(ctx, -1.2, -1.4, 2.4, 7.6, 1.1); ctx.fillStyle = pick(flash, S.silver); ctx.fill(); outlineStroke(ctx, S, 0.85); ctx.stroke();
      ctx.restore(); ctx.restore();
    } else if (isCannon) { ctx.save(); ctx.translate(0, -s * 0.4); drawCannon(ctx, S, p, flash, p.chargeT); ctx.restore(); }
    else { ctx.save(); ctx.translate(0.6, -s * 0.9); drawArmIdle(ctx, S, flash, -s * 0.7); ctx.restore(); }
    ctx.restore();
  }

  function poseAir(ctx, p, S, flash, t) {
    const up = p.vy < -0.4;
    const hover = (S.id === 'jet') && p.jetActive && !p.onGround && p.vy >= -0.4;
    const big = S.bulky;
    const bw = big ? 1.12 : 1;
    if (up) {
      limb(ctx, [-2.4 * bw, -6.8, -5.2, -4.4, -6.2, -2.2], big ? 4.2 : 3.5, S.dk, S, flash);
      boot(ctx, -6.6, -1.0, 0.75, S, flash, true, big);
      limb(ctx, [2.0 * bw, -6.8, 3.8, -5.0, 2.4, -3.2], big ? 4.4 : 3.7, S.armor, S, flash);
      boot(ctx, 2.2, -2.4, -0.55, S, flash, false, big);
    } else if (hover) {
      limb(ctx, [-2.4 * bw, -6.8, -3.8, -4.2, -3.8, -2.6], big ? 4.2 : 3.5, S.dk, S, flash);
      boot(ctx, -3.9, -1.4, 0.12, S, flash, true, big);
      limb(ctx, [2.0 * bw, -6.8, 3.0, -4.4, 2.8, -2.6], big ? 4.4 : 3.7, S.armor, S, flash);
      boot(ctx, 2.9, -1.4, -0.1, S, flash, false, big);
    } else if (p.state === 'slam') {
      // 超级装甲：头下脚上俯冲
      limb(ctx, [-2.4 * bw, -6.6, -4.2, -4.2, -4.8, -2.0], big ? 4.2 : 3.5, S.dk, S, flash);
      boot(ctx, -5.0, -0.8, 0.25, S, flash, true, big);
      limb(ctx, [2.0 * bw, -6.6, 3.6, -4.4, 4.0, -2.0], big ? 4.4 : 3.7, S.armor, S, flash);
      boot(ctx, 4.2, -0.8, -0.2, S, flash, false, big);
    } else {
      limb(ctx, [-2.4 * bw, -6.8, -4.6, -4.0, -5.2, -1.8], big ? 4.2 : 3.5, S.dk, S, flash);
      boot(ctx, -5.4, -0.6, 0.35, S, flash, true, big);
      limb(ctx, [2.0 * bw, -6.8, 4.2, -4.2, 4.6, -1.8], big ? 4.4 : 3.7, S.armor, S, flash);
      boot(ctx, 4.8, -0.6, -0.3, S, flash, false, big);
    }
    // 后臂
    ctx.save(); ctx.translate(-5.0 * bw, -11.8); ctx.rotate(up ? -0.6 : (hover ? -1.1 : -1.0));
    drawShoulder(ctx, S, 0, 0, big, flash);
    limb(ctx, [0, 0.4, 0, 3, 0, 4.6], big ? 3.5 : 3.0, S.dk, S, flash);
    ctx.restore();
    drawTorso(ctx, S, flash, big);
    drawHead(ctx, S, 0.6, -18.4, flash, 1, t);
    // 前臂
    if (up && S.id !== 'zero' && S.id !== 'jet' && p.weapon === 'buster' && p.chargeT <= 0 && p.muzzle <= 0) {
      ctx.save(); ctx.translate(4.6, -12.6); ctx.rotate(1.15);
      drawShoulder(ctx, S, 0, 0, big, flash);
      limb(ctx, [0, 0.4, 0, 3, 0, 5], big ? 3.5 : 3.1, S.armor, S, flash);
      ctx.beginPath(); ctx.arc(0, 5.6, big ? 2.2 : 1.9, 0, 6.3); ctx.fillStyle = pick(flash, S.mid); ctx.fill(); outlineStroke(ctx, S, 1.0); ctx.stroke();
      ctx.restore();
    } else if (S.id === 'zero' && p.weapon === 'buster' && p.slashT <= 0) {
      ctx.save(); ctx.translate(0.5, -0.6); drawShoulder(ctx, S, 4.8, -12.6, false, flash);
      limb(ctx, [5.2, -12.0, 7.6, -10.4, 8.8, -8.8], 3.0, S.mid, S, flash);
      ctx.restore();
    } else if (S.id === 'zero' && p.weapon === 'buster') {
      drawShoulder(ctx, S, 4.8, -12.6, false, flash);
      limb(ctx, [5.2, -12.0, 7.8, -11.0, 9.4, -10.0], 3.1, S.mid, S, flash);
    } else {
      drawCannon(ctx, S, p, flash, p.chargeT);
    }
  }

  function poseSlide(ctx, p, S, flash, t) {
    const low = p.char && p.char.dashLow;
    if (!low) { poseDash(ctx, p, S, flash, t); return; }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const off = ((t * 2.2 + i * 5) % 15);
      ctx.strokeStyle = RM.rgba(S.accent, 0.5 - off * 0.03); ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-17 - off, -9 + i * 3.4); ctx.lineTo(-25 - off, -9 + i * 3.4); ctx.stroke();
    }
    ctx.restore();
    limb(ctx, [-6.0, -5.2, -12.4, -5.8], S.bulky ? 4.6 : 4.0, S.dk, S, flash);
    boot(ctx, -13.8, -5.4, -1.25, S, flash, true, S.bulky);
    limb(ctx, [-5.0, -6.6, -9.2, -2.8, -12.2, -2.2], S.bulky ? 4.4 : 3.8, S.armor, S, flash);
    boot(ctx, -13.2, -1.6, 0.15, S, flash, false, S.bulky);
    ctx.save(); ctx.translate(-1.4, -6.8); ctx.rotate(-1.08);
    drawTorso(ctx, S, flash, S.bulky);
    ctx.restore();
    limb(ctx, [-2.0, -5.4, 1.6, -3.2], 3.0, S.dk, S, flash);
    ctx.save(); ctx.translate(5.4, -7.6); ctx.rotate(-0.42); ctx.scale(0.98, 0.98); drawHead(ctx, S, 0, 0, flash, 1, t); ctx.restore();
    limb(ctx, [3.2, -3.6, 5.4, -1.6], 2.9, S.armor, S, flash);
  }

  // 零式高速冲刺：前倾冲刺姿态 + 残影
  function poseDash(ctx, p, S, flash, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const off = ((t * 2.6 + i * 5) % 22);
      ctx.strokeStyle = RM.rgba(S.id === 'zero' ? '#ff6a6a' : S.accent, 0.55 - off * 0.022); ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-12 - off, -16 + i * 3.4); ctx.lineTo(-24 - off, -16 + i * 3.4); ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.rotate(0.26); ctx.translate(0.6, 0.2);
    // 后腿后蹬
    limb(ctx, [-2.6, -6.8, -6.4, -4.6, -9.8, -3.0], 3.5, S.dk, S, flash);
    boot(ctx, -11.0, -2.4, -0.55, S, flash, true, false);
    ctx.save(); ctx.translate(0, 0); drawTorso(ctx, S, flash, false); drawHead(ctx, S, 0.8, -18.4, flash, 1, t); ctx.restore();
    // 前腿前跨
    limb(ctx, [2.2, -6.8, 4.6, -4.4, 5.6, -2.4], 3.7, S.armor, S, flash);
    boot(ctx, 5.8, -1.2, -0.25, S, flash, false, false);
    // 前臂向前
    drawShoulder(ctx, S, 5.0, -12.4, false, flash);
    limb(ctx, [5.2, -12.0, 8.4, -11.4, 10.0, -10.6], 3.0, S.mid, S, flash);
    ctx.restore();
  }

  function poseLadder(ctx, p, S, flash, t) {
    const fr = Math.floor(p.climbPhase / 9) % 2;
    const sw = Math.sin(p.climbPhase * 0.42);
    limb(ctx, [-2.6, -6.8, -3.2, -3.8, -3.0 - (fr ? 1.4 : 0), -2.2 - (fr ? 1.2 : 0)], 3.5, S.dk, S, flash);
    boot(ctx, -3.0 - (fr ? 1.4 : 0), -1.2 - (fr ? 1.2 : 0), -0.25, S, flash, true, S.bulky);
    limb(ctx, [2.2, -6.8, 2.8, -3.8, 2.8 + (fr ? 0 : 1.4), -2.2 - (fr ? 0 : 1.2)], 3.7, S.armor, S, flash);
    boot(ctx, 2.8 + (fr ? 0 : 1.4), -1.2 - (fr ? 0 : 1.2), 0.25, S, flash, false, S.bulky);
    drawTorso(ctx, S, flash, S.bulky);
    const lUp = fr ? 0.8 : 0.1, rUp = fr ? 0.1 : 0.8;
    ctx.save(); ctx.translate(-5.0, -12.2); ctx.rotate(-1.55 + lUp * 0.5);
    drawShoulder(ctx, S, 0, 0, S.bulky, flash);
    limb(ctx, [0, 0.4, 0, 3.4, 0, 6.2 + lUp], 2.9, S.dk, S, flash);
    ctx.beginPath(); ctx.arc(0, 6.6 + lUp, 1.7, 0, 6.3); ctx.fillStyle = pick(flash, S.dk); ctx.fill(); outlineStroke(ctx, S, 0.95); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(4.6, -12.2); ctx.rotate(-1.55 + rUp * 0.5);
    drawShoulder(ctx, S, 0, 0, S.bulky, flash);
    limb(ctx, [0, 0.4, 0, 3.4, 0, 6.2 + rUp], 3.0, S.armor, S, flash);
    ctx.beginPath(); ctx.arc(0, 6.6 + rUp, 1.8, 0, 6.3); ctx.fillStyle = pick(flash, S.mid); ctx.fill(); outlineStroke(ctx, S, 0.95); ctx.stroke();
    ctx.restore();
    drawHead(ctx, S, 0.5 + sw * 0.3, -19.2, flash, 1, t);
  }

  // 杰洛光刃斩击特效（在角色镜像坐标系内绘制）
  function drawSlash(ctx, S, p) {
    if (!(S.id === 'zero' && p.weapon === 'buster' && p.slashT > 0)) return;
    const prog = 1 - p.slashT / 12;                 // 0 → 1
    const high = !!p.slashAlt;
    ctx.save();
    ctx.translate(7.0, high ? -13.5 : -11.0);
    ctx.rotate((high ? -1 : 1) * (0.55 - prog * 1.15));
    const R = 18.5, a0 = -1.05, a1 = 1.15;
    ctx.lineCap = 'round';
    // 外发光
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= (0.55 + 0.35 * Math.sin(prog * Math.PI));
    ctx.strokeStyle = '#8dff6a'; ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
    ctx.restore();
    // 主刃光
    const g = ctx.createLinearGradient(-R, -R, R, R);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#d8ffb0'); g.addColorStop(0.7, '#8dff6a'); g.addColorStop(1, '#27b86a');
    ctx.strokeStyle = S.outline; ctx.lineWidth = 5.4;
    ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
    ctx.strokeStyle = g; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.arc(0, 0, R, a0 + 0.1, a1 - 0.1); ctx.stroke();
    // 内弧细刃
    ctx.strokeStyle = 'rgba(190,255,150,0.75)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, R - 4.6, a0 + 0.25, a1 - 0.25); ctx.stroke();
    // 刃尖闪点
    D.spark(ctx, Math.cos(a1) * R, Math.sin(a1) * R, 2.6, '#ffffff');
    ctx.restore();
  }

  function drawBody(ctx, p, modeOverride) {
    const S = styleOf(p);
    const flash = p.flashHit > 0 || (p.invuln > 66 && p.invuln <= 80);
    const t = p.animT || 0;
    const state = modeOverride || p.state;
    const running = p.onGround && Math.abs(p.vx) > 0.1 && state === 'normal';
    backLayers(ctx, S, p, flash, t);
    if (state === 'slide') poseSlide(ctx, p, S, flash, t);
    else if (state === 'ladder') poseLadder(ctx, p, S, flash, t);
    else if (!p.onGround || state === 'airdash') poseAir(ctx, p, S, flash, t);
    else if (running) poseRun(ctx, p, S, flash, t);
    else poseIdle(ctx, p, S, flash, t);
    drawSlash(ctx, S, p);
  }

  // 蓄力光球 / 充能提示
  function drawCharge(ctx, p, S, ox, oy) {
    if (p.chargeT < 18 || p.state === 'slide') return;
    const isSaber = S.id === 'zero' && p.weapon === 'buster';
    const c = p.char || {};
    let lv = p.chargeLevel;
    const thr1 = isSaber ? (c.charge1 || 38) : (c.charge1 || 32);
    if (lv < 1 && p.chargeT < thr1) {
      // 充能初期的小火花
      const a = Math.min(1, p.chargeT / thr1);
      D.glow(ctx, ox + p.dir * 13, oy - 11.5, 4 + a * 3, S.wcol, 0.5 * a);
      return;
    }
    const col = isSaber ? '#b8ff8a' : (lv >= 2 ? '#7fe8ff' : '#ffe36a');
    const tx = ox + p.dir * (isSaber ? 14 : 18.5), ty = oy - 11.8;
    const pr = 2.4 + (lv >= 2 ? 1.9 : 0.7) + (Math.floor(p.animT / 3) % 2) * 0.7;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    D.glow(ctx, tx, ty, 9 + lv * 3.2, col, 0.85);
    ctx.strokeStyle = col; ctx.lineWidth = 0.9; ctx.globalAlpha *= 0.85;
    ctx.beginPath(); ctx.ellipse(tx, ty, pr + 2.2, (pr + 2.2) * 0.45, p.animT * 0.25, 0, 6.3); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(tx, ty, pr + 2.2, (pr + 2.2) * 0.45, -p.animT * 0.25 + 1.2, 0, 6.3); ctx.stroke();
    ctx.restore();
    D.fillEll(ctx, tx, ty, pr, pr, col);
    D.fillEll(ctx, tx, ty, pr * 0.58, pr * 0.58, '#ffffff');
  }

  function drawSkull(ctx, cx, cy, r, alpha) {
    ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha *= alpha === undefined ? 1 : alpha;
    D.glow(ctx, 0, 0, r * 2.4, '#bfe9ff', 0.55);
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#dfe8ff'); g.addColorStop(1, '#9fb0d8');
    ctx.beginPath(); ctx.arc(0, -r * 0.15, r, 0, 6.3); ctx.fillStyle = g; ctx.fill();
    D.fillRR(ctx, -r * 0.72, r * 0.2, r * 1.44, r * 0.95, r * 0.3, g);
    D.fillEll(ctx, -r * 0.4, -r * 0.15, r * 0.28, r * 0.34, '#10204a');
    D.fillEll(ctx, r * 0.4, -r * 0.15, r * 0.28, r * 0.34, '#10204a');
    D.glow(ctx, -r * 0.4, -r * 0.15, r * 0.45, '#59d8ff', 0.8); D.glow(ctx, r * 0.4, -r * 0.15, r * 0.45, '#59d8ff', 0.8);
    D.fillEll(ctx, -r * 0.4, -r * 0.15, r * 0.1, r * 0.12, '#c9f8ff'); D.fillEll(ctx, r * 0.4, -r * 0.15, r * 0.1, r * 0.12, '#c9f8ff');
    D.fillRR(ctx, -r * 0.1, r * 0.12, r * 0.2, r * 0.26, r * 0.08, '#10204a');
    for (let i = -1; i <= 1; i++) D.fillRR(ctx, i * r * 0.32 - r * 0.07, r * 0.82, r * 0.14, r * 0.38, r * 0.05, '#10204a');
    ctx.restore();
  }

  RM.CharArt = { STYLES: STYLES, drawBody: drawBody, styleOf: styleOf, WCOL: WCOL };

  // ==================== Player.prototype.draw ====================
  RM.Player.prototype.draw = function (ctx, cam) {
    if (this.dead) return;
    const S = styleOf(this);
    const ox = this.x + this.w / 2 - cam.x, oy = this.y + this.h;
    const flash = this.flashHit > 0 || (this.invuln > 66 && this.invuln <= 80);
    let alpha = 1;
    if (this.invuln > 0 && !flash && this.invuln < 200) alpha = 0.62 + 0.28 * Math.sin(this.animT * 0.9);
    else if (this.invuln > 0 && !flash) alpha = 0.92;

    // 冲刺残影（零 / 喷气冲刺）
    if (this.state === 'slide' && this.char && !this.char.dashLow) {
      ctx.save(); ctx.globalAlpha = 0.28 * alpha;
      for (let i = 1; i <= 2; i++) {
        ctx.save(); ctx.translate(ox - this.dir * i * 6.5, oy); ctx.scale(this.dir, 1);
        const fake = Object.assign({}, this, { state: 'normal', onGround: true, vx: 1 });
        drawBodyKeepTime(ctx, fake, 'dashghost');
        ctx.restore();
      }
      ctx.restore();
    }
    if (this.state === 'airdash') {
      ctx.save(); ctx.globalAlpha = 0.3 * alpha;
      for (let i = 1; i <= 2; i++) {
        ctx.save(); ctx.translate(ox - this.dir * i * 7, oy); ctx.scale(this.dir, 1);
        const fake = Object.assign({}, this, { state: 'normal', onGround: false, vy: 0.5 });
        drawBodyKeepTime(ctx, fake, 'ghost');
        ctx.restore();
      }
      ctx.restore();
    }

    // 地面投影
    if (this.onGround || this.state === 'slide') {
      ctx.save(); ctx.globalAlpha = 0.32 * alpha;
      D.fillEll(ctx, ox, oy + 0.6, 7.4, 1.7, '#000814'); ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ox, oy);
    ctx.scale(this.dir, 1);
    drawBody(ctx, this, null);
    ctx.restore();

    // 空中冲刺速度线
    if (this.state === 'airdash') {
      const col = S.id === 'jet' ? '#7fe8ff' : S.id === 'zero' ? '#ff8a6a' : S.id === 'super' ? '#ffb347' : '#9fe8ff';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const off = ((this.animT * 3 + i * 5) % 14);
        D.fillRR(ctx, ox - this.dir * (13 + off), oy - 19 + i * 4.8, 10, 1.5, 0.75, RM.rgba(col, 0.5 - i * 0.08));
      }
      ctx.restore();
    }
    // 大跳：加速气流与光环
    if (this.jumpBoostT > 0 || this.bigFlash > 0) {
      const col = S.id === 'zero' ? '#ff8a6a' : S.id === 'jet' ? '#7fe8ff' : S.id === 'super' ? '#ffb347' : '#9fe8ff';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (this.bigFlash > 0) {
        const k = this.bigFlash / 14;
        ctx.globalAlpha = 0.65 * k;
        D.ell(ctx, ox, oy - 10, 10 + (1 - k) * 10, 18 + (1 - k) * 6); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke();
      }
      if (this.jumpBoostT > 0) {
        const a = Math.min(1, this.jumpBoostT / 10);
        D.glow(ctx, ox, oy - 2, 16, col, 0.4 * a);
        for (let i = 0; i < 4; i++) {
          const sx = ox - this.dir * (8 + i * 5 + ((this.animT * 4 + i * 7) % 10));
          D.fillRR(ctx, sx, oy - 6 - i * 4.6, 9 - i * 1.2, 1.5, 0.75, RM.rgba(i % 2 ? '#ffffff' : col, 0.42 * a));
        }
      }
      ctx.restore();
    }
    // 双跳 / 喷射喷射火花
    if (this.djFlash > 0 && this.char) {
      const col = this.char.id === 'jet' ? '#ffb347' : this.char.id === 'zero' ? '#ff7a6a' : this.char.id === 'super' ? '#ffb347' : '#9fe8ff';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.glow(ctx, ox, oy + 1, 8, col, 0.6 * (this.djFlash / 12));
      ctx.restore();
    }
    // 蓄力光球
    if (this.weapon === 'buster' || this.weapon) drawCharge(ctx, this, S, ox, oy);
    // 炮口闪光
    if (this.muzzle > 0 && !(S.id === 'zero' && this.weapon === 'buster' && this.slashT > 4)) {
      const tx = ox + this.dir * 17.2, ty = oy - 11.8;
      const wc = this.weapon === 'buster' ? S.wcol : (WCOL[this.weapon] || '#ffe36a');
      const isSlash = S.id === 'zero' && this.weapon === 'buster';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      D.glow(ctx, tx, ty, isSlash ? 9 : 11, isSlash ? '#b8ff8a' : wc, 0.9);
      D.spark(ctx, tx, ty, (isSlash ? 4.4 : 5.5) + (this.muzzle > 5 ? 1.6 : 0), '#ffffff');
      ctx.restore();
    }
    // 飞行装甲：喷射燃料条
    if (this.char && this.char.hover) {
      const max = this.char.jetMax, cur = RM.clamp(this.jetFuel, 0, max);
      if (cur < max - 0.5 || !this.onGround) {
        const bw = 20, x0 = ox - bw / 2, y0 = oy - 31;
        D.fillRR(ctx, x0 - 1, y0 - 1, bw + 2, 4.6, 2.3, 'rgba(4,10,26,0.8)');
        D.fillRR(ctx, x0, y0, bw * (cur / max), 2.6, 1.3, cur > 12 ? '#7fe8ff' : '#ff8a5a');
      }
    }
    // 骷髅护盾
    if (this.barrierT > 0) {
      const cy = oy - 12;
      const fade = this.barrierT < 60 ? (0.35 + 0.4 * Math.abs(Math.sin(this.barrierT * 0.4))) : 1;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(150,215,255,0.22)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(ox, cy, 26.5, 0, 6.3); ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 4; i++) {
        const a = this.barrierAngle + i * Math.PI / 2;
        drawSkull(ctx, ox + Math.cos(a) * 27, cy + Math.sin(a) * 27, 4.6, fade);
      }
    }
    // 武器提示
    const g = this.game;
    if (g.weaponToast > 0) {
      const def = RM.WEAPONS[this.weapon];
      if (def) {
        const a = Math.min(1, g.weaponToast / 18);
        const label = (this.weapon === 'buster' ? (this.char ? this.char.primaryName + '  ' + this.char.cn : def.cn + '  ' + def.name) : def.cn + '  ' + def.name);
        const w = T.width(ctx, label, { size: 8, weight: 800 }) + 14;
        const tx = RM.clamp(ox, w / 2 + 4, 252 - w / 2), ty = Math.max(32, oy - 42);
        const tcol = this.weapon === 'buster' ? S.wcol : (WCOL[this.weapon] || '#ffe36a');
        ctx.save(); ctx.globalAlpha = a;
        D.fillRR(ctx, tx - w / 2, ty - 6.5, w, 13, 6.5, 'rgba(7,12,32,0.82)');
        D.strokeRR(ctx, tx - w / 2, ty - 6.5, w, 13, 6.5, RM.rgba(tcol, 0.8), 0.8);
        ctx.restore();
        T.draw(ctx, label, tx, ty + 0.3, { size: 8, weight: 800, color: tcol, align: 'center', alpha: a, shadow: false });
      }
    }
  };

  // 残影辅助：以“仅身体”方式绘制（不重复特效）
  function drawBodyKeepTime(ctx, fake, mode) {
    const S = styleOf(fake);
    const flash = false, t = fake.animT || 0;
    if (mode === 'dashghost') { ctx.save(); ctx.rotate(0.26); poseRun(ctx, Object.assign({}, fake, { animT: 10, vx: 1 }), S, flash, 10); ctx.restore(); }
    else poseAir(ctx, fake, S, flash, t);
  }
})();
