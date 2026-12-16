/* uiscreens.js — 高清界面（上）：标题 / 操作说明 / 关卡选择 / 开场 */
(function () {
  'use strict';
  const RM = window.RM, D = RM.Draw, T = RM.Text, K = RM.K;
  const W = RM.W, H = RM.H;
  const UI = RM.UI = RM.UI || {};

  function fullGrad(ctx, stops) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function panel(ctx, x, y, w, h, r, top, bot, border, glow) {
    if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, x + w / 2, y + h / 2, Math.max(w, h) * 0.8, glow, 0.25); ctx.restore(); }
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, top); g.addColorStop(1, bot);
    D.rr(ctx, x, y, w, h, r); ctx.fillStyle = g; ctx.fill();
    if (border) { ctx.strokeStyle = border; ctx.lineWidth = 0.9; ctx.stroke(); }
    // 顶部高光
    ctx.save(); D.rr(ctx, x + 0.8, y + 0.8, w - 1.6, h - 1.6, Math.max(0.5, r - 0.6)); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h * 0.42); ctx.restore();
  }
  function chip(ctx, x, y, text, opt) {
    opt = opt || {};
    const size = opt.size || 7.2, padX = opt.padX === undefined ? 4.5 : opt.padX, h = opt.h || (size + 4.4);
    const w = T.width(ctx, text, { size: size, weight: opt.weight || 800, spacing: opt.spacing || 0 }) + padX * 2;
    D.fillRR(ctx, x, y, w, h, h / 2, opt.bg || 'rgba(70,120,220,0.22)');
    D.strokeRR(ctx, x, y, w, h, h / 2, opt.border || 'rgba(120,190,255,0.55)', 0.7);
    T.draw(ctx, text, x + w / 2, y + h / 2 + 0.2, { size: size, weight: opt.weight || 800, color: opt.color || '#dff0ff', align: 'center', spacing: opt.spacing || 0, shadow: false });
    return w;
  }
  function keycap(ctx, x, y, text, w, opt) {
    opt = opt || {};
    const h = opt.h || 11.5, size = opt.size || 6.8;
    D.fillRR(ctx, x, y + 0.9, w, h, 2.6, 'rgba(0,0,0,0.45)');
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, opt.c0 || '#3a568f'); g.addColorStop(1, opt.c1 || '#1d2c54');
    D.fillRR(ctx, x, y, w, h, 2.6, g);
    D.strokeRR(ctx, x, y, w, h, 2.6, opt.border || 'rgba(150,200,255,0.65)', 0.65);
    D.fillRR(ctx, x + 1.4, y + 1.0, w - 2.8, 1.5, 0.75, 'rgba(255,255,255,0.28)');
    T.draw(ctx, text, x + w / 2, y + h / 2 + 0.3, { size: size, weight: 800, kind: 'mono', color: opt.color || '#eaf4ff', align: 'center', shadow: false });
    return w;
  }
  UI._panel = panel; UI._chip = chip; UI._keycap = keycap; UI._fullGrad = fullGrad;

  function starDust(ctx, t, seed, n, ymax, col) {
    const rnd = RM.rng(seed);
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * (ymax || H), ph = rnd() * 6.28, s = rnd() > 0.85 ? 0.85 : 0.45;
      ctx.globalAlpha = 0.25 + 0.7 * Math.abs(Math.sin(t * 1.1 + ph));
      D.fillEll(ctx, x, y, s, s, i % 6 === 0 ? '#9fe8ff' : (col || '#e8f2ff'));
    }
    ctx.globalAlpha = 1;
  }

  // 首领头像缓存（按 4x 设备分辨率绘制矢量首领）
  function getPortrait(g, id) {
    if (g.portraits[id]) return g.portraits[id];
    const d = RM.BOSS_DEFS[id];
    const cv = document.createElement('canvas');
    cv.width = 40 * K; cv.height = 40 * K;
    const c = cv.getContext('2d');
    c.scale(K, K);
    const sc = id === 'wily' ? 0.72 : 0.82;
    c.translate(20, id === 'wily' ? 20 : 21.4); c.scale(sc, sc);
    const fake = { x: -d.w / 2, y: -d.h / 2, w: d.w, h: d.h, dir: 1 };
    fake.flash = 0; fake.t = 1; fake.mode = 'stand'; fake.modeT = 40; fake.phase = 1; fake.attackT = 99; fake.burrowPhase = 0; fake.def = d; fake.id = id;
    const fn = (RM.BossDraw || {})[id];
    if (fn) fn(c, fake, { x: 0, y: 0 });
    g.portraits[id] = cv;
    return cv;
  }
  UI.getPortrait = getPortrait;

  // ==================== 标题画面 ====================
  UI.drawTitle = function (g) {
    const ctx = g.ctx, t = g.time;
    fullGrad(ctx, [[0, '#04061a'], [0.45, '#0a1338'], [0.8, '#12245a'], [1, '#0a1230']]);
    starDust(ctx, t, 7, 80, 170);
    // 光晕与轨道环
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    D.glow(ctx, 128, 62, 105, '#2f7dff', 0.28);
    D.glow(ctx, 196, 52, 55, '#ffb347', 0.16);
    ctx.restore();
    ctx.save(); ctx.translate(128, 62);
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.rotate(t * (0.05 + i * 0.03) * (i % 2 ? -1 : 1) + i);
      ctx.strokeStyle = 'rgba(110,190,255,' + (0.22 - i * 0.05) + ')'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.ellipse(0, 0, 86 - i * 12, 34 - i * 5, 0, 0.15, 2.6); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 86 - i * 12, 34 - i * 5, 0, 3.3, 5.6); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    // 远景城市天际线
    const sky = ctx.createLinearGradient(0, 150, 0, 240);
    sky.addColorStop(0, 'rgba(18,40,100,0)'); sky.addColorStop(1, 'rgba(10,22,60,0.9)');
    ctx.fillStyle = sky; ctx.fillRect(0, 150, W, 90);
    const rnd = RM.rng(33);
    for (let i = 0; i < 18; i++) {
      const bx = i * 15 - 4 + rnd() * 4, bh = 24 + rnd() * 44, bw = 12 + rnd() * 5;
      const cg = ctx.createLinearGradient(0, 240 - bh - 40, 0, 240);
      cg.addColorStop(0, '#122150'); cg.addColorStop(1, '#070c20');
      ctx.fillStyle = cg; ctx.fillRect(bx, 214 - bh, bw, bh + 30);
      ctx.fillStyle = 'rgba(110,180,255,0.25)'; ctx.fillRect(bx, 214 - bh, bw, 0.8);
      for (let k = 0; k < 4; k++) if ((i + k) % 3 === 0) { ctx.fillStyle = (k + i) % 2 ? 'rgba(255,220,120,0.85)' : 'rgba(110,210,255,0.8)'; ctx.fillRect(bx + 2 + (k % 2) * 5, 214 - bh + 6 + k * 7, 2.2, 3); }
    }
    // 地平线辉光
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createLinearGradient(0, 206, 0, 240);
    hg.addColorStop(0, 'rgba(80,170,255,0)'); hg.addColorStop(0.5, 'rgba(90,180,255,0.25)'); hg.addColorStop(1, 'rgba(20,40,90,0.1)');
    ctx.fillStyle = hg; ctx.fillRect(0, 206, W, 34); ctx.restore();
    ctx.fillStyle = 'rgba(4,8,22,0.55)'; ctx.fillRect(0, 214, W, 26);

    // ===== LOGO =====
    // 背后速度线
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const yy = 34 + i * 7.2, ww = 74 + ((i * 37) % 40);
      ctx.fillStyle = 'rgba(90,170,255,' + (0.08 + (i % 3) * 0.035) + ')';
      ctx.beginPath(); ctx.moveTo(128 - ww - 28, yy + 2.2); ctx.lineTo(128 + ww + 6, yy); ctx.lineTo(128 + ww - 2, yy + 2.8); ctx.lineTo(128 - ww - 40, yy + 5); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 标题 ROCKMAN（斜体渐变金属字，带厚度阴影与辉光）
    const logoFont = { size: 31, weight: 900, kind: 'display', italic: true, align: 'center', spacing: 0.4 };
    T.draw(ctx, 'ROCKMAN', 106.8, 57.6, Object.assign({}, logoFont, { color: '#071438', outline: '#040a22', outlineWidth: 4.6, glow: 'rgba(40,120,255,0.35)', glowBlur: 6, shadow: false }));
    const lg = ctx.createLinearGradient(0, 34, 0, 76);
    lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.38, '#9fe8ff'); lg.addColorStop(0.62, '#3fa8ff'); lg.addColorStop(1, '#1b5fe0');
    T.draw(ctx, 'ROCKMAN', 105, 55.6, Object.assign({}, logoFont, { color: lg, outline: '#081a4a', outlineWidth: 2.2, glow: 'rgba(80,190,255,0.55)', glowBlur: 4, shadow: false }));
    // 数字 4
    const fg = ctx.createLinearGradient(0, 26, 0, 86);
    fg.addColorStop(0, '#fffbe0'); fg.addColorStop(0.4, '#ffe36a'); fg.addColorStop(0.75, '#ffb02e'); fg.addColorStop(1, '#e07810');
    T.draw(ctx, '4', 215.8, 55.8, { size: 62, weight: 900, kind: 'display', italic: true, color: '#3a1c00', outline: '#3a1c00', outlineWidth: 7, align: 'center', shadow: false });
    T.draw(ctx, '4', 213, 53, { size: 62, weight: 900, kind: 'display', italic: true, color: fg, outline: '#5a2e00', outlineWidth: 2.4, glow: 'rgba(255,180,60,0.5)', glowBlur: 5, align: 'center', shadow: false });
    // 顶部小标签
    T.draw(ctx, 'STEEL  RETALIATION', 128, 26, { size: 7.2, weight: 800, kind: 'display', color: '#9fd0ff', align: 'center', spacing: 3, shadow: false, alpha: 0.9 });
    // 装饰线
    const dl = ctx.createLinearGradient(26, 0, 230, 0);
    dl.addColorStop(0, 'rgba(100,200,255,0)'); dl.addColorStop(0.25, 'rgba(120,210,255,0.8)'); dl.addColorStop(0.75, 'rgba(255,220,120,0.8)'); dl.addColorStop(1, 'rgba(255,220,120,0)');
    ctx.fillStyle = dl; ctx.fillRect(26, 82.4, 204, 0.8);
    // 中文副标题
    const cg = ctx.createLinearGradient(0, 90, 0, 112);
    cg.addColorStop(0, '#fffbe6'); cg.addColorStop(0.5, '#ffe36a'); cg.addColorStop(1, '#ffab2e');
    T.draw(ctx, '钢之反击', 128, 99, { size: 21, weight: 900, color: cg, align: 'center', spacing: 4, outline: '#3a1800', outlineWidth: 3.2, glow: 'rgba(255,180,60,0.45)', glowBlur: 4 });
    T.draw(ctx, '仿《洛克人4》同人横版动作游戏', 128, 116.5, { size: 8.6, weight: 700, color: '#cfe2ff', align: 'center', spacing: 1.2 });
    if (g.hasSave) {
      const s = g.saved, n = s ? s.defeated.length : 0;
      const txt = '存档进度  ' + n + ' / 8' + (s && s.wily ? '  ·  已通关' : '');
      const tw = T.width(ctx, txt, { size: 7.4, weight: 800, spacing: 0.6 }) + 14;
      D.fillRR(ctx, 128 - tw / 2, 124.5, tw, 11, 5.5, 'rgba(30,70,140,0.55)');
      D.strokeRR(ctx, 128 - tw / 2, 124.5, tw, 11, 5.5, 'rgba(120,200,255,0.6)', 0.7);
      T.draw(ctx, txt, 128, 130.3, { size: 7.4, weight: 800, color: '#bde8ff', align: 'center', spacing: 0.6, shadow: false });
    }

    // ===== 菜单 =====
    const items = g.titleItems;
    const many = items.length >= 5;
    const gap = many ? 15.3 : 16.8, bh = many ? 12.7 : 13.8, bw = 130;
    const startY = many ? 139 : 141;
    for (let i = 0; i < items.length; i++) {
      const y = startY + i * gap, sel = g.titleCursor === i;
      const x = 128 - bw / 2;
      if (sel) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 128, y + bh / 2, bw * 0.62, '#3fa8ff', 0.35); ctx.restore();
        const sg = ctx.createLinearGradient(x, 0, x + bw, 0);
        sg.addColorStop(0, 'rgba(38,96,196,0.9)'); sg.addColorStop(0.5, 'rgba(64,140,240,0.92)'); sg.addColorStop(1, 'rgba(38,96,196,0.9)');
        D.fillRR(ctx, x, y, bw, bh, 6.6, sg);
        const bg2 = ctx.createLinearGradient(x, 0, x + bw, 0);
        bg2.addColorStop(0, 'rgba(140,220,255,0.4)'); bg2.addColorStop(0.5, '#bff0ff'); bg2.addColorStop(1, 'rgba(255,220,130,0.8)');
        ctx.strokeStyle = bg2; ctx.lineWidth = 1.0; D.rr(ctx, x, y, bw, bh, 6.6); ctx.stroke();
        D.fillRR(ctx, x + 5, y + 1.5, bw - 10, 2.0, 1.0, 'rgba(255,255,255,0.28)');
        const a = 0.65 + 0.35 * Math.sin(t * 6);
        ctx.save(); ctx.globalAlpha = a;
        T.draw(ctx, '›', x + 11, y + bh / 2 + 0.4, { size: 11.5, weight: 900, color: '#ffe36a', align: 'center', shadow: false });
        T.draw(ctx, '‹', x + bw - 11, y + bh / 2 + 0.4, { size: 11.5, weight: 900, color: '#ffe36a', align: 'center', shadow: false });
        ctx.restore();
      } else {
        D.fillRR(ctx, x, y, bw, bh, 6.6, 'rgba(12,22,52,0.62)');
        D.strokeRR(ctx, x, y, bw, bh, 6.6, 'rgba(86,120,190,0.45)', 0.75);
      }
      T.draw(ctx, items[i].label, 128, y + bh / 2 + 0.4, { size: many ? 8.5 : 9.2, weight: 800, kind: 'display', color: sel ? '#ffffff' : '#9fb4dd', align: 'center', spacing: 0.8, outline: sel ? '#0c2258' : null, outlineWidth: 1.6, shadow: sel });
    }
    // 当前项说明
    const descs = { new: '开始新的冒险，挑战八位机器人首领', continue: '读取存档，继续上次的冒险', help: '查看操作说明与玩法提示', sound: '开启或关闭全部声音' };
    const cur = items[g.titleCursor];
    if (cur) {
      const cd = RM.CHAR_DEFS[g.charId] || RM.CHAR_DEFS.rock;
      const txt = cur.id === 'char' ? ('当前角色：' + cd.cn + ' ' + cd.name + ' · 点击选择其他角色') : (descs[cur.id] || '');
      T.draw(ctx, txt, 128, 218, { size: 7.9, weight: 700, color: '#9fe0ff', align: 'center', spacing: 0.5, alpha: 0.92 });
    }
    T.draw(ctx, '方向键选择  ·  ENTER 确认  ·  M 静音', 128, 230.5, { size: 7, weight: 700, color: '#6f84ba', align: 'center', spacing: 0.8 });
  };

  // ==================== 操作说明 ====================
  UI.drawHelp = function (g) {
    const ctx = g.ctx, t = g.time;
    fullGrad(ctx, [[0, '#050818'], [0.6, '#0b1434'], [1, '#081026']]);
    starDust(ctx, t, 19, 40, H, '#9fc8ff');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 40, 30, 80, '#2a6bff', 0.25); D.glow(ctx, 220, 210, 80, '#ff9a3c', 0.12); ctx.restore();
    const tg = ctx.createLinearGradient(0, 8, 0, 24);
    tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.5, '#8fe4ff'); tg.addColorStop(1, '#2f9bff');
    T.draw(ctx, 'HOW TO PLAY', 128, 15, { size: 15, weight: 900, kind: 'display', color: tg, align: 'center', spacing: 2.4, outline: '#061640', outlineWidth: 2.4, glow: 'rgba(70,170,255,0.45)', glowBlur: 3 });
    T.draw(ctx, '操作说明  ·  玩法提示', 128, 27.5, { size: 7.6, weight: 700, color: '#9fb9e6', align: 'center', spacing: 1.6 });

    // 左列：操作
    panel(ctx, 7, 36, 116, 190, 6, 'rgba(20,38,82,0.85)', 'rgba(10,20,48,0.85)', 'rgba(90,150,240,0.5)');
    T.draw(ctx, '操作', 14, 44, { size: 8.8, weight: 900, color: '#ffe36a', spacing: 1 });
    ctx.fillStyle = 'rgba(255,220,120,0.45)'; ctx.fillRect(14, 49.4, 102, 0.55);
    const rows = [
      [['← →', 'A D'], '移动'],
      [['V', 'K'], '跳跃 / 二段跳（空中再按）'],
      [['C', 'J'], '攻击 · 长按蓄力 / 光刃'],
      [['↓+V', '空格'], '冲刺：地面滑铲 / 空中冲刺'],
      [['↓+V'], '↓+V：平台下穿 / 超级装甲砸地'],
      [['空格', 'V'], '大跳：冲刺中或冲刺后按 V'],
      [['↑ ↓'], '攀爬梯子'],
      [['Q/E', '1-8', 'T'], '切换武器 · 选关界面切角色'],
      [['ENTER', 'M'], '暂停 / 确认 · 静音']
    ];
    let ry = 50.6;
    for (let i = 0; i < rows.length; i++) {
      let kx = 13;
      for (let k = 0; k < rows[i][0].length; k++) {
        const txt = rows[i][0][k];
        const kw = Math.max(10, T.width(ctx, txt, { size: 6.4, weight: 800, kind: 'mono' }) + 6);
        keycap(ctx, kx, ry, txt, kw, { h: 11, size: 6.4 });
        kx += kw + 1.8;
      }
      T.draw(ctx, rows[i][1], 13, ry + 15.4, { size: 6.9, weight: 700, color: '#cfe2ff', spacing: 0.1 });
      ry += 19.4;
    }

    // 右列：流程提示
    panel(ctx, 129, 36, 120, 190, 6, 'rgba(34,26,64,0.85)', 'rgba(14,12,34,0.85)', 'rgba(190,140,255,0.45)');
    T.draw(ctx, '玩法', 136, 44, { size: 8.8, weight: 900, color: '#ffe36a', spacing: 1 });
    ctx.fillStyle = 'rgba(255,220,120,0.45)'; ctx.fillRect(136, 49.4, 106, 0.55);
    const tips = [
      ['任选 8 位首领关卡出击，击败后获得其武器', '#cfe2ff'],
      ['每位首领都有弱点武器，选关界面有提示', '#ffe36a'],
      ['集齐 8 种武器，解锁最终关「威利要塞」', '#ff9db0'],
      ['生命 28 格，受击后短暂无敌并被击退', '#cfe2ff'],
      ['尖刺与深坑会直接损失一命，请小心', '#ffb0b0'],
      ['每关中途有检查点，阵亡后从检查点重来', '#cfe2ff'],
      ['生命归零可 CONTINUE，首领战阵亡则该场重来', '#cfe2ff']
    ];
    let ty = 55.5;
    for (let i = 0; i < tips.length; i++) {
      D.fillEll(ctx, 138.5, ty + 3.4, 1.5, 1.5, '#ffd23e');
      const ny = T.wrap(ctx, tips[i][0], 143, ty + 3.4, 100, 9.2, { size: 7.1, weight: 600, color: tips[i][1], baseline: 'middle' });
      ty = Math.max(ty + 12.2, ny + 2.2);
    }
    const blink = 0.6 + 0.4 * Math.sin(t * 4.5);
    D.fillRR(ctx, 88, 230, 80, 8.6, 4.3, 'rgba(30,66,130,0.75)'); D.strokeRR(ctx, 88, 230, 80, 8.6, 4.3, 'rgba(140,210,255,0.6)', 0.65);
    T.draw(ctx, '按 ENTER / ESC 返回', 128, 234.6, { size: 6.9, weight: 800, color: '#c9e8ff', align: 'center', alpha: blink, shadow: false });
  };

  // ==================== 关卡选择 ====================
  const XS = [6, 68, 130, 192], YS = [31, 101], CW = 58, CH = 66;
  UI.drawSelect = function (g) {
    const ctx = g.ctx, t = g.time;
    const list = RM.Stages.STAGES;
    fullGrad(ctx, [[0, '#050918'], [0.5, '#0b1536'], [1, '#070d22']]);
    // 透视网格地面
    ctx.save(); ctx.strokeStyle = 'rgba(80,140,255,0.10)'; ctx.lineWidth = 0.6;
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(128, 150); ctx.lineTo(-100 + i * 60, 240); ctx.stroke(); }
    for (let i = 0; i < 4; i++) { const yy = 158 + i * i * 6 + i * 8; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 20, 30, 80, '#1f6bff', 0.22); D.glow(ctx, 236, 40, 70, '#ff8a3c', 0.10); ctx.restore();

    // 顶部标题
    T.draw(ctx, 'MISSION SELECT', 12, 8.4, { size: 6.4, weight: 800, kind: 'display', color: '#8fc8ff', spacing: 2.2, shadow: false });
    const hg = ctx.createLinearGradient(0, 11, 0, 27);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.5, '#9fe8ff'); hg.addColorStop(1, '#3fa8ff');
    T.draw(ctx, 'STAGE SELECT', 12, 19.5, { size: 15, weight: 900, kind: 'display', color: hg, spacing: 1.2, outline: '#061640', outlineWidth: 2.4, glow: 'rgba(70,170,255,0.4)', glowBlur: 3 });
    const n = g.progress.defeated.length;
    // 进度胶囊
    const px0 = 172, py0 = 7.5;
    D.fillRR(ctx, px0, py0, 76, 17, 8.5, 'rgba(10,22,52,0.8)'); D.strokeRR(ctx, px0, py0, 76, 17, 8.5, 'rgba(110,190,255,0.55)', 0.7);
    T.draw(ctx, '已击败', px0 + 9, py0 + 5.4, { size: 6.4, weight: 800, color: '#9fbfe8', shadow: false });
    T.draw(ctx, n + ' / 8', px0 + 67, py0 + 5.4, { size: 7.6, weight: 900, kind: 'display', color: '#ffe36a', align: 'right', shadow: false });
    D.fillRR(ctx, px0 + 9, py0 + 10, 58, 3.2, 1.6, 'rgba(20,34,64,0.9)');
    if (n > 0) D.fillRR(ctx, px0 + 9, py0 + 10, 58 * n / 8, 3.2, 1.6, D.lin(ctx, px0 + 9, 0, px0 + 67, 0, [[0, '#37c8ff'], [1, '#8fffe0']]));

    // 角色切换提示
    D.fillRR(ctx, 136, 8.6, 32, 16, 8, 'rgba(10,22,52,0.8)');
    D.strokeRR(ctx, 136, 8.6, 32, 16, 8, RM.rgba((RM.CHAR_DEFS[g.charId] || RM.CHAR_DEFS.rock).color, 0.6), 0.7);
    T.draw(ctx, 'T', 141.6, 16.8, { size: 7.6, weight: 900, kind: 'mono', color: '#ffe36a', align: 'center', shadow: false });
    T.draw(ctx, '角色', 153, 16.8, { size: 6.8, weight: 800, color: '#cfe2ff', align: 'center', shadow: false });

    // 卡片
    for (let i = 0; i < 8; i++) {
      const def = list[i], x = XS[i % 4], y = YS[Math.floor(i / 4)];
      const sel = g.selectCursor === i, clear = g.progress.defeated.indexOf(def.id) >= 0;
      const accent = def.theme === 'toad' ? '#4fe0a0' : def.theme === 'bright' ? '#ffe14a' : def.theme === 'pharaoh' ? '#ffb347' : def.theme === 'ring' ? '#ff7fc8' : def.theme === 'dust' ? '#ffa25a' : def.theme === 'dive' ? '#5fd8ff' : def.theme === 'skull' ? '#b79bff' : '#ff9a4a';
      if (sel) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, x + CW / 2, y + CH / 2, 46, accent, 0.35); ctx.restore();
      }
      const cy0 = sel ? y - 1.8 : y;
      // 卡片底
      const cg = ctx.createLinearGradient(0, cy0, 0, cy0 + CH);
      cg.addColorStop(0, sel ? '#22346b' : '#131e42'); cg.addColorStop(1, sel ? '#0e1938' : '#0a122a');
      D.rr(ctx, x, cy0, CW, CH, 5.5); ctx.fillStyle = cg; ctx.fill();
      if (sel) {
        const bg = ctx.createLinearGradient(x, cy0, x + CW, cy0 + CH);
        bg.addColorStop(0, '#bff0ff'); bg.addColorStop(0.5, accent); bg.addColorStop(1, '#ffe36a');
        ctx.strokeStyle = bg; ctx.lineWidth = 1.5; D.rr(ctx, x + 0.3, cy0 + 0.3, CW - 0.6, CH - 0.6, 5.3); ctx.stroke();
        D.rr(ctx, x - 0.5, cy0 - 0.5, CW + 1, CH + 1, 6); ctx.strokeStyle = 'rgba(160,225,255,0.35)'; ctx.lineWidth = 0.7; ctx.stroke();
      } else {
        ctx.strokeStyle = clear ? 'rgba(70,110,170,0.45)' : 'rgba(80,120,200,0.5)'; ctx.lineWidth = 0.8; D.rr(ctx, x + 0.3, cy0 + 0.3, CW - 0.6, CH - 0.6, 5.3); ctx.stroke();
        D.fillRR(ctx, x + 2, cy0 + 0.9, CW - 4, 0.8, 0.4, 'rgba(255,255,255,0.16)');
      }
      // 头像区
      const pvx = x + 9, pvy = cy0 + 4.5;
      D.fillRR(ctx, pvx - 1.2, pvy - 1.2, 42.4, 42.4, 5, 'rgba(8,14,34,0.9)');
      const rg = ctx.createRadialGradient(pvx + 20, pvy + 20, 2, pvx + 20, pvy + 22, 26);
      rg.addColorStop(0, RM.rgba(accent, clear ? 0.18 : 0.42)); rg.addColorStop(0.6, RM.rgba(accent, clear ? 0.06 : 0.16)); rg.addColorStop(1, 'rgba(6,10,26,0)');
      ctx.fillStyle = rg; D.rr(ctx, pvx - 1.2, pvy - 1.2, 42.4, 42.4, 5); ctx.fill();
      D.strokeRR(ctx, pvx - 1.2, pvy - 1.2, 42.4, 42.4, 5, RM.rgba(accent, clear ? 0.25 : 0.55), 0.7);
      const cv = getPortrait(g, def.boss);
      ctx.save(); ctx.globalAlpha = clear ? 0.36 : 1; ctx.drawImage(cv, pvx, pvy, 40, 40); ctx.restore();
      // 序号
      T.draw(ctx, '0' + (i + 1), x + 5.4, cy0 + 8.4, { size: 6.2, weight: 800, kind: 'mono', color: sel ? '#ffe36a' : 'rgba(160,190,240,0.75)', shadow: false });
      if (clear) {
        D.fillEll(ctx, x + CW - 7.4, cy0 + 7.6, 4.6, 4.6, 'rgba(10,40,26,0.9)'); D.fillEll(ctx, x + CW - 7.4, cy0 + 7.6, 3.9, 3.9, '#27b56e');
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.15; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(x + CW - 9.4, cy0 + 7.7); ctx.lineTo(x + CW - 8.1, cy0 + 9.1); ctx.lineTo(x + CW - 5.5, cy0 + 6.1); ctx.stroke();
      }
      // 名字
      T.draw(ctx, def.name.split(' ')[0], x + CW / 2, cy0 + 51.4, { size: 8.2, weight: 900, kind: 'display', color: sel ? '#ffe36a' : (clear ? '#93a8d0' : '#e8f4ff'), align: 'center', spacing: 0.5, shadow: true, shadowBlur: 1 });
      T.draw(ctx, def.cn, x + CW / 2, cy0 + 60.2, { size: 7.8, weight: 700, color: sel ? '#d6f0ff' : (clear ? '#7a8cb8' : '#9fb8e0'), align: 'center', spacing: 0.6 });
    }

    // 威利要塞
    const unlocked = n >= 8, fy = 170, fx = 38, fw = 180, fh = 23;
    const fsel = g.selectCursor === 8;
    if (unlocked) {
      if (fsel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 128, fy + fh / 2, 80, '#ff5a7a', 0.35); ctx.restore(); }
      const fg2 = ctx.createLinearGradient(0, fy, 0, fy + fh);
      fg2.addColorStop(0, fsel ? '#5a1c30' : '#2e101c'); fg2.addColorStop(1, fsel ? '#2a0c18' : '#180810');
      D.fillRR(ctx, fx, fy, fw, fh, 7, fg2);
      const fb = ctx.createLinearGradient(fx, 0, fx + fw, 0);
      fb.addColorStop(0, 'rgba(255,150,170,0.25)'); fb.addColorStop(0.5, fsel ? '#ffd6de' : 'rgba(255,120,140,0.75)'); fb.addColorStop(1, 'rgba(255,210,110,0.3)');
      ctx.strokeStyle = fb; ctx.lineWidth = 1.1; D.rr(ctx, fx, fy, fw, fh, 7); ctx.stroke();
      // 小图标（皇冠/城堡）
      D.glow(ctx, fx + 15, fy + fh / 2, 10, '#ffd23e', 0.55);
      ctx.fillStyle = '#ffe36a'; ctx.beginPath(); ctx.moveTo(fx + 9.4, fy + 15.4); ctx.lineTo(fx + 9.4, fy + 9.6); ctx.lineTo(fx + 12.4, fy + 12.2); ctx.lineTo(fx + 15.2, fy + 7.6); ctx.lineTo(fx + 18, fy + 12.2); ctx.lineTo(fx + 21, fy + 9.6); ctx.lineTo(fx + 21, fy + 15.4); ctx.closePath(); ctx.fill();
      const t1 = 'WILY FORTRESS', t2 = '最终关 · 四连战 + 威利机器';
      T.draw(ctx, t1, fx + 102, fy + 8, { size: 9.6, weight: 900, kind: 'display', color: fsel ? '#ffe36a' : '#ffc6d2', align: 'center', spacing: 1.2, outline: '#2a0810', outlineWidth: 1.8, shadow: true });
      T.draw(ctx, t2, fx + 102, fy + 17, { size: 7.2, weight: 700, color: fsel ? '#ffe0e6' : '#d99aa8', align: 'center', spacing: 0.8 });
    } else {
      D.fillRR(ctx, fx, fy, fw, fh, 7, 'rgba(10,16,36,0.72)'); D.strokeRR(ctx, fx, fy, fw, fh, 7, 'rgba(70,90,140,0.45)', 0.75);
      // 锁图标
      ctx.strokeStyle = '#6c7dab'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(fx + 16, fy + 10.4, 3.2, Math.PI, 0); ctx.stroke();
      D.fillRR(ctx, fx + 11.4, fy + 10.2, 9.2, 7.2, 2, '#47598a'); D.fillEll(ctx, fx + 16, fy + 13.4, 1.2, 1.2, '#1a2444');
      T.draw(ctx, '击败全部 8 位首领后开启威利要塞', fx + 106, fy + 11.8, { size: 7.8, weight: 700, color: '#7f90bd', align: 'center', spacing: 0.7 });
    }

    // ===== 信息面板 =====
    const iy = 197, ih = 38;
    panel(ctx, 6, iy, 244, ih, 6, 'rgba(16,28,62,0.94)', 'rgba(8,14,34,0.94)', 'rgba(100,150,235,0.5)');
    if (g.selectCursor < 8) {
      const def = list[g.selectCursor];
      const wdef = RM.WEAPONS[def.weak], wget = RM.WEAPONS[RM.BOSS_WEAPON[def.boss]];
      const clear = g.progress.defeated.indexOf(def.id) >= 0;
      // 第一行
      T.draw(ctx, def.name, 13, iy + 9.4, { size: 9.6, weight: 900, kind: 'display', color: '#ffe36a', spacing: 0.6, outline: '#1a1000', outlineWidth: 1.6 });
      T.draw(ctx, def.cn, 15 + T.width(ctx, def.name, { size: 9.6, weight: 900, kind: 'display', spacing: 0.6 }), iy + 9.8, { size: 8.4, weight: 800, color: '#ffffff' });
      if (clear) chip(ctx, 192, iy + 3.6, '已击败', { size: 6.8, bg: 'rgba(30,120,80,0.4)', border: 'rgba(110,255,180,0.6)', color: '#a8ffd0' });
      else chip(ctx, 176, iy + 3.6, '奖励 ' + wget.cn, { size: 6.8, bg: 'rgba(120,90,10,0.35)', border: 'rgba(255,220,110,0.55)', color: '#ffe6a0' });
      // 第二行
      T.draw(ctx, '关卡', 13, iy + 20.2, { size: 6.6, weight: 900, color: '#7fb2f0', spacing: 0.6, shadow: false });
      T.draw(ctx, def.place, 31, iy + 20.2, { size: 7.8, weight: 700, color: '#d6e8ff' });
      T.draw(ctx, '弱点', 124, iy + 20.2, { size: 6.6, weight: 900, color: '#7fb2f0', spacing: 0.6, shadow: false });
      D.fillEll(ctx, 141.6, iy + 20.2, 3.2, 3.2, 'rgba(255,220,120,0.22)');
      D.fillEll(ctx, 141.6, iy + 20.2, 1.6, 1.6, '#ffe36a');
      T.draw(ctx, wdef.cn + ' ', 147.5, iy + 20.2, { size: 7.8, weight: 800, color: '#ffe36a' });
      T.draw(ctx, '(' + wdef.name + ')', 147.5 + T.width(ctx, wdef.cn + ' ', { size: 7.8, weight: 800 }), iy + 20.4, { size: 6.6, weight: 700, kind: 'mono', color: '#a9bce6' });
      // 第三行
      T.draw(ctx, '武器', 13, iy + 30.6, { size: 6.6, weight: 900, color: '#7fb2f0', spacing: 0.6, shadow: false });
      T.draw(ctx, wget.cn, 31, iy + 30.6, { size: 7.6, weight: 700, color: '#bfe2ff' });
      const note = { rain: '全屏降雨 · 清弹幕', flash: '冻结全场 · 克制闪光人', pharaoh: '贯穿光弹', ring: '去回两段回旋环', dust: '分裂锯片', dive: '追踪导弹', skull: '环绕骷髅护盾', drill: '范围爆炸' }[RM.BOSS_WEAPON[def.boss]] || '';
      T.draw(ctx, note, 246, iy + 30.6, { size: 7.2, weight: 700, color: '#93a9d6', align: 'right' });
    } else {
      T.draw(ctx, 'WILY FORTRESS', 13, iy + 9.6, { size: 9.6, weight: 900, kind: 'display', color: '#ff6b8a', spacing: 0.6, outline: '#2a0810', outlineWidth: 1.6 });
      T.draw(ctx, '威利要塞', 15 + T.width(ctx, 'WILY FORTRESS', { size: 9.6, weight: 900, kind: 'display', spacing: 0.6 }), iy + 9.8, { size: 8.4, weight: 800, color: '#ffd6de' });
      chip(ctx, 176, iy + 3.6, '最终决战', { size: 6.8, bg: 'rgba(120,30,50,0.45)', border: 'rgba(255,130,150,0.6)', color: '#ffc6d2' });
      T.draw(ctx, '连续对战 法老人 / 圆环人 / 尘埃人 / 钻头人，随后迎战威利机器', 13, iy + 20.4, { size: 7.4, weight: 700, color: '#d6e8ff' });
      T.draw(ctx, '每场胜利都会回满生命与武器能量；阵亡将从头开始连战', 13, iy + 30.8, { size: 7.2, weight: 700, color: '#93a9d6' });
    }
    // 角色切换提示（按 T 后短暂显示）
    if (g.charToast > 0) {
      const cd = RM.CHAR_DEFS[g.charId] || RM.CHAR_DEFS.rock, a = Math.min(1, g.charToast / 16);
      const txt = '角色切换  ·  ' + cd.cn + '  ' + cd.name;
      const tw = T.width(ctx, txt, { size: 8, weight: 800, spacing: 0.6 }) + 22;
      ctx.save(); ctx.globalAlpha = a;
      D.fillRR(ctx, 128 - tw / 2, 37, tw, 17, 8.5, 'rgba(6,12,30,0.92)');
      D.strokeRR(ctx, 128 - tw / 2, 37, tw, 17, 8.5, RM.rgba(cd.color, 0.8), 0.8);
      D.fillEll(ctx, 128 - tw / 2 + 10, 45.5, 2.0, 2.0, cd.color);
      T.draw(ctx, txt, 132, 45.9, { size: 8, weight: 800, color: '#f0f6ff', align: 'center', spacing: 0.6, shadow: false });
      ctx.restore();
    }
  };

  // ==================== 关卡开场 ====================
  UI.drawIntro = function (g) {
    const ctx = g.ctx, def = g.currentDef, t = g.time;
    if (!def) return;
    const theme = RM.THEMES[def.theme];
    const top = theme ? theme.bgTop : '#081026', bot = theme ? theme.bgBot : '#162a5a';
    fullGrad(ctx, [[0, '#04060f'], [0.35, top], [0.82, RM.mix(top, bot, 0.7)], [1, bot]]);
    // 放射光
    ctx.save(); ctx.translate(128, 100);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 7 + t * 0.06);
      const rg = ctx.createLinearGradient(0, 0, 180, 0);
      rg.addColorStop(0, 'rgba(255,255,255,0.10)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(190, -10); ctx.lineTo(190, 10); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(3,6,16,0.45)'; ctx.fillRect(0, 0, W, H);
    // 装饰圆环
    ctx.save(); ctx.translate(128, 100);
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.arc(0, 0, 74, 0, 6.3); ctx.stroke();
    ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath(); ctx.arc(0, 0, 84, t * 0.1, t * 0.1 + 6.28); ctx.stroke();
    ctx.restore();
    // 顶部/底部装饰
    T.draw(ctx, 'STAGE START', 128, 15, { size: 7.2, weight: 800, kind: 'display', color: '#bfe2ff', align: 'center', spacing: 3, alpha: 0.9 });
    const ln = ctx.createLinearGradient(24, 0, 232, 0);
    ln.addColorStop(0, 'rgba(160,220,255,0)'); ln.addColorStop(0.5, 'rgba(180,235,255,0.8)'); ln.addColorStop(1, 'rgba(160,220,255,0)');
    ctx.fillStyle = ln; ctx.fillRect(24, 21, 208, 0.8);

    if (g.final) {
      const tg = ctx.createLinearGradient(0, 52, 0, 86);
      tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.45, '#ffe36a'); tg.addColorStop(1, '#ff7a4a');
      T.draw(ctx, '威利要塞', 128, 72, { size: 27, weight: 900, color: tg, align: 'center', spacing: 4, outline: '#3a0c08', outlineWidth: 3.6, glow: 'rgba(255,110,60,0.45)', glowBlur: 5 });
      T.draw(ctx, 'WILY FORTRESS', 128, 92, { size: 10.6, weight: 900, kind: 'display', color: '#ffd6de', align: 'center', spacing: 2.4, outline: '#2a0710', outlineWidth: 1.8 });
      // 四位首领小头像
      const ids = ['pharaoh', 'ring', 'dust', 'drill'];
      for (let i = 0; i < 4; i++) {
        const px0 = 128 - 46 + i * 24, py0 = 102;
        D.fillRR(ctx, px0, py0, 21, 21, 4.5, 'rgba(8,12,28,0.75)'); D.strokeRR(ctx, px0, py0, 21, 21, 4.5, 'rgba(255,130,150,0.5)', 0.7);
        const cv = getPortrait(g, ids[i]);
        ctx.drawImage(cv, px0 + 0.5, py0 + 0.5, 20, 20);
      }
      D.glow(ctx, 128, 134, 20, '#ffd23e', 0.45);
      T.draw(ctx, '最终决战  ·  威利机器', 128, 134, { size: 10.6, weight: 900, kind: 'display', color: '#ffe36a', align: 'center', spacing: 1.6, outline: '#2a1400', outlineWidth: 1.8 });
      T.draw(ctx, '连续首领战 ×4  +  两阶段最终首领', 128, 150, { size: 8, weight: 700, color: '#cfe0ff', align: 'center', spacing: 1 });
    } else {
      // 关卡名
      const tg = ctx.createLinearGradient(0, 48, 0, 80);
      tg.addColorStop(0, '#ffffff'); tg.addColorStop(0.45, '#ffe9b0'); tg.addColorStop(1, '#ffb347');
      T.draw(ctx, def.place, 128, 64, { size: 24, weight: 900, color: tg, align: 'center', spacing: 3, outline: '#2a1400', outlineWidth: 3.4, glow: 'rgba(255,180,80,0.4)', glowBlur: 4 });
      // 首领名牌
      const pw = 152, ph = 46, py0 = 86;
      D.fillRR(ctx, 128 - pw / 2, py0, pw, ph, 8, 'rgba(6,10,26,0.62)');
      const pb = ctx.createLinearGradient(128 - pw / 2, 0, 128 + pw / 2, 0);
      pb.addColorStop(0, 'rgba(110,200,255,0.15)'); pb.addColorStop(0.5, 'rgba(255,220,130,0.8)'); pb.addColorStop(1, 'rgba(255,120,150,0.15)');
      ctx.strokeStyle = pb; ctx.lineWidth = 1.0; D.rr(ctx, 128 - pw / 2, py0, pw, ph, 8); ctx.stroke();
      const ng = ctx.createLinearGradient(0, py0 + 6, 0, py0 + 24);
      ng.addColorStop(0, '#ffffff'); ng.addColorStop(0.55, '#ffe36a'); ng.addColorStop(1, '#ffb03c');
      T.draw(ctx, def.name, 128, py0 + 15.4, { size: 15.6, weight: 900, kind: 'display', color: ng, align: 'center', spacing: 1.2, outline: '#2a1400', outlineWidth: 2.4 });
      T.draw(ctx, def.cn, 128, py0 + 33.6, { size: 9.6, weight: 800, color: '#a9edff', align: 'center', spacing: 2.4 });
      // 弱点提示胶囊
      const w = RM.WEAPONS[def.weak];
      const wtxt = '弱点武器  ·  ' + w.cn + '  ' + w.name;
      const ww = T.width(ctx, wtxt, { size: 8, weight: 800, spacing: 0.6 }) + 18;
      D.fillRR(ctx, 128 - ww / 2, 148, ww, 15, 7.5, 'rgba(60,44,10,0.7)');
      D.strokeRR(ctx, 128 - ww / 2, 148, ww, 15, 7.5, 'rgba(255,220,120,0.75)', 0.8);
      D.glow(ctx, 128 - ww / 2 + 10, 155.5, 5, '#ffe36a', 0.6); D.fillEll(ctx, 128 - ww / 2 + 10, 155.5, 1.8, 1.8, '#ffe36a');
      T.draw(ctx, wtxt, 128 + 4, 155.8, { size: 8, weight: 800, color: '#ffe9a8', align: 'center', spacing: 0.6, shadow: false });
      // 关卡主题名
      T.draw(ctx, '—  ' + theme.name + '  —', 128, 177, { size: 8.2, weight: 700, color: '#cfe2ff', align: 'center', spacing: 1.6, alpha: 0.85 });
    }

    // READY 呼吸
    const pulse = 0.72 + 0.28 * Math.abs(Math.sin(t * 3.2));
    const rg2 = ctx.createLinearGradient(0, 188, 0, 210);
    rg2.addColorStop(0, '#ffffff'); rg2.addColorStop(0.5, '#ffe36a'); rg2.addColorStop(1, '#ff9a3c');
    ctx.save(); ctx.globalAlpha = pulse;
    T.draw(ctx, 'READY', 128, 199, { size: 21, weight: 900, kind: 'display', italic: true, color: rg2, align: 'center', spacing: 3.2, outline: '#2a1400', outlineWidth: 3, glow: 'rgba(255,190,80,0.5)', glowBlur: 4 });
    ctx.restore();
    T.draw(ctx, 'ENTER 跳过', 128, 229, { size: 7.4, weight: 700, color: '#a8bfe8', align: 'center', spacing: 1.4, alpha: 0.85 });
  };
  // ==================== 角色选择 ====================
  UI.drawChars = function (g) {
    const ctx = g.ctx, t = g.time;
    const order = RM.CHAR_ORDER;
    fullGrad(ctx, [[0, '#050918'], [0.5, '#0c1638'], [1, '#070d22']]);
    ctx.save(); ctx.strokeStyle = 'rgba(80,140,255,0.10)'; ctx.lineWidth = 0.6;
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(128, 150); ctx.lineTo(-100 + i * 60, 240); ctx.stroke(); }
    for (let i = 0; i < 4; i++) { const yy = 158 + i * i * 6 + i * 8; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, 20, 30, 80, '#1f6bff', 0.22); D.glow(ctx, 236, 220, 80, '#ff8a3c', 0.10); ctx.restore();
    // 标题
    T.draw(ctx, 'CHOOSE YOUR HERO', 12, 8.4, { size: 6.4, weight: 800, kind: 'display', color: '#8fc8ff', spacing: 2.2, shadow: false });
    const hg = ctx.createLinearGradient(0, 11, 0, 27);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.5, '#9fe8ff'); hg.addColorStop(1, '#3fa8ff');
    T.draw(ctx, 'CHARACTER SELECT', 12, 19.5, { size: 14.4, weight: 900, kind: 'display', color: hg, spacing: 0.9, outline: '#061640', outlineWidth: 2.4, glow: 'rgba(70,170,255,0.4)', glowBlur: 3 });
    // 右上：当前角色
    const curDef = RM.CHAR_DEFS[g.charId] || RM.CHAR_DEFS.rock;
    D.fillRR(ctx, 184, 8.5, 64, 16, 8, 'rgba(10,22,52,0.8)'); D.strokeRR(ctx, 184, 8.5, 64, 16, 8, RM.rgba(curDef.color, 0.6), 0.7);
    T.draw(ctx, '当前', 191, 16.8, { size: 6.2, weight: 700, color: '#9fbfe8', shadow: false });
    T.draw(ctx, curDef.cn, 242, 16.8, { size: 7.6, weight: 800, color: curDef.color, align: 'right', shadow: false });

    // 角色卡
    const XS = [6, 68, 130, 192], CY = 32, CW = 58, CH = 98;
    for (let i = 0; i < order.length; i++) {
      const def = RM.CHAR_DEFS[order[i]], x = XS[i], y = CY, sel = g.charCursor === i;
      const accent = def.color;
      if (sel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, x + CW / 2, y + CH / 2, 52, accent, 0.32); ctx.restore(); }
      const cy0 = sel ? y - 1.6 : y;
      const cg = ctx.createLinearGradient(0, cy0, 0, cy0 + CH);
      cg.addColorStop(0, sel ? '#22346b' : '#131e42'); cg.addColorStop(1, sel ? '#0e1938' : '#0a122a');
      D.rr(ctx, x, cy0, CW, CH, 5.5); ctx.fillStyle = cg; ctx.fill();
      if (sel) {
        const bg = ctx.createLinearGradient(x, cy0, x + CW, cy0 + CH);
        bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.45, accent); bg.addColorStop(1, '#ffe36a');
        ctx.strokeStyle = bg; ctx.lineWidth = 1.5; D.rr(ctx, x + 0.3, cy0 + 0.3, CW - 0.6, CH - 0.6, 5.3); ctx.stroke();
      } else {
        ctx.strokeStyle = 'rgba(80,120,200,0.5)'; ctx.lineWidth = 0.8; D.rr(ctx, x + 0.3, cy0 + 0.3, CW - 0.6, CH - 0.6, 5.3); ctx.stroke();
        D.fillRR(ctx, x + 2, cy0 + 0.9, CW - 4, 0.8, 0.4, 'rgba(255,255,255,0.16)');
      }
      // 立绘区
      const sx = x + 4, sy = cy0 + 4, sw = CW - 8, sh = 54;
      D.fillRR(ctx, sx, sy, sw, sh, 5, 'rgba(8,14,34,0.92)');
      const rg = ctx.createRadialGradient(x + CW / 2, sy + sh - 4, 2, x + CW / 2, sy + sh / 2, 40);
      rg.addColorStop(0, RM.rgba(accent, 0.42)); rg.addColorStop(0.6, RM.rgba(accent, 0.14)); rg.addColorStop(1, 'rgba(6,10,26,0)');
      ctx.fillStyle = rg; D.rr(ctx, sx, sy, sw, sh, 5); ctx.fill();
      D.strokeRR(ctx, sx, sy, sw, sh, 5, RM.rgba(accent, 0.55), 0.7);
      const isJet = def.id === 'jet';
      const bob = isJet ? Math.sin(t * 2.2 + i) * 1.3 : 0;
      if (!isJet) D.fillEll(ctx, x + CW / 2, sy + sh - 6, 13, 2.2, 'rgba(0,0,0,0.35)');
      else { ctx.save(); ctx.globalCompositeOperation = 'lighter'; D.glow(ctx, x + CW / 2, sy + sh - 9, 15, '#7fe8ff', 0.28); ctx.restore(); }
      const fake = { charId: def.id, char: def, state: 'normal', onGround: !isJet, vx: 0, vy: isJet ? 0.8 : 0, animT: g.tickN + i * 23, dir: 1, muzzle: 0, chargeT: 0, chargeLevel: 0, weapon: 'buster', slashT: 0, slashAlt: 0, jetActive: isJet, djFlash: 0, flashHit: 0, invuln: 0 };
      ctx.save(); ctx.translate(x + CW / 2, sy + sh - 8 + bob); ctx.scale(1.42, 1.42);
      if (RM.CharArt) RM.CharArt.drawBody(ctx, fake, null);
      ctx.restore();
      T.draw(ctx, '0' + (i + 1), x + 5.4, cy0 + 8.6, { size: 6.2, weight: 800, kind: 'mono', color: sel ? '#ffe36a' : 'rgba(160,190,240,0.75)', shadow: false });
      T.draw(ctx, def.name, x + CW / 2, cy0 + 66.6, { size: def.name.length > 9 ? 6.8 : 7.8, weight: 900, kind: 'display', color: sel ? '#ffe36a' : '#e8f4ff', align: 'center', spacing: 0.4, shadow: true, shadowBlur: 1 });
      T.draw(ctx, def.cn, x + CW / 2, cy0 + 76.6, { size: 8.6, weight: 800, color: sel ? '#ffffff' : '#a9c0e8', align: 'center', spacing: 1 });
      const rw = 26;
      D.fillRR(ctx, x + CW / 2 - rw / 2, cy0 + 82.6, rw, 10.4, 5.2, RM.rgba(accent, 0.16));
      D.strokeRR(ctx, x + CW / 2 - rw / 2, cy0 + 82.6, rw, 10.4, 5.2, RM.rgba(accent, 0.6), 0.6);
      T.draw(ctx, def.role, x + CW / 2, cy0 + 88.2, { size: 6.4, weight: 800, color: accent, align: 'center', shadow: false });
    }

    // 详情面板
    const def = RM.CHAR_DEFS[order[g.charCursor]], accent = def.color;
    const iy = 134, ih = 88;
    panel(ctx, 6, iy, 244, ih, 7, 'rgba(16,28,62,0.94)', 'rgba(8,14,34,0.94)', RM.rgba(accent, 0.65));
    const ng = ctx.createLinearGradient(0, iy + 4, 0, iy + 20);
    ng.addColorStop(0, '#ffffff'); ng.addColorStop(0.55, accent); ng.addColorStop(1, RM.shade(accent, -0.25));
    T.draw(ctx, def.name, 14, iy + 12, { size: 13.2, weight: 900, kind: 'display', color: ng, spacing: 1.0, outline: '#081026', outlineWidth: 2.0, shadow: true });
    const nw = T.width(ctx, def.name, { size: 13.2, weight: 900, kind: 'display', spacing: 1.0 });
    T.draw(ctx, def.cn, 16 + nw + 8, iy + 12.4, { size: 11, weight: 800, color: '#ffffff', spacing: 1.5 });
    chip(ctx, 176, iy + 5.4, def.role + ' · ' + def.primaryName, { size: 6.3, bg: RM.rgba(accent, 0.16), border: RM.rgba(accent, 0.65), color: accent, padX: 5 });
    T.draw(ctx, def.tagline, 14, iy + 25, { size: 7.8, weight: 700, color: '#cfe2ff', spacing: 0.6 });
    const dv = ctx.createLinearGradient(14, 0, 242, 0);
    dv.addColorStop(0, RM.rgba(accent, 0.1)); dv.addColorStop(0.5, RM.rgba(accent, 0.55)); dv.addColorStop(1, 'rgba(140,190,255,0.1)');
    ctx.fillStyle = dv; ctx.fillRect(14, iy + 32.4, 228, 0.7);
    T.draw(ctx, '能力', 14, iy + 40.4, { size: 6.6, weight: 900, color: '#7fb2f0', spacing: 0.6, shadow: false });
    for (let i = 0; i < def.skills.length; i++) {
      const yy = iy + 49.6 + i * 10.6;
      D.fillEll(ctx, 18, yy, 1.6, 1.6, accent);
      T.draw(ctx, def.skills[i], 22.5, yy + 0.2, { size: 7.1, weight: 600, color: '#e0ecff', spacing: 0.15 });
    }
    T.draw(ctx, '属性', 158, iy + 40.4, { size: 6.6, weight: 900, color: '#7fb2f0', spacing: 0.6, shadow: false });
    const keys = Object.keys(def.stats);
    for (let i = 0; i < keys.length; i++) {
      const yy = iy + 50.4 + i * 9.8, val = def.stats[keys[i]];
      T.draw(ctx, keys[i], 158, yy, { size: 6.9, weight: 700, color: '#cfe2ff', shadow: false });
      for (let k = 0; k < 5; k++) {
        const bx = 178 + k * 12.2;
        D.fillRR(ctx, bx, yy - 2.4, 10.2, 4.8, 2.4, 'rgba(26,40,76,0.95)');
        if (k < val) {
          const bg = ctx.createLinearGradient(bx, 0, bx + 10.2, 0);
          bg.addColorStop(0, RM.shade(accent, 0.35)); bg.addColorStop(1, accent);
          D.fillRR(ctx, bx, yy - 2.4, 10.2, 4.8, 2.4, bg);
          D.fillRR(ctx, bx + 0.8, yy - 1.8, 8.6, 1.1, 0.55, 'rgba(255,255,255,0.4)');
        }
      }
    }
    // 底部按键提示
    let kx = 18;
    kx += keycap(ctx, kx, 226.5, '←', 11, { size: 7 }) + 1.5;
    kx += keycap(ctx, kx, 226.5, '→', 11, { size: 7 }) + 4;
    T.draw(ctx, '选择角色', kx, 232.2, { size: 7.2, weight: 700, color: '#cfe2ff', shadow: false });
    kx += T.width(ctx, '选择角色', { size: 7.2, weight: 700 }) + 6;
    kx += keycap(ctx, kx, 226.5, 'ENTER', 24, { c0: '#3a6a3a', c1: '#1c3a22', border: 'rgba(160,255,190,0.6)' }) + 4;
    T.draw(ctx, '确认出战', kx, 232.2, { size: 7.2, weight: 700, color: '#cfe2ff', shadow: false });
    kx += T.width(ctx, '确认出战', { size: 7.2, weight: 700 }) + 6;
    kx += keycap(ctx, kx, 226.5, 'ESC', 18, { c0: '#6b3140', c1: '#3a1824', border: 'rgba(255,160,170,0.6)' }) + 4;
    T.draw(ctx, '返回', kx, 232.2, { size: 7.2, weight: 700, color: '#cfe2ff', shadow: false });
  };
})();
