/* gfx.js — 高清画布初始化、自适应缩放（世界坐标仍为 256×240，渲染倍率 4x） */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};

  // 渲染倍率：2D 画布实际像素 = 256*K × 240*K；逻辑坐标完全不变
  RM.K = 4;

  const Gfx = RM.Gfx = {
    canvas: null,
    ctx: null,
    scale: 1,
    init: function () {
      this.canvas = document.getElementById('screen');
      this.canvas.width = RM.W * RM.K;
      this.canvas.height = RM.H * RM.K;
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = 'high';
      const self = this;
      window.addEventListener('resize', function () { self.resize(); });
      window.addEventListener('orientationchange', function () { setTimeout(function () { self.resize(); }, 200); });
      this.resize();
    },
    resize: function () {
      if (!this.canvas) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      const bar = document.getElementById('bar');
      const touch = document.getElementById('touch');
      const barH = (bar && getComputedStyle(bar).display !== 'none') ? bar.offsetHeight + 10 : 0;
      const touchH = (touch && getComputedStyle(touch).display !== 'none') ? touch.offsetHeight + 10 : 0;
      const availW = vw - 28;
      const availH = vh - barH - touchH - 28;
      let s = Math.min(availW / RM.W, availH / RM.H);
      s = Math.max(0.55, s);
      this.scale = s;
      this.canvas.style.width = Math.round(RM.W * s) + 'px';
      this.canvas.style.height = Math.round(RM.H * s) + 'px';
    }
  };

  // 兼容旧代码的像素工具（新渲染不再使用，保留供少量逻辑/回退）
  RM.px = function (ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  RM.pxCircle = function (ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  };
  RM.pxRing = function (ctx, cx, cy, r, thick, color) {
    ctx.strokeStyle = color; ctx.lineWidth = thick;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  };
  RM.pxTri = function (ctx, x, y, size, color, dir) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - size / 2); ctx.lineTo(x + dir * size, y); ctx.lineTo(x, y + size / 2);
    ctx.closePath(); ctx.fill();
  };
  RM.blink = function (tick, period) { return (Math.floor(tick / (period || 3)) % 2) === 0; };

  // ============ 平滑矢量绘制小工具 ============
  const D = RM.Draw = {
    // 圆角矩形路径
    rr: function (ctx, x, y, w, h, r) {
      r = Math.min(r === undefined ? 3 : r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    },
    fillRR: function (ctx, x, y, w, h, r, fill) {
      this.rr(ctx, x, y, w, h, r);
      ctx.fillStyle = fill; ctx.fill();
    },
    strokeRR: function (ctx, x, y, w, h, r, color, lw) {
      this.rr(ctx, x, y, w, h, r);
      ctx.strokeStyle = color; ctx.lineWidth = lw || 1; ctx.stroke();
    },
    // 椭圆
    ell: function (ctx, cx, cy, rx, ry, rot) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, Math.PI * 2);
    },
    fillEll: function (ctx, cx, cy, rx, ry, fill, rot) {
      this.ell(ctx, cx, cy, rx, ry, rot);
      ctx.fillStyle = fill; ctx.fill();
    },
    strokeEll: function (ctx, cx, cy, rx, ry, color, lw, rot) {
      this.ell(ctx, cx, cy, rx, ry, rot);
      ctx.strokeStyle = color; ctx.lineWidth = lw || 1; ctx.stroke();
    },
    // 线性渐变对象
    lin: function (ctx, x0, y0, x1, y1, stops) {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
      return g;
    },
    rad: function (ctx, cx, cy, r0, r1, stops) {
      const g = ctx.createRadialGradient(cx, cy, r0, cx, cy, r1);
      for (let i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
      return g;
    },
    // 柔光（径向渐变光斑）
    glow: function (ctx, x, y, r, color, alpha) {
      const a = alpha === undefined ? 0.5 : alpha;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, RM.rgba(color, a));
      g.addColorStop(0.45, RM.rgba(color, a * 0.42));
      g.addColorStop(1, RM.rgba(color, 0));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    },
    // 发光描边文字（见 text.js），这里只做发光圆点
    spark: function (ctx, x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.28, y - r * 0.28); ctx.lineTo(x + r, y);
      ctx.lineTo(x + r * 0.28, y + r * 0.28); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.28, y + r * 0.28);
      ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.28, y - r * 0.28);
      ctx.closePath(); ctx.fill();
    },
    // 描边 + 填充组合
    shape: function (ctx, pathFn, fill, stroke, lw) {
      ctx.beginPath(); pathFn(ctx);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
    }
  };
})();
