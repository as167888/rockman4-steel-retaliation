/* uiworld.js — 高清世界渲染 + HUD（玻璃质感面板 / 渐变文字 / 辉光） */
(function () {
  'use strict';
  const RM = window.RM, D = RM.Draw, T = RM.Text;
  const W = RM.W, H = RM.H;
  const UI = RM.UI = RM.UI || {};

  const WCOL = {
    buster: '#ffd23e', rain: '#59d8ff', flash: '#ffe84a', pharaoh: '#ffb347', ring: '#ff7fd6',
    dust: '#e6bd7a', dive: '#6fdcff', skull: '#c2a8ff', drill: '#ff9a3c'
  };
  UI.WCOL = WCOL;

  UI.drawWorld = function (g) {
    const ctx = g.ctx, st = g.stage;
    if (!st) return;
    const camX = Math.round(g.cam.x * RM.K) / RM.K;
    // 背景（全屏视差）
    (RM.Backdrops[st.themeKey] || RM.Backdrops.toad)(ctx, g.time, g.cam.x);

    // 屏幕抖动
    let sx = 0, sy = 0;
    if (g.shakeT > 0) {
      const m = g.shakeMag * Math.min(1, g.shakeT / 8 + 0.35);
      sx = Math.round((Math.random() * 2 - 1) * Math.min(m, 5) * RM.K) / RM.K;
      sy = Math.round((Math.random() * 2 - 1) * Math.min(m * 0.7, 4) * RM.K) / RM.K;
    }
    ctx.save();
    ctx.translate(sx, sy);
    RM.Tiles.draw(ctx, st, camX);
    const cam = { x: camX, y: 0 };

    for (let i = 0; i < g.pickups.length; i++) g.pickups[i].draw(ctx, cam);
    for (let i = 0; i < g.enemies.length; i++) { const e = g.enemies[i]; if (e.active) e.draw(ctx, cam); }
    if (g.boss) g.boss.draw(ctx, cam);
    if (!g.player.dead || g.deathT < 10) g.player.draw(ctx, cam);
    for (let i = 0; i < g.shots.length; i++) g.shots[i].draw(ctx, cam);
    RM.Particles.draw(ctx, cam, g.particles);

    // 冻结中的敌人：结冰光环
    if (g.enemyFreeze > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < g.enemies.length; i++) {
        const e = g.enemies[i];
        if (!e.active || e.dead) continue;
        D.glow(ctx, e.x + e.w / 2 - camX, e.y + e.h / 2, Math.max(e.w, e.h) * 0.85, '#8fe8ff', 0.35);
      }
      ctx.restore();
    }

    // 飘字
    for (let i = 0; i < g.floats.length; i++) {
      const f = g.floats[i], a = Math.min(1, f.life / 14);
      T.draw(ctx, f.text, f.x - camX, f.y, { size: 8.2, weight: 900, color: f.color, outline: '#060a1c', outlineWidth: 1.8, align: 'center', alpha: a });
    }
    ctx.restore();

    // 首领房闸门（锁定时的科幻卷帘门）
    if (g.locked) {
      const open = g.arenaCleared && !g.boss && !g.pendingBoss;
      if (!open) {
        const dg = ctx.createLinearGradient(0, 0, 10, 0);
        dg.addColorStop(0, '#2a3352'); dg.addColorStop(0.45, '#141a30'); dg.addColorStop(1, '#060a16');
        ctx.fillStyle = dg; ctx.fillRect(0, 0, 9.5, 208);
        for (let y = 4; y < 208; y += 13) {
          D.fillRR(ctx, 1.2, y, 7.4, 10.4, 1.6, 'rgba(90,110,160,0.22)');
          D.fillRR(ctx, 1.8, y + 0.8, 6.2, 1.1, 0.55, 'rgba(170,200,255,0.35)');
        }
        // 警示灯与色带
        D.glow(ctx, 4.8, 12, 12, '#ff5a6a', 0.65 + 0.25 * Math.sin(g.time * 6));
        D.fillRR(ctx, 1.6, 7, 6.4, 3.2, 1.2, '#ff5a6a');
        ctx.save(); ctx.beginPath(); ctx.rect(0.6, 196, 8.4, 10); ctx.clip();
        ctx.fillStyle = '#ffd23e'; ctx.fillRect(0.6, 196, 8.4, 10); ctx.fillStyle = '#1c1408';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-2 + i * 4, 206); ctx.lineTo(1 + i * 4, 196); ctx.lineTo(3.2 + i * 4, 196); ctx.lineTo(0.2 + i * 4, 206); ctx.fill(); }
        ctx.restore();
        ctx.fillStyle = 'rgba(140,190,255,0.22)'; ctx.fillRect(9.4, 0, 1.0, 208);
      }
    }
    // 全屏闪白（闪光停止）
    if (g.screenFlash > 0.02) {
      ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.82, g.screenFlash * 0.8).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  };

  function heartPath(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.9, y - s * 1.1, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s * 0.9, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
    ctx.closePath();
  }

  UI.drawHUD = function (g) {
    const ctx = g.ctx, p = g.player;
    // ===== 顶部玻璃条 =====
    const bg = ctx.createLinearGradient(0, 0, 0, 27);
    bg.addColorStop(0, 'rgba(5,9,24,0.90)'); bg.addColorStop(0.72, 'rgba(7,12,30,0.62)'); bg.addColorStop(1, 'rgba(8,14,34,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 27);
    const lineG = ctx.createLinearGradient(14, 0, W - 14, 0);
    lineG.addColorStop(0, 'rgba(110,210,255,0)'); lineG.addColorStop(0.2, 'rgba(110,210,255,0.6)'); lineG.addColorStop(0.8, 'rgba(255,210,110,0.5)'); lineG.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = lineG; ctx.fillRect(14, 23.4, W - 28, 0.7);

    // ===== 生命 =====
    T.draw(ctx, 'LIFE', 10, 7, { size: 6.4, weight: 900, kind: 'display', color: '#a9e4ff', spacing: 1.4, shadow: false, shadowBlur: 0 });
    // 心形图标
    D.glow(ctx, 11.4, 16.6, 5.5, '#ff6b8a', 0.4);
    heartPath(ctx, 11.4, 16.6, 3.3); ctx.fillStyle = (p.hp <= 8 && Math.floor(g.tickN / 6) % 2 === 0) ? '#ffb0b8' : '#ff6b8a'; ctx.fill();
    ctx.strokeStyle = 'rgba(60,8,20,0.8)'; ctx.lineWidth = 0.7; ctx.stroke();
    // 生命条
    const bx = 17.6, by = 13.4, bw = 58, bh = 6.4;
    D.fillRR(ctx, bx - 1, by - 1, bw + 2, bh + 2, 3.6, 'rgba(4,8,20,0.85)');
    D.fillRR(ctx, bx, by, bw, bh, 3, 'rgba(30,44,78,0.85)');
    const ratio = RM.clamp(p.hp / p.maxHp, 0, 1), fw = ratio * bw;
    if (fw > 0.4) {
      const low = p.hp <= 8 && Math.floor(g.tickN / 6) % 2 === 0;
      const lg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      if (low) { lg.addColorStop(0, '#ff4a5a'); lg.addColorStop(1, '#ff9a8a'); }
      else if (ratio <= 0.4) { lg.addColorStop(0, '#ff9a3c'); lg.addColorStop(1, '#ffd45e'); }
      else { lg.addColorStop(0, '#35c8ff'); lg.addColorStop(0.5, '#a6f4ff'); lg.addColorStop(1, '#4fe0c8'); }
      const rr = Math.min(3, fw / 2);
      ctx.save(); ctx.beginPath(); D.rr(ctx, bx, by, Math.max(0.5, fw), bh, RR(fw, bh)); ctx.clip();
      ctx.fillStyle = lg; ctx.fillRect(bx, by, fw + 1, bh);
      D.fillRR(ctx, bx + 0.6, by + 0.6, Math.max(0, fw - 1.2), 1.4, 0.7, 'rgba(255,255,255,0.55)');
      ctx.restore();
    }
    // 刻度
    ctx.fillStyle = 'rgba(6,10,24,0.7)';
    for (let i = 1; i < 4; i++) ctx.fillRect(bx + (bw / 4) * i - 0.35, by + 0.8, 0.7, bh - 1.6);
    // 剩余生命数
    T.draw(ctx, '×' + g.lives, 80.5, 16.8, { size: 9, weight: 900, kind: 'display', color: '#ffe36a', shadow: true });

    // ===== 武器 =====
    const def = RM.WEAPONS[p.weapon] || RM.WEAPONS.buster;
    const C = p.char || RM.CHAR_DEFS.rock;
    const isPrimary = p.weapon === 'buster';
    const wname = isPrimary ? C.primaryName : def.name;
    const wc = isPrimary ? C.color : (WCOL[p.weapon] || '#ffd23e');
    T.draw(ctx, wname, 248, 7, { size: wname.length > 10 ? 8.2 : 9.6, weight: 900, kind: 'display', color: wc, align: 'right', outline: 'rgba(8,12,28,0.9)', outlineWidth: 1.6, spacing: 0.4 });
    const wx = 187.5, wy = 13.4, ww = 58, wh = 6.4;
    D.fillRR(ctx, wx - 1, wy - 1, ww + 2, wh + 2, 3.6, 'rgba(4,8,20,0.85)');
    D.fillRR(ctx, wx, wy, ww, wh, 3, 'rgba(30,44,78,0.85)');
    let e = 28; if (p.weapon !== 'buster') e = RM.clamp(p.energy[p.weapon] || 0, 0, 28);
    const ew = (e / 28) * ww;
    const noE = p.weapon !== 'buster' && e < def.cost;
    const blink = noE && Math.floor(g.tickN / 6) % 2 === 0;
    if (ew > 0.4) {
      ctx.save(); ctx.beginPath(); D.rr(ctx, wx, wy, Math.max(0.5, ew), wh, RR(ew, wh)); ctx.clip();
      const lg = ctx.createLinearGradient(wx, 0, wx + ww, 0);
      if (blink) { lg.addColorStop(0, '#ff4a5a'); lg.addColorStop(1, '#ff9a8a'); }
      else if (isPrimary && C.id === 'zero') { lg.addColorStop(0, '#2f9a56'); lg.addColorStop(0.5, '#d8ffb0'); lg.addColorStop(1, '#8dff6a'); }
      else if (isPrimary) { lg.addColorStop(0, RM.shade(wc, -0.15)); lg.addColorStop(0.5, RM.shade(wc, 0.55)); lg.addColorStop(1, wc); }
      else { lg.addColorStop(0, RM.shade(wc, -0.15)); lg.addColorStop(0.5, RM.shade(wc, 0.55)); lg.addColorStop(1, wc); }
      ctx.fillStyle = lg; ctx.fillRect(wx, wy, ew + 1, wh);
      D.fillRR(ctx, wx + 0.6, wy + 0.6, Math.max(0, ew - 1.2), 1.4, 0.7, 'rgba(255,255,255,0.55)');
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(6,10,24,0.7)';
    for (let i = 1; i < 4; i++) ctx.fillRect(wx + (ww / 4) * i - 0.35, wy + 0.8, 0.7, wh - 1.6);
    // 武器色点
    D.glow(ctx, 179.6, 16.6, 5, wc, 0.7); D.fillEll(ctx, 179.6, 16.6, 1.7, 1.7, wc);

    if (g.noEnergyT > 0) {
      const a = Math.min(1, g.noEnergyT / 8);
      D.fillRR(ctx, 192, 26, 56, 11, 5.5, 'rgba(50,10,18,0.88)'); D.strokeRR(ctx, 192, 26, 56, 11, 5.5, 'rgba(255,110,120,0.8)', 0.7);
      T.draw(ctx, '能量不足', 220, 31.6, { size: 7.4, weight: 800, color: '#ffb0b8', align: 'center', alpha: a, shadow: false });
    }

    // ===== 首领血条 =====
    const b = g.boss;
    if (b && (b.state === 'fight' || b.dead || (b.state === 'intro' && b.introT < 52))) {
      const y0 = 213.2, h0 = 23.4;
      // 玻璃底板
      D.fillRR(ctx, 6, y0, 244, h0, 7, 'rgba(6,9,22,0.82)');
      const bd = ctx.createLinearGradient(6, 0, 250, 0);
      bd.addColorStop(0, 'rgba(255,110,140,0.8)'); bd.addColorStop(0.55, 'rgba(255,160,120,0.45)'); bd.addColorStop(1, 'rgba(255,210,110,0.8)');
      ctx.strokeStyle = bd; ctx.lineWidth = 0.8; D.rr(ctx, 6, y0, 244, h0, 7); ctx.stroke();
      // 名字
      T.draw(ctx, b.name, 12, y0 + 7.4, { size: 8.6, weight: 900, kind: 'display', color: '#ffe0e8', spacing: 0.5, outline: 'rgba(10,6,18,0.9)', outlineWidth: 1.6 });
      const nw = T.width(ctx, b.name, { size: 8.6, weight: 900, kind: 'display', spacing: 0.5 });
      T.draw(ctx, b.cn, 12 + nw + 6, y0 + 7.6, { size: 7.6, weight: 700, color: '#ffb8c6' });
      // 血条
      const hx = 12, hy = y0 + 13.2, hw = 150, hh = 6.2;
      D.fillRR(ctx, hx - 0.8, hy - 0.8, hw + 1.6, hh + 1.6, 3.4, 'rgba(4,6,16,0.9)');
      D.fillRR(ctx, hx, hy, hw, hh, 2.8, 'rgba(46,22,36,0.9)');
      const frac = RM.clamp(b.hp / b.maxHp, 0, 1), fw2 = frac * hw;
      if (fw2 > 0.4) {
        ctx.save(); ctx.beginPath(); D.rr(ctx, hx, hy, Math.max(0.5, fw2), hh, RR(fw2, hh)); ctx.clip();
        const hg = ctx.createLinearGradient(hx, 0, hx + hw, 0);
        if (b.phase === 2) { hg.addColorStop(0, '#ff9a3c'); hg.addColorStop(0.5, '#ffe36a'); hg.addColorStop(1, '#ff8a4a'); }
        else { hg.addColorStop(0, '#ff3f6c'); hg.addColorStop(0.5, '#ff7a9a'); hg.addColorStop(1, '#ffb37a'); }
        ctx.fillStyle = hg; ctx.fillRect(hx, hy, fw2 + 1, hh);
        D.fillRR(ctx, hx + 0.6, hy + 0.6, Math.max(0, fw2 - 1.2), 1.4, 0.7, 'rgba(255,255,255,0.55)');
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(8,6,16,0.6)';
      for (let i = 1; i < 4; i++) ctx.fillRect(hx + (hw / 4) * i - 0.35, hy + 0.8, 0.7, hh - 1.6);
      // 弱点提示
      if (b.def.weak) {
        const wn = RM.WEAPONS[b.def.weak];
        D.fillRR(ctx, 174, y0 + 4.2, 72, 15, 6, 'rgba(44,32,8,0.7)');
        D.strokeRR(ctx, 174, y0 + 4.2, 72, 15, 6, 'rgba(255,220,110,0.65)', 0.7);
        T.draw(ctx, '弱点', 179.5, y0 + 11.8, { size: 6.6, weight: 900, color: '#ffe9a8', spacing: 0.6, shadow: false });
        T.draw(ctx, wn.cn, 241.5, y0 + 11.6, { size: 7.4, weight: 800, color: '#ffe36a', align: 'right', shadow: false });
      }
    }

    // ===== 首领横幅 =====
    const bn = g.bossBanner;
    if (bn) {
      const a = bn.t > bn.max - 10 ? (bn.max - bn.t) / 10 : Math.min(1, bn.t / 12);
      const slide = bn.t > bn.max - 10 ? (1 - a) * -30 : 0;
      ctx.save(); ctx.globalAlpha = RM.clamp(a, 0, 1); ctx.translate(slide, 0);
      const yy = 36;
      D.fillRR(ctx, 20, yy, 216, 42, 9, 'rgba(5,8,20,0.82)');
      const bg2 = ctx.createLinearGradient(20, 0, 236, 0);
      bg2.addColorStop(0, 'rgba(100,210,255,0.15)'); bg2.addColorStop(0.5, 'rgba(255,220,120,0.2)'); bg2.addColorStop(1, 'rgba(255,110,140,0.15)');
      ctx.fillStyle = bg2; D.rr(ctx, 20, yy, 216, 42, 9); ctx.fill();
      const bgr = ctx.createLinearGradient(20, 0, 236, 0);
      bgr.addColorStop(0, 'rgba(100,210,255,0.1)'); bgr.addColorStop(0.25, 'rgba(140,225,255,0.9)'); bgr.addColorStop(0.75, 'rgba(255,225,130,0.9)'); bgr.addColorStop(1, 'rgba(255,130,150,0.1)');
      ctx.strokeStyle = bgr; ctx.lineWidth = 1.0; D.rr(ctx, 20, yy, 216, 42, 9); ctx.stroke();
      // 小标签
      D.fillRR(ctx, 28, yy + 5, 30, 9.4, 4.7, 'rgba(255,210,90,0.16)'); D.strokeRR(ctx, 28, yy + 5, 30, 9.4, 4.7, 'rgba(255,220,120,0.7)', 0.7);
      T.draw(ctx, 'BOSS', 43, yy + 9.9, { size: 6.2, weight: 900, kind: 'display', color: '#ffe36a', align: 'center', spacing: 1, shadow: false });
      // 名字（渐变金色）
      const ng = ctx.createLinearGradient(0, yy + 10, 0, yy + 28);
      ng.addColorStop(0, '#fffbe6'); ng.addColorStop(0.45, '#ffe36a'); ng.addColorStop(1, '#ffb03c');
      T.draw(ctx, bn.name, 128, yy + 19.4, { size: 17, weight: 900, kind: 'display', color: ng, align: 'center', outline: '#3a1400', outlineWidth: 2.6, glow: 'rgba(255,190,80,0.4)', glowBlur: 3, spacing: 1.2 });
      T.draw(ctx, bn.cn, 128, yy + 33.4, { size: 8.4, weight: 700, color: '#a9edff', align: 'center', spacing: 1.5, shadow: false });
      ctx.restore();
    }
  };

  function RR(w, h) { return Math.min(3, Math.max(0.2, Math.min(w, h) / 2)); }
})();
