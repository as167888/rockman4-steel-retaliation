/* text.js — 高清文字绘制（矢量平滑字体，支持渐变、描边、辉光、投影） */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};
  const K = RM.K || 4;

  const FONTS = {
    sans: '"Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Segoe UI", system-ui, sans-serif',
    display: '"Segoe UI", "Arial Black", "Microsoft YaHei", "PingFang SC", sans-serif',
    mono: '"Consolas", "Cascadia Mono", "Courier New", monospace',
    serif: '"Georgia", "Times New Roman", "SimSun", "Songti SC", serif'
  };

  function setFont(ctx, opts) {
    const size = opts.size || 10;
    const weight = opts.weight || 800;
    const kind = opts.kind || 'sans';
    ctx.font = (opts.italic ? 'italic ' : '') + weight + ' ' + size + 'px ' + (FONTS[kind] || FONTS.sans);
    ctx.textAlign = opts.align || 'left';
    ctx.textBaseline = opts.baseline || 'middle';
    try { ctx.letterSpacing = (opts.spacing || 0) + 'px'; } catch (e) { /* 旧浏览器忽略 */ }
  }

  function draw(ctx, text, x, y, opts) {
    opts = opts || {};
    text = String(text);
    if (!text) return;
    ctx.save();
    setFont(ctx, opts);
    const alpha = opts.alpha === undefined ? 1 : opts.alpha;
    ctx.globalAlpha *= alpha;
    ctx.lineJoin = 'round';
    const color = opts.color || '#ffffff';

    // 外发光（用同色文字 + 投影实现柔和辉光）
    if (opts.glow) {
      ctx.save();
      ctx.shadowColor = opts.glow;
      ctx.shadowBlur = (opts.glowBlur === undefined ? 4 : opts.glowBlur) * K;
      ctx.fillStyle = opts.glow;
      ctx.fillText(text, x, y);
      ctx.restore();
    }
    // 描边
    if (opts.outline) {
      ctx.save();
      if (opts.shadow !== false) {
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 2 * K; ctx.shadowOffsetY = 0.8 * K;
      }
      ctx.lineWidth = opts.outlineWidth || 2;
      ctx.strokeStyle = opts.outline;
      ctx.strokeText(text, x, y);
      ctx.restore();
    }
    // 主体填充
    ctx.save();
    if (opts.shadow !== false) {
      ctx.shadowColor = opts.shadowColor || 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = (opts.shadowBlur === undefined ? 1.6 : opts.shadowBlur) * K;
      ctx.shadowOffsetY = (opts.shadowY === undefined ? 0.7 : opts.shadowY) * K;
    }
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
    ctx.restore();
    ctx.restore();
  }

  function width(ctx, text, opts) {
    opts = opts || {};
    ctx.save();
    setFont(ctx, opts);
    const w = ctx.measureText(String(text)).width;
    ctx.restore();
    return w;
  }

  // 自动换行绘制（按字符宽度），返回绘制后的下一行 y
  function wrap(ctx, text, x, y, maxWidth, lineHeight, opts) {
    opts = opts || {};
    ctx.save();
    setFont(ctx, opts);
    const lines = [];
    let cur = '';
    for (const ch of String(text)) {
      if (ch === '\n') { lines.push(cur); cur = ''; continue; }
      if (ctx.measureText(cur + ch).width > maxWidth && cur) { lines.push(cur); cur = ch; } else cur += ch;
    }
    if (cur) lines.push(cur);
    ctx.restore();
    const align = opts.align || 'left';
    let yy = y;
    for (let i = 0; i < lines.length; i++) {
      draw(ctx, lines[i], x, yy, Object.assign({}, opts, { align: align, spacing: opts.spacing }));
      yy += lineHeight;
    }
    return yy;
  }

  RM.Text = { draw: draw, width: width, wrap: wrap, FONTS: FONTS };
  // 兼容旧命名（若仍有代码调用 RM.Font.draw）
  RM.Font = { draw: draw, width: width, text: draw };
})();
