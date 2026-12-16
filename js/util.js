/* util.js — 基础常量与工具函数 */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};

  RM.W = 256;          // 逻辑分辨率（NES 风格）
  RM.H = 240;
  RM.TILE = 16;
  RM.ROWS = 15;

  RM.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  RM.lerp = (a, b, t) => a + (b - a) * t;
  RM.sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
  RM.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  // AABB 矩形碰撞 {x,y,w,h}
  RM.aabb = function (a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  };
  RM.pointIn = function (px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  };

  // 可复现随机数（背景装饰用）
  RM.rng = function (seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // 颜色工具
  RM.hex2rgb = function (hex) {
    let h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  RM.rgb2hex = function (r, g, b) {
    const c = (v) => RM.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
    return '#' + c(r) + c(g) + c(b);
  };
  // f>0 变亮，f<0 变暗
  RM.shade = function (hex, f) {
    const [r, g, b] = RM.hex2rgb(hex);
    if (f >= 0) return RM.rgb2hex(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f);
    return RM.rgb2hex(r * (1 + f), g * (1 + f), b * (1 + f));
  };
  RM.mix = function (h1, h2, t) {
    const a = RM.hex2rgb(h1), b = RM.hex2rgb(h2);
    return RM.rgb2hex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  };
  RM.rgba = function (hex, a) {
    const [r, g, b] = RM.hex2rgb(hex);
    return `rgba(${r},${g},${b},${a})`;
  };

  // 值 -> 最近邻缩放（像素字体等）
  RM.ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  // 计时器工具：简单倒计时
  RM.tickDown = (obj, key) => { if (obj[key] > 0) obj[key]--; };

  // 事件总线（极简）
  const listeners = {};
  RM.on = (name, fn) => { (listeners[name] = listeners[name] || []).push(fn); };
  RM.emit = (name, data) => { (listeners[name] || []).forEach((fn) => fn(data)); };
})();
