/* uimisc.js — 高清界面（下）：暂停 / 武器获得 / GAME OVER / 结局 / 渲染分发与主循环 */
(function () {
  'use strict';
  const RM = window.RM, D = RM.Draw, T = RM.Text, K = RM.K;
  const W = RM.W, H = RM.H;
  const UI = RM.UI = RM.UI || {};
  const panel = UI._panel, chip = UI._chip, keycap = UI._keycap, fullGrad = UI._fullGrad;

  const WCOL = { buster: '#ffd23e', rain: '#59d8ff', flash: '#ffe84a', pharaoh: '#ffb347', ring: '#ff7fd6', dust: '#e6bd7a', dive: '#6fdcff', skull: '#c2a8ff', drill: '#ff9a3c' };
  const WNOTES = {
    rain: ['全屏降雨，伤害所有敌人', '并清除敌方所有弹幕'],
    flash: ['冻结敌人与弹幕', '对闪光人效果拔群'],
    pharaoh: ['发射大型法老光弹', '可贯穿多个敌人'],
    ring: ['回旋圆环，去程与回程', '各命中一次'],
    dust: ['旋转锯片，命中后分裂', '出四枚散射碎片'],
    dive: ['发射自动追踪的导弹', '命中后小范围爆炸'],
    skull: ['环绕自身的骷髅护盾', '可抵挡敌方弹幕'],
    drill: ['钻头炸弹，触碰即爆炸', '造成范围伤害']
  };

  // ==================== 暂停 ====================
  UI.drawPaused = function (g) {
    const ctx = g.ctx, t = g.time, p = g.player;
    ctx.fillStyle = 'rgba(3,6,16,0.58)'; ctx.fillRect(0, 0, W, H);
    const x = 34, y = 52, w = 188, h = 136;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 128, y + h / 2, 120, '#2a6bff', 0.25); ctx.restore();
    panel(ctx, x, y, w, h, 10, 'rgba(18,34,78,0.95)', 'rgba(8,14,36,0.96)', 'rgba(120,190,255,0.65)');
    const tg = ctx.createLinearGradient(0, y + 8, 0, y + 26);
    tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.55, '#ffe36a'); tg.addColorStop(1, '#ffab2e');
    T.draw(ctx, 'PAUSED', 128, y + 17, { size: 20, weight: 900, kind: 'display', italic: true, color: tg, align: 'center', spacing: 2.6, outline: '#2a1400', outlineWidth: 2.8, glow: 'rgba(255,190,80,0.45)', glowBlur: 3 });
    T.draw(ctx, '游戏暂停', 128, y + 33, { size: 8.4, weight: 700, color: '#a9d8ff', align: 'center', spacing: 2.4 });
    // 当前武器
    const def = RM.WEAPONS[p.weapon], wc = WCOL[p.weapon] || '#ffd23e';
    const txt = '当前武器  ' + def.cn + '  ' + def.name;
    const tw = T.width(ctx, txt, { size: 8, weight: 800, spacing: 0.4 }) + 16;
    D.fillRR(ctx, 128 - tw / 2, y + 43, tw, 13, 6.5, 'rgba(10,20,46,0.8)'); D.strokeRR(ctx, 128 - tw / 2, y + 43, tw, 13, 6.5, RM.rgba(wc, 0.65), 0.75);
    D.glow(ctx, 128 - tw / 2 + 8, y + 49.5, 5, wc, 0.7); D.fillEll(ctx, 128 - tw / 2 + 8, y + 49.5, 1.8, 1.8, wc);
    T.draw(ctx, txt, 128 + 4, y + 49.9, { size: 8, weight: 800, color: '#e8f4ff', align: 'center', spacing: 0.4, shadow: false });
    // 按键提示
    let kx = 44;
    kx += keycap(ctx, kx, y + 68, 'ENTER', 26) + 4;
    kx += keycap(ctx, kx, y + 68, 'C', 11, { kind: 'mono' }) + 2;
    kx += keycap(ctx, kx, y + 68, 'V', 11, { kind: 'mono' }) + 5;
    T.draw(ctx, '继续游戏', kx, y + 74, { size: 8, weight: 700, color: '#d6e8ff' });
    kx = 46;
    kx += keycap(ctx, kx, y + 88, 'ESC', 18, { c0: '#6b3140', c1: '#3a1824', border: 'rgba(255,160,170,0.6)' }) + 5;
    T.draw(ctx, '放弃本关并返回关卡选择', kx, y + 94, { size: 8, weight: 700, color: '#ffb8c2' });
    // 小提示
    const tip = '小提示：选关界面会直接显示每个首领的弱点武器';
    T.draw(ctx, tip, 128, y + 116, { size: 7.2, weight: 700, color: '#8fb2e6', align: 'center' });
    T.draw(ctx, '空格 冲刺 · 冲刺中/后按 V 大跳 · 长按 C 蓄力', 128, y + 126, { size: 7.2, weight: 700, color: '#6f8fc4', align: 'center' });
  };

  // ==================== 武器获得 ====================
  UI.drawWeaponGet = function (g) {
    const ctx = g.ctx, t = g.time, wid = g.weaponGet;
    const def = RM.WEAPONS[wid] || { name: '', cn: '' };
    const wc = WCOL[wid] || '#ffd23e';
    fullGrad(ctx, [[0, '#050a22'], [0.5, '#0e1c50'], [1, '#1a2c74']]);
    // 旋转放射光
    ctx.save(); ctx.translate(128, 108); ctx.rotate(t * 0.18); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      const rg = ctx.createLinearGradient(0, 0, 190, 0);
      rg.addColorStop(0, RM.rgba(wc, 0.22)); rg.addColorStop(1, RM.rgba(wc, 0));
      ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(200, -13); ctx.lineTo(200, 13); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    D.glow(ctx, 66, 130, 70, wc, 0.22);
    // 地面光带
    const fg = ctx.createLinearGradient(0, 176, 0, 240);
    fg.addColorStop(0, 'rgba(4,8,26,0)'); fg.addColorStop(0.25, 'rgba(4,8,26,0.78)'); fg.addColorStop(1, 'rgba(2,4,14,0.95)');
    ctx.fillStyle = fg; ctx.fillRect(0, 176, W, 64);
    const ln = ctx.createLinearGradient(0, 0, W, 0);
    ln.addColorStop(0, RM.rgba(wc, 0)); ln.addColorStop(0.5, RM.rgba(wc, 0.8)); ln.addColorStop(1, RM.rgba(wc, 0));
    ctx.fillStyle = ln; ctx.fillRect(0, 177, W, 0.9);

    // 洛克人立绘
    const p = g.player;
    const ox = p.x, oy = p.y, odir = p.dir, ostate = p.state, oh = p.h, ow = p.w, oinv = p.invuln, ofl = p.flashHit, omz = p.muzzle, och = p.chargeT, ot = g.weaponToast, ovy = p.vy, oon = p.onGround;
    p.state = 'normal'; p.h = 22; p.w = 12; p.dir = 1; p.invuln = 0; p.flashHit = 0; p.muzzle = 0; p.chargeT = 0; g.weaponToast = 0; p.vy = 0; p.onGround = true;
    p.x = -6; p.y = -22;
    D.fillEll(ctx, 66, 177, 34, 5, 'rgba(0,0,0,0.45)'); D.fillEll(ctx, 66, 177, 22, 3.2, RM.rgba(wc, 0.35));
    ctx.save(); ctx.translate(66, 176 + Math.round(Math.sin(t * 2) * 1.6)); ctx.scale(2.25, 2.25);
    p.draw(ctx, { x: 0, y: 0 });
    ctx.restore();
    p.x = ox; p.y = oy; p.dir = odir; p.state = ostate; p.h = oh; p.w = ow; p.invuln = oinv; p.flashHit = ofl; p.muzzle = omz; p.chargeT = och; g.weaponToast = ot; p.vy = ovy; p.onGround = oon;

    // 武器信息卡
    const cx0 = 110, cy0 = 26, cw = 138, ch = 132;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, cx0 + cw / 2, cy0 + ch / 2, 100, wc, 0.22); ctx.restore();
    panel(ctx, cx0, cy0, cw, ch, 9, 'rgba(16,30,72,0.95)', 'rgba(7,13,34,0.96)', RM.rgba(wc, 0.75));
    // 卡片顶部彩条
    ctx.save(); D.rr(ctx, cx0 + 0.8, cy0 + 0.8, cw - 1.6, ch - 1.6, 8.2); ctx.clip();
    const bar = ctx.createLinearGradient(cx0, 0, cx0 + cw, 0);
    bar.addColorStop(0, RM.rgba(wc, 0)); bar.addColorStop(0.5, wc); bar.addColorStop(1, RM.rgba(wc, 0));
    ctx.fillStyle = bar; ctx.fillRect(cx0, cy0, cw, 1.6);
    ctx.restore();
    T.draw(ctx, 'NEW WEAPON', cx0 + cw / 2, cy0 + 12.6, { size: 6.8, weight: 800, kind: 'display', color: '#9fd8ff', align: 'center', spacing: 2.2, shadow: false });
    // 武器英文名（渐变）
    const ng = ctx.createLinearGradient(0, cy0 + 22, 0, cy0 + 44);
    ng.addColorStop(0, '#ffffff'); ng.addColorStop(0.45, '#ffe36a'); ng.addColorStop(1, '#ffab2e');
    T.draw(ctx, def.name || '', cx0 + cw / 2, cy0 + 32, { size: 21, weight: 900, kind: 'display', color: ng, align: 'center', spacing: 1.4, outline: '#2a1400', outlineWidth: 3, glow: 'rgba(255,190,80,0.4)', glowBlur: 3 });
    T.draw(ctx, def.cn || '', cx0 + cw / 2, cy0 + 50, { size: 12.2, weight: 900, color: '#ffffff', align: 'center', spacing: 2, outline: '#0a1230', outlineWidth: 2.2 });
    // 克制对象
    let target = null;
    for (const b in RM.WEAK) { if (RM.WEAK[b] === wid && b !== 'wily') { target = b; break; } }
    if (target) {
      const tt = '对 ' + RM.BOSS_DEFS[target].cn + ' 效果拔群！';
      const tw = T.width(ctx, tt, { size: 8.4, weight: 800, spacing: 0.5 }) + 16;
      D.fillRR(ctx, cx0 + cw / 2 - tw / 2, cy0 + 59, tw, 13.4, 6.7, 'rgba(20,80,50,0.45)');
      D.strokeRR(ctx, cx0 + cw / 2 - tw / 2, cy0 + 59, tw, 13.4, 6.7, 'rgba(120,255,190,0.65)', 0.7);
      T.draw(ctx, tt, cx0 + cw / 2, cy0 + 66, { size: 8.4, weight: 800, color: '#a8ffd0', align: 'center', spacing: 0.5, shadow: false });
    }
    // 分隔线
    const dv = ctx.createLinearGradient(cx0 + 14, 0, cx0 + cw - 14, 0);
    dv.addColorStop(0, 'rgba(140,190,255,0)'); dv.addColorStop(0.5, 'rgba(140,190,255,0.5)'); dv.addColorStop(1, 'rgba(140,190,255,0)');
    ctx.fillStyle = dv; ctx.fillRect(cx0 + 14, cy0 + 79, cw - 28, 0.7);
    // 说明两行
    const note = WNOTES[wid] || [];
    for (let i = 0; i < note.length; i++) T.draw(ctx, note[i], cx0 + cw / 2, cy0 + 90 + i * 12.6, { size: 7.9, weight: 700, color: '#cfe2ff', align: 'center', spacing: 0.3 });
    // 能量消耗标签
    const cost = '能量消耗 ' + def.cost + ' / 28';
    chip(ctx, cx0 + cw / 2 - 25, cy0 + 114, cost, { size: 6.6, bg: 'rgba(30,50,100,0.7)', border: 'rgba(130,180,255,0.5)', color: '#bfe0ff' });

    // 底部提示
    const blink = 0.62 + 0.38 * Math.abs(Math.sin(t * 4.2));
    D.fillRR(ctx, 62, 200, 132, 14, 7, 'rgba(26,58,124,0.8)'); D.strokeRR(ctx, 62, 200, 132, 14, 7, 'rgba(150,215,255,0.65)', 0.8);
    T.draw(ctx, '按 ENTER 返回关卡选择', 128, 207.4, { size: 8, weight: 800, color: '#e8f6ff', align: 'center', spacing: 0.8, alpha: blink, shadow: false });
    T.draw(ctx, '按 Q / E 可在下一关切换新武器', 128, 224.5, { size: 7.2, weight: 700, color: '#7f9ad0', align: 'center', spacing: 0.5 });
    // 漂浮光点
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const px0 = (i * 53 + t * (8 + (i % 4) * 4)) % 256, py0 = 210 - ((i * 37 + t * 14) % 190);
      D.glow(ctx, px0, py0, 3.6, i % 3 === 0 ? '#ffe36a' : wc, 0.5);
    }
    ctx.restore();
  };

  // ==================== GAME OVER ====================
  UI.drawGameOver = function (g) {
    const ctx = g.ctx, t = g.time;
    fullGrad(ctx, [[0, '#10050c'], [0.55, '#2a0a16'], [1, '#12040a']]);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 128, 74, 100, '#ff2a4a', 0.22); ctx.restore();
    // 背景斜线纹理
    ctx.save(); ctx.globalAlpha = 0.06; ctx.strokeStyle = '#ff8a9a'; ctx.lineWidth = 1;
    for (let i = -10; i < 30; i++) { ctx.beginPath(); ctx.moveTo(i * 12, 0); ctx.lineTo(i * 12 - 60, H); ctx.stroke(); }
    ctx.restore();
    // GAME OVER
    T.draw(ctx, 'GAME OVER', 130, 71.6, { size: 34, weight: 900, kind: 'display', italic: true, color: '#2a0410', align: 'center', spacing: 1.8, shadow: false });
    const gg = ctx.createLinearGradient(0, 52, 0, 90);
    gg.addColorStop(0, '#ffffff'); gg.addColorStop(0.42, '#ff9aaa'); gg.addColorStop(1, '#ff2f56');
    T.draw(ctx, 'GAME OVER', 128, 69, { size: 34, weight: 900, kind: 'display', italic: true, color: gg, align: 'center', spacing: 1.8, outline: '#34000c', outlineWidth: 3.6, glow: 'rgba(255,70,100,0.55)', glowBlur: 5 });
    T.draw(ctx, '洛克人的能量耗尽了……', 128, 98, { size: 9.6, weight: 700, color: '#e8c8d2', align: 'center', spacing: 2 });

    const items = ['CONTINUE', 'EXIT TO STAGE SELECT'];
    const cn = ['继续（生命回满，从检查点 / 首领战重新开始）', '返回关卡选择'];
    const bw = 164, bh = 16, gap = 20.5, sy = 124;
    for (let i = 0; i < 2; i++) {
      const y = sy + i * gap, sel = g.goCursor === i, x = 128 - bw / 2;
      if (sel) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 128, y + bh / 2, 76, '#ff3f6c', 0.35); ctx.restore();
        const sg = ctx.createLinearGradient(x, 0, x + bw, 0);
        sg.addColorStop(0, 'rgba(120,28,52,0.92)'); sg.addColorStop(0.5, 'rgba(196,54,86,0.94)'); sg.addColorStop(1, 'rgba(120,28,52,0.92)');
        D.fillRR(ctx, x, y, bw, bh, 8, sg);
        ctx.strokeStyle = 'rgba(255,178,190,0.95)'; ctx.lineWidth = 1.0; D.rr(ctx, x, y, bw, bh, 8); ctx.stroke();
        const a = 0.65 + 0.35 * Math.sin(t * 6);
        ctx.globalAlpha = a;
        T.draw(ctx, '›', x + 11, y + bh / 2 + 0.4, { size: 12, weight: 900, color: '#ffe36a', align: 'center', shadow: false });
        T.draw(ctx, '‹', x + bw - 11, y + bh / 2 + 0.4, { size: 12, weight: 900, color: '#ffe36a', align: 'center', shadow: false });
        ctx.globalAlpha = 1;
      } else {
        D.fillRR(ctx, x, y, bw, bh, 8, 'rgba(26,12,22,0.72)');
        D.strokeRR(ctx, x, y, bw, bh, 8, 'rgba(150,80,100,0.5)', 0.75);
      }
      T.draw(ctx, items[i], 128, y + bh / 2 + 0.4, { size: 9.4, weight: 800, kind: 'display', color: sel ? '#ffffff' : '#c8a8b8', align: 'center', spacing: 1.1, outline: sel ? '#3a0a18' : null, outlineWidth: 1.6 });
    }
    T.draw(ctx, cn[g.goCursor], 128, 176.5, { size: 7.8, weight: 700, color: '#d6aebb', align: 'center', spacing: 0.4 });
    T.draw(ctx, '方向键选择  ·  ENTER 确认', 128, 226, { size: 7.2, weight: 700, color: '#8a6a7e', align: 'center', spacing: 1 });
  };

  // ==================== 结局 ====================
  UI.drawEnding = function (g) {
    const ctx = g.ctx, t = g.time;
    // 晨曦天空
    fullGrad(ctx, [[0, '#040818'], [0.3, '#12225a'], [0.58, '#5a3a72'], [0.76, '#e0745a'], [0.9, '#ffb45e'], [1, '#ffd58a']]);
    // 星星（顶部渐隐）
    const rnd = RM.rng(21);
    for (let i = 0; i < 60; i++) {
      const x = rnd() * W, y = rnd() * 120, ph = rnd() * 6.28;
      ctx.globalAlpha = (0.25 + 0.65 * Math.abs(Math.sin(t * 1.1 + ph))) * (1 - y / 130);
      D.fillEll(ctx, x, y, rnd() > 0.85 ? 0.75 : 0.42, rnd() > 0.85 ? 0.75 : 0.42, '#e8f2ff');
    }
    ctx.globalAlpha = 1;
    // 太阳
    const sx = 128, sy = 176;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    D.glow(ctx, sx, sy, 96, '#ffb347', 0.55); D.glow(ctx, sx, sy, 46, '#ffe9a8', 0.6);
    ctx.restore();
    const sg = ctx.createRadialGradient(sx - 6, sy - 8, 2, sx, sy, 27);
    sg.addColorStop(0, '#fffbe6'); sg.addColorStop(0.5, '#ffe08a'); sg.addColorStop(1, '#ff9a3c');
    ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 6.3); ctx.fillStyle = sg; ctx.fill(); ctx.restore();
    // 远山
    function hills(base, amp, col1, col2, par, seed) {
      const hg = ctx.createLinearGradient(0, base - amp - 10, 0, 240);
      hg.addColorStop(0, col1); hg.addColorStop(1, col2);
      ctx.beginPath(); ctx.moveTo(0, 240);
      for (let x = 0; x <= W; x += 4) {
        const wx = x + t * par;
        const y = base - Math.abs(Math.sin(wx * 0.022 + seed)) * amp - Math.sin(wx * 0.07 + seed * 2) * amp * 0.3;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, 240); ctx.closePath(); ctx.fillStyle = hg; ctx.fill();
    }
    hills(202, 26, '#2a2350', '#120e2c', 1.6, 0.4);
    hills(212, 16, '#171432', '#080a1c', 2.6, 2.1);
    // 海面
    const wg = ctx.createLinearGradient(0, 200, 0, 240);
    wg.addColorStop(0, 'rgba(30,36,86,0.35)'); wg.addColorStop(1, 'rgba(4,8,22,0.95)');
    ctx.fillStyle = wg; ctx.fillRect(0, 200, W, 40);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {
      const yy = 203 + i * 4, ww = 26 - i * 1.6 + Math.sin(t * 1.4 + i) * 4;
      D.fillRR(ctx, sx - ww / 2, yy, ww, 1.0, 0.5, 'rgba(255,206,130,' + (0.34 - i * 0.03) + ')');
    }
    ctx.restore();

    // 内容页
    const page = Math.min(g.endingPage, 2);
    if (page === 0) {
      const lines = [
        ['威利博士的巨大机器轰然倒下，', 13, '#ffe36a'],
        ['要塞在晨光中归于寂静。', 11, '#e8ecff'],
        ['', 8, '#fff'],
        ['城市再次恢复了和平，', 11, '#e8ecff'],
        ['而蓝色身影已悄然离去——', 11, '#e8ecff'],
        ['', 8, '#fff'],
        ['“只要还有需要守护的人，', 11.6, '#a9edff'],
        ['我就会一直战斗下去。”', 11.6, '#a9edff']
      ];
      let y = 22;
      for (let i = 0; i < lines.length; i++) {
        if (!lines[i][0]) { y += 6; continue; }
        T.draw(ctx, lines[i][0], 128, y, { size: lines[i][1], weight: i === 0 ? 900 : 700, color: lines[i][2], align: 'center', spacing: 1.0, outline: '#05081a', outlineWidth: 1.8, shadow: true });
        y += i === 0 ? 22 : 16.4;
      }
    } else if (page === 1) {
      T.draw(ctx, '—— 通关纪念 ——', 128, 26, { size: 15, weight: 900, color: '#ffe36a', align: 'center', spacing: 2.6, outline: '#2a1400', outlineWidth: 2.2, glow: 'rgba(255,190,80,0.4)', glowBlur: 3 });
      const cards = [
        ['击败首领', g.progress.defeated.length + ' / 8', '#7fe8ff'],
        ['获得武器', g.progress.weapons.length + ' / 8', '#ffd23e'],
        ['最终决战', '击破', '#ff9aaa']
      ];
      for (let i = 0; i < 3; i++) {
        const x = 16 + i * 77, y = 46, w = 71, h = 44;
        panel(ctx, x, y, w, h, 7, 'rgba(16,28,66,0.82)', 'rgba(8,14,36,0.86)', 'rgba(120,180,255,0.5)');
        T.draw(ctx, cards[i][0], x + w / 2, y + 12, { size: 7.4, weight: 700, color: '#a9c8f0', align: 'center', spacing: 1 });
        T.draw(ctx, cards[i][1], x + w / 2, y + 29.5, { size: 16, weight: 900, kind: 'display', color: cards[i][2], align: 'center', spacing: 0.6, outline: '#0a1430', outlineWidth: 2 });
      }
      T.draw(ctx, '最终决战：威利机器 · 击破', 128, 112, { size: 10.4, weight: 800, color: '#e8f0ff', align: 'center', spacing: 1.2, outline: '#05081a', outlineWidth: 1.8 });
      const tg = ctx.createLinearGradient(0, 126, 0, 144);
      tg.addColorStop(0, '#fffbe6'); tg.addColorStop(0.5, '#ffe36a'); tg.addColorStop(1, '#ffab2e');
      T.draw(ctx, '感谢游玩《洛克人4 · 钢之反击》', 128, 134, { size: 12.6, weight: 900, color: tg, align: 'center', spacing: 1.4, outline: '#2a1400', outlineWidth: 2.2 });
      T.draw(ctx, '八位首领的武器已全部集齐，蓝色身影的故事仍将继续。', 128, 154, { size: 8, weight: 600, color: '#cfe0ff', align: 'center', spacing: 0.6, outline: '#05081a', outlineWidth: 1.4 });
    } else {
      T.draw(ctx, 'STAFF', 128, 27, { size: 19, weight: 900, kind: 'display', color: '#ffe36a', align: 'center', spacing: 4, outline: '#2a1400', outlineWidth: 2.6, glow: 'rgba(255,190,80,0.4)', glowBlur: 3 });
      pxline(ctx, 84, 39, 88);
      const rows = [
        ['企划 / 程序 / 美术 / 配乐', '全部由代码实时生成'],
        ['引擎', 'HTML5 Canvas + WebAudio'],
        ['原作致敬', 'CAPCOM《ROCKMAN 4》'],
        ['声明', '非官方同人作品 · 请勿用于商业用途']
      ];
      let y = 50;
      for (let i = 0; i < rows.length; i++) {
        T.draw(ctx, rows[i][0], 128, y, { size: 8.6, weight: 900, color: '#ffe36a', align: 'center', spacing: 1.4, outline: '#05081a', outlineWidth: 1.6 });
        T.draw(ctx, rows[i][1], 128, y + 12.4, { size: 9.4, weight: 600, color: '#e8f0ff', align: 'center', spacing: 0.8, outline: '#05081a', outlineWidth: 1.6 });
        y += 31.5;
      }
    }
    // 分页点
    for (let i = 0; i < 3; i++) {
      D.fillEll(ctx, 120 + i * 8, 214, i === page ? 2.0 : 1.3, i === page ? 2.0 : 1.3, i === page ? '#ffe36a' : 'rgba(220,235,255,0.4)');
      if (i === page) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 120 + i * 8, 214, 5, '#ffe36a', 0.6); ctx.restore(); }
    }
    const blink = 0.6 + 0.4 * Math.abs(Math.sin(t * 3.6));
    T.draw(ctx, page >= 2 ? 'ENTER 返回标题' : 'ENTER 继续', 128, 229, { size: 7.4, weight: 800, color: '#dff0ff', align: 'center', spacing: 1.6, alpha: blink, outline: '#05081a', outlineWidth: 1.6 });
  };
  function pxline(ctx, x, y, w) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(255,220,120,0)'); g.addColorStop(0.5, 'rgba(255,220,120,0.8)'); g.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, 0.8);
  }

  // ==================== 渲染分发 ====================
  UI.render = function (g) {
    const ctx = g.ctx;
    // 复位到设备像素，再以 4x 变换进入 256×240 世界坐标
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.setTransform(RM.K, 0, 0, RM.K, 0, 0);
    switch (g.state) {
      case 'title': UI.drawTitle(g); break;
      case 'help': UI.drawHelp(g); break;
      case 'chars': UI.drawChars(g); break;
      case 'select': UI.drawSelect(g); break;
      case 'intro': UI.drawIntro(g); break;
      case 'playing': UI.drawWorld(g); UI.drawHUD(g); break;
      case 'paused': UI.drawWorld(g); UI.drawHUD(g); UI.drawPaused(g); break;
      case 'weaponget': UI.drawWeaponGet(g); break;
      case 'gameover': UI.drawGameOver(g); break;
      case 'ending': UI.drawEnding(g); break;
      default: ctx.fillStyle = '#04060f'; ctx.fillRect(0, 0, W, H);
    }
  };

  // ==================== 启动 ====================
  function boot() {
    RM.Gfx.init();
    const game = new RM.Game();
    game.ctx = RM.Gfx.ctx;
    game.canvas = RM.Gfx.canvas;
    RM.game = game;
    window.__RM_GAME = game;

    const btn = document.getElementById('btn-sound');
    const sync = function () { if (btn) btn.textContent = RM.Audio.isMuted() ? '🔇 声音：关' : '🔊 声音：开'; };
    if (btn) {
      btn.addEventListener('click', function () { RM.emit('gesture'); game.toggleMute(); btn.blur(); });
      sync();
    }
    const origToggle = game.toggleMute.bind(game);
    game.toggleMute = function () { origToggle(); sync(); };
    window.addEventListener('pointerdown', function () { RM.emit('gesture'); }, { passive: true });

    const STEP = 1 / 60;
    let last = 0, acc = 0;
    function frame(ts) {
      requestAnimationFrame(frame);
      if (!last) last = ts;
      let dt = (ts - last) / 1000;
      last = ts;
      if (dt > 0.1) dt = 0.1;
      if (dt < 0) dt = 0;
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < 6) {
        RM.Input.beginTick();
        try { game.tick(); } catch (err) { console.error(err); }
        acc -= STEP; steps++;
      }
      if (acc > STEP * 4) acc = 0;
      try { RM.UI.render(game); } catch (err) { console.error(err); }
    }
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
