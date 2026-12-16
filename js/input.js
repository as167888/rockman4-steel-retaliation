/* input.js — 键盘 / 手柄 / 触屏统一输入 */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    KeyV: 'jump', KeyK: 'jump', KeyX: 'jump',
    KeyC: 'shoot', KeyJ: 'shoot', KeyZ: 'shoot',
    KeyQ: 'prev', KeyE: 'next',
    KeyT: 'char', KeyM: 'mute',
    Enter: 'start', NumpadEnter: 'start',
    Space: 'dash',
    Escape: 'pause', KeyP: 'pause',
    KeyR: 'reset',
    Digit1: 'slot1', Digit2: 'slot2', Digit3: 'slot3', Digit4: 'slot4',
    Digit5: 'slot5', Digit6: 'slot6', Digit7: 'slot7', Digit8: 'slot8'
  };

  const kb = {};        // 键盘按住
  const vt = {};        // 虚拟按键按住
  const padNow = {};    // 手柄当前按住
  const padPrev = {};
  let held = {};        // 上一 tick 合并后的按住状态
  let pending = new Set();
  let just = new Set();

  window.addEventListener('keydown', function (e) {
    const a = KEYMAP[e.code];
    if (!a) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    e.preventDefault();
    if (!kb[a]) {
      kb[a] = true;
      pending.add(a);
    }
    RM.emit('gesture');
  });
  window.addEventListener('keyup', function (e) {
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    kb[a] = false;
  });
  window.addEventListener('blur', function () {
    for (const k in kb) kb[k] = false;
    for (const k in vt) vt[k] = false;
  });

  function pollPad() {
    for (const k in padNow) padNow[k] = false;
    let pads = [];
    try {
      pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
    } catch (err) { pads = []; }
    if (!pads.length) return;
    const p = pads[0];
    const b = (i) => !!(p.buttons[i] && p.buttons[i].pressed);
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    if (b(14) || ax < -0.45) padNow.left = true;
    if (b(15) || ax > 0.45) padNow.right = true;
    if (b(12) || ay < -0.45) padNow.up = true;
    if (b(13) || ay > 0.45) padNow.down = true;
    if (b(0)) padNow.jump = true;          // A
    if (b(2)) padNow.shoot = true;         // X
    if (b(4)) padNow.prev = true;          // LB
    if (b(5)) padNow.next = true;          // RB
    if (b(9)) padNow.start = true;         // Start
    if (b(8)) padNow.pause = true;         // View/Select：返回
    if (b(1)) padNow.dash = true;          // B：冲刺
  }

  const Input = RM.Input = {
    beginTick: function () {
      pollPad();
      const all = {};
      for (const k in kb) if (kb[k]) all[k] = true;
      for (const k in vt) if (vt[k]) all[k] = true;
      for (const k in padNow) {
        if (padNow[k]) {
          all[k] = true;
          if (!padPrev[k]) pending.add(k);
        }
        padPrev[k] = padNow[k];
      }
      held = all;
      just = pending;
      pending = new Set();
    },
    down: function (a) { return !!held[a]; },
    pressed: function (a) { return just.has(a); },
    anyPressed: function () { return just.size > 0; },
    // 菜单：确认键（Enter/Space/Z/手柄 A）
    confirm: function () { return just.has('start') || just.has('confirm') || just.has('shoot') || just.has('jump'); },
    back: function () { return just.has('pause'); },
    // 触屏接口
    press: function (a) { if (!vt[a]) { vt[a] = true; pending.add(a); RM.emit('gesture'); } },
    release: function (a) { vt[a] = false; },
    _kb: kb, _vt: vt
  };

  // 触屏按钮绑定
  function bindTouch() {
    const btns = document.querySelectorAll('[data-act]');
    btns.forEach(function (btn) {
      const a = btn.getAttribute('data-act');
      const on = function (e) { e.preventDefault(); btn.classList.add('on'); Input.press(a); };
      const off = function (e) { e.preventDefault(); btn.classList.remove('on'); Input.release(a); };
      btn.addEventListener('pointerdown', on);
      btn.addEventListener('pointerup', off);
      btn.addEventListener('pointercancel', off);
      btn.addEventListener('pointerleave', off);
      btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindTouch);
  else bindTouch();
})();
