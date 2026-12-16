/* entities.js — 武器数据、弹幕(Shot)、敌人、掉落物(Pickup)、粒子特效 */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};
  const W = 256, H = 240;

  // ============================================================
  // 武器 / 弱点数据
  // ============================================================
  RM.WEAPONS = {
    buster:  { id: 'buster',  name: 'BUSTER',  cn: '洛克炮',     cost: 0 },
    rain:    { id: 'rain',    name: 'RAIN',    cn: '雨水冲洗',   cost: 7, from: 'toad' },
    flash:   { id: 'flash',   name: 'FLASH',   cn: '闪光停止',   cost: 5, from: 'bright' },
    pharaoh: { id: 'pharaoh', name: 'PHARAOH', cn: '法老之眼',   cost: 2, from: 'pharaoh' },
    ring:    { id: 'ring',    name: 'RING',    cn: '圆环回旋',   cost: 2, from: 'ring' },
    dust:    { id: 'dust',    name: 'DUST',    cn: '尘埃破碎',   cost: 2, from: 'dust' },
    dive:    { id: 'dive',    name: 'DIVE',    cn: '潜水导弹',   cost: 2, from: 'dive' },
    skull:   { id: 'skull',   name: 'SKULL',   cn: '骷髅护盾',   cost: 2, from: 'skull' },
    drill:   { id: 'drill',   name: 'DRILL',   cn: '钻头炸弹',   cost: 2, from: 'drill' }
  };
  RM.WEAPON_ORDER = ['buster', 'rain', 'flash', 'pharaoh', 'ring', 'dust', 'dive', 'skull', 'drill'];
  RM.BOSS_WEAPON = { toad: 'rain', bright: 'flash', pharaoh: 'pharaoh', ring: 'ring', dust: 'dust', dive: 'dive', skull: 'skull', drill: 'drill' };
  // 弱点链：雨水→闪光→法老→圆环→青蛙→雨水；尘埃→骷髅→潜水→钻头→尘埃
  RM.WEAK = { toad: 'ring', bright: 'rain', pharaoh: 'flash', ring: 'pharaoh', dust: 'drill', skull: 'dust', dive: 'skull', drill: 'dive', wily: '' };
  RM.WEAK_DMG = 6;
  RM.WEAPON_DMG = 2;

  // ============================================================
  // Shot 弹幕
  // ============================================================
  class Shot {
    constructor(o) {
      Object.assign(this, {
        x: 0, y: 0, w: 6, h: 6, vx: 0, vy: 0, owner: 'player', kind: 'buster', dmg: 1, weapon: 'buster',
        life: 0, timer: 0, dead: false, gravity: 0, ghost: false, dir: 1, hitList: null,
        color: '#ffe36a', phase: 'out', outTime: 24, homeX: 0, homeY: 0, speed: 2.5,
        split: true, explo: false, by: null
      }, o);
      if (!this.hitList) this.hitList = [];
    }

    blocksBy(target) { return target.blocksShot && target.blocksShot(this); }

    update(game) {
      this.timer++;
      const k = this.kind;
      if (k === 'ring' || k === 'ering') {
        if (this.phase === 'out' && this.timer >= this.outTime) { this.phase = 'back'; this.hitList = []; }
        if (this.phase === 'back') {
          let px, py;
          if (k === 'ring') { px = game.player.x + game.player.w / 2; py = game.player.y + game.player.h / 2; }
          else {
            const b = game.boss;
            px = b && !b.dead ? b.x + b.w / 2 : this.homeX; py = b && !b.dead ? b.y + b.h / 2 : this.homeY;
          }
          const dx = px - (this.x + this.w / 2), dy = py - (this.y + this.h / 2);
          const d = Math.hypot(dx, dy) || 1;
          const sp = k === 'ring' ? 3.0 : 2.2;
          this.vx = dx / d * sp; this.vy = dy / d * sp;
          if (d < 12 && this.timer > this.outTime + 3) { this.dead = true; return; }
        }
      } else if (k === 'dive' || k === 'emissile') {
        let tx = null, ty = null;
        if (k === 'dive') {
          const t = game.findNearestTarget(this.x + this.w / 2, this.y + this.h / 2, this);
          if (t) { tx = t.cx; ty = t.cy; }
        } else {
          const p = game.player;
          tx = p.x + p.w / 2; ty = p.y + p.h / 2;
        }
        if (tx !== null) {
          const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
          const curA = Math.atan2(this.vy, this.vx);
          const tA = Math.atan2(ty - cy, tx - cx);
          let diff = tA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const turn = k === 'dive' ? 0.13 : 0.05;
          const na = curA + RM.clamp(diff, -turn, turn);
          this.vx = Math.cos(na) * this.speed; this.vy = Math.sin(na) * this.speed;
        }
      }

      if (k === 'edrop') {
        // 雨滴：穿过一切，只在地面消失
        this.y += this.vy; this.x += this.vx;
        if (game.solidAtPx(this.x + this.w / 2, this.y + this.h)) { this.dead = true; }
        if (this.timer >= this.life || this.y > 250) this.dead = true;
        return;
      }

      this.x += this.vx; this.y += this.vy;
      if (this.gravity) this.vy = Math.min(this.vy + this.gravity, 6);

      if (!this.ghost && game.solidInRect(this.x + 1, this.y + 1, Math.max(1, this.w - 2), Math.max(1, this.h - 2))) {
        this.onWorld(game);
        return;
      }
      // 离开视野
      if (this.x + this.w < game.cam.x - 48 || this.x > game.cam.x + W + 48 || this.y > 252 || this.y + this.h < -32) {
        if (k === 'ebomb' && this.y > 252) this.onWorld(game);
        else this.dead = true;
        return;
      }
      if (this.life > 0 && this.timer >= this.life) this.onExpire(game);
    }

    splitDust(game) {
      if (!this.split) return;
      this.split = false;
      const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      const dirs = [[1.7, -1.6], [-1.7, -1.6], [1.7, 1.2], [-1.7, 1.2]];
      for (let i = 0; i < dirs.length; i++) {
        game.addShot(new Shot({
          x: cx - 3, y: cy - 3, w: 6, h: 6, vx: dirs[i][0], vy: dirs[i][1], gravity: 0.16, life: 46,
          owner: 'player', kind: 'dustbit', dmg: 1, weapon: 'dust', color: '#e8b45e', split: false
        }));
      }
      game.sfx('ehit');
    }

    splitEnemyDust(game) {
      if (!this.split) return;
      this.split = false;
      const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      const dirs = [[1.6, -1.5], [-1.6, -1.5], [1.6, 1.1], [-1.6, 1.1]];
      for (let i = 0; i < dirs.length; i++) {
        game.addShot(new Shot({
          x: cx - 3, y: cy - 3, w: 6, h: 6, vx: dirs[i][0], vy: dirs[i][1], gravity: 0.16, life: 46,
          owner: 'enemy', kind: 'edustbit', dmg: 2, weapon: 'dust', color: '#ffb0c8', split: false
        }));
      }
    }

    explode(game) {
      const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      game.aoeDamage(cx, cy, 28, 4, 'drill', null);
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * Math.PI * 2;
        RM.Particles.spawn(game, { x: cx, y: cy, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2, life: 18, max: 18, color: i % 2 ? '#ffcf6b' : '#ff8a3c', size: 3, shape: 'circle', drag: 0.9 });
      }
      RM.Particles.spawn(game, { x: cx, y: cy, vx: 0, vy: 0, life: 14, max: 14, color: '#ffe9a8', size: 30, shape: 'ring' });
      game.sfx('explode');
      game.shake(3, 9);
    }

    onWorld(game) {
      const k = this.kind, cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      if (this.dead) return;
      if (k === 'edust') { this.dead = true; this.splitEnemyDust(game); return; }
      if (k === 'edrill') { this.dead = true; game.enemyExplode(cx, cy, 24, 3); return; }
      if (k === 'drill') { this.dead = true; this.explode(game); return; }
      if (k === 'dust') { this.dead = true; this.splitDust(game); return; }
      if (k === 'dive') {
        this.dead = true;
        game.aoeDamage(cx, cy, 24, 2, 'dive', null);
        for (let i = 0; i < 5; i++) RM.Particles.spawn(game, { x: cx, y: cy, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 12, max: 12, color: '#ffcf6b', size: 2, shape: 'circle' });
        game.sfx('explode');
        return;
      }
      if (k === 'ebomb' || k === 'esun') {
        this.dead = true;
        game.enemyExplode(cx, cy, 18, k === 'esun' ? 3 : 2);
        return;
      }
      if (this.owner === 'player') {
        for (let i = 0; i < 3; i++) RM.Particles.spawn(game, { x: cx, y: cy, vx: -this.dir * (0.4 + Math.random()), vy: (Math.random() - 0.5) * 1.6, life: 8, max: 8, color: this.color, size: 1 + (i % 2), shape: 'rect' });
      } else {
        RM.Particles.spawn(game, { x: cx, y: cy, vx: 0, vy: 0, life: 6, max: 6, color: '#ffffff', size: 5, shape: 'ring' });
      }
      this.dead = true;
    }

    onExpire(game) {
      if (this.dead) return;
      const k = this.kind;
      if (k === 'edust') { this.dead = true; this.splitEnemyDust(game); return; }
      if (k === 'edrill') { this.dead = true; game.enemyExplode(this.x + this.w / 2, this.y + this.h / 2, 24, 3); return; }
      if (k === 'drill') { this.dead = true; this.explode(game); return; }
      if (k === 'dust') { this.dead = true; this.splitDust(game); return; }
      if (k === 'dive') { this.dead = true; this.onWorld(game); return; }
      if (k === 'ebomb' || k === 'esun') { this.dead = true; const cx = this.x + this.w / 2, cy = this.y + this.h / 2; game.enemyExplode(cx, cy, 18, 2); return; }
      this.dead = true;
    }

    // 命中目标时由 game 调用；返回 'hit' | 'pierce' | 'pass'
    onTarget(game, target) {
      const k = this.kind, cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      if (this.hitList.indexOf(target) >= 0) return 'pass';
      if (this.blocksBy(target)) {
        game.hitFx(cx, cy, '#cfe8ff', false, true);
        game.sfx('ping');
        if (k !== 'ring' && k !== 'pharaoh' && k !== 'charge2' && k !== 'saberwave') this.dead = true;
        return 'pass';
      }
      if (k === 'ring' || k === 'charge2' || k === 'pharaoh' || k === 'saberwave') {
        this.hitList.push(target);
        target.hurt(this.dmg, this.weapon, game);
        game.hitFx(cx, cy, this.color, k === 'pharaoh' || k === 'charge2' || k === 'saberwave');
        return 'pierce';
      }
      if (k === 'dust') {
        this.dead = true;
        target.hurt(this.dmg, this.weapon, game);
        game.hitFx(cx, cy, this.color, false);
        this.hitList.push(target);
        this.splitDust(game);
        return 'hit';
      }
      if (k === 'drill') {
        if (this.dead) return 'pass';
        this.dead = true;
        this.explode(game);
        return 'hit';
      }
      if (k === 'dive') {
        if (this.dead) return 'pass';
        this.dead = true;
        target.hurt(this.dmg, this.weapon, game);
        game.aoeDamage(cx, cy, 24, 2, this.weapon, target);
        game.hitFx(cx, cy, '#ffb347', true);
        return 'hit';
      }
      // 普通子弹：buster / charge1 / dustbit
      target.hurt(this.dmg, this.weapon, game);
      game.hitFx(cx, cy, this.color, k === 'charge1');
      this.dead = true;
      return 'hit';
    }

    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y), k = this.kind, t = this.timer;
      if (x < -40 || x > W + 40) return;
      const cx = x + this.w / 2, cy = y + this.h / 2;
      switch (k) {
        case 'buster':
          RM.pxCircle(ctx, cx, cy, 3, '#ffb347'); RM.pxCircle(ctx, cx, cy, 2, '#fff7c2');
          break;
        case 'charge1':
          RM.pxCircle(ctx, cx, cy, 5, '#ffb347'); RM.pxCircle(ctx, cx, cy, 4, '#ffe36a'); RM.pxCircle(ctx, cx, cy, 2, '#ffffff');
          break;
        case 'charge2': {
          const p = (t % 4 < 2) ? 8 : 7;
          RM.pxCircle(ctx, cx, cy, p, '#ff9a3c'); RM.pxCircle(ctx, cx, cy, p - 2, '#ffe36a'); RM.pxCircle(ctx, cx, cy, p - 4, '#ffffff');
          RM.px(ctx, cx - p - 3, cy - 1, 3, 2, 'rgba(255,220,120,0.5)'); RM.px(ctx, cx - p - 7, cy, 2, 1, 'rgba(255,220,120,0.3)');
          break;
        }
        case 'pharaoh': {
          RM.pxCircle(ctx, cx, cy, 7, '#ff8a3c'); RM.pxCircle(ctx, cx, cy, 6, '#ffcf4a'); RM.pxCircle(ctx, cx, cy, 3, '#fff7d0');
          for (let i = 0; i < 4; i++) { const a = t * 0.3 + i * Math.PI / 2; RM.px(ctx, cx + Math.cos(a) * 9 - 1, cy + Math.sin(a) * 9 - 1, 2, 2, '#ffe36a'); }
          break;
        }
        case 'ring':
          RM.pxRing(ctx, cx, cy, 6, 2, '#59d8ff'); RM.pxRing(ctx, cx, cy, 4, 1, '#c9f4ff');
          break;
        case 'dust':
        case 'edust': {
          const a = t * 0.55;
          RM.pxCircle(ctx, cx, cy, 6, '#8a5a24'); RM.pxCircle(ctx, cx, cy, 5, k === 'edust' ? '#e88a9a' : '#e8b45e');
          for (let i = 0; i < 4; i++) { const aa = a + i * Math.PI / 2; RM.px(ctx, cx + Math.cos(aa) * 5 - 1, cy + Math.sin(aa) * 5 - 1, 2, 2, '#6b4318'); }
          RM.px(ctx, cx - 1, cy - 1, 2, 2, '#fff1c9');
          break;
        }
        case 'edustbit':
          RM.px(ctx, x + 1, y + 1, 4, 4, '#ffb0c8'); RM.px(ctx, x + 2, y + 2, 2, 2, '#fff1f5');
          break;
        case 'edrill': {
          const a = Math.atan2(this.vy, this.vx);
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          RM.px(ctx, -8, -3, 6, 6, '#8a8fa8'); RM.px(ctx, -8, -1, 6, 2, '#c9cfe6');
          for (let i = 0; i < 5; i++) RM.px(ctx, 0 + i * 2, -3 + i, 2, 6 - i * 2, i % 2 ? '#ffd23e' : '#e8a02c');
          ctx.restore();
          break;
        }
        case 'dustbit':
          RM.px(ctx, x + 1, y + 1, 4, 4, '#e8b45e'); RM.px(ctx, x + 2, y + 2, 2, 2, '#fff1c9');
          break;
        case 'dive': {
          const a = Math.atan2(this.vy, this.vx);
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          RM.px(ctx, -6, -2, 8, 4, '#e8ecf5'); RM.px(ctx, -6, 0, 8, 2, '#7f8ba8');
          RM.px(ctx, 2, -2, 3, 1, '#ff5c5c'); RM.px(ctx, 2, 1, 3, 1, '#ff5c5c');
          RM.px(ctx, -9 - (t % 3), -1, 3, 2, (t % 2) ? '#ffd23e' : '#ff7a3c');
          ctx.restore();
          break;
        }
        case 'drill': {
          const a = Math.atan2(this.vy, this.vx);
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          RM.px(ctx, -8, -3, 6, 6, '#8a8fa8'); RM.px(ctx, -8, -1, 6, 2, '#c9cfe6');
          for (let i = 0; i < 5; i++) { RM.px(ctx, 0 + i * 2, -3 + i, 2, 6 - i * 2, i % 2 ? '#ffd23e' : '#e8a02c'); }
          ctx.restore();
          break;
        }
        case 'ebullet':
          RM.pxCircle(ctx, cx, cy, 3, '#c94b8a'); RM.pxCircle(ctx, cx, cy, 2, '#ff9bd0'); RM.px(ctx, cx - 1, cy - 1, 1, 1, '#ffffff');
          break;
        case 'ebig':
          RM.pxCircle(ctx, cx, cy, 4, '#8a3cd8'); RM.pxCircle(ctx, cx, cy, 3, '#c88cff'); RM.pxCircle(ctx, cx, cy, 1, '#ffffff');
          break;
        case 'ering':
          RM.pxRing(ctx, cx, cy, 6, 2, '#ff6bd0'); RM.pxRing(ctx, cx, cy, 4, 1, '#ffc2ee');
          break;
        case 'emissile': {
          const a = Math.atan2(this.vy, this.vx);
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          RM.px(ctx, -5, -2, 8, 4, '#f5f0e8'); RM.px(ctx, -5, 0, 8, 2, '#c94b3c');
          RM.px(ctx, -9 - (t % 3), -1, 4, 2, (t % 2) ? '#ffd23e' : '#ff5c3c');
          ctx.restore();
          break;
        }
        case 'ebomb':
          RM.pxCircle(ctx, cx, cy, 4, '#23232e'); RM.pxCircle(ctx, cx, cy, 3, '#4a4a60');
          RM.px(ctx, cx - 1, cy - 6, 2, 2, '#ffd23e'); RM.px(ctx, cx, cy - 7, 1, 1, (t % 4 < 2) ? '#ff6a3c' : '#ffe36a');
          break;
        case 'edrop':
          RM.px(ctx, x + 1, y, 2, 5, '#bff0ff'); RM.px(ctx, x + 1, y + 2, 2, 7, '#8fe3ff'); RM.px(ctx, x + 2, y + 1, 1, 3, '#ffffff');
          break;
        case 'esun':
          RM.pxCircle(ctx, cx, cy, 5, '#ff8a3c'); RM.pxCircle(ctx, cx, cy, 4, '#ffcf4a'); RM.pxCircle(ctx, cx, cy, 2, '#fff7d0');
          break;
        case 'ebone':
          RM.px(ctx, x, y + 1, 8, 3, '#f0e8ff'); RM.px(ctx, x + 1, y, 2, 5, '#f0e8ff'); RM.px(ctx, x + 5, y, 2, 5, '#f0e8ff');
          RM.px(ctx, x + 2, y + 2, 4, 1, '#b9a5dc');
          break;
        default:
          RM.pxCircle(ctx, cx, cy, 3, this.color || '#ffffff');
      }
    }
  }
  RM.Shot = Shot;

  // 弹幕工厂
  const Shots = RM.Shots = {
    buster: (p, dir, game) => new Shot({
      x: p.x + (dir > 0 ? p.w + 2 : -8), y: p.y + 8, w: 6, h: 6, vx: dir * 4.4, life: 80, dir: dir,
      dmg: 1, weapon: 'buster', color: '#ffe36a'
    }),
    charge1: (p, dir) => new Shot({
      x: p.x + (dir > 0 ? p.w + 2 : -12), y: p.y + 6, w: 10, h: 10, vx: dir * 4.4, life: 75, dir: dir,
      dmg: 2, weapon: 'buster', kind: 'charge1', color: '#ffd23e'
    }),
    charge2: (p, dir) => new Shot({
      x: p.x + (dir > 0 ? p.w + 4 : -18), y: p.y + 5, w: 16, h: 12, vx: dir * 4.6, life: 75, dir: dir,
      dmg: 4, weapon: 'buster', kind: 'charge2', color: '#ffb347'
    }),
    pharaoh: (p, dir) => new Shot({
      x: p.x + (dir > 0 ? p.w + 2 : -16), y: p.y + 4, w: 14, h: 14, vx: dir * 3.6, life: 85, dir: dir,
      dmg: 4, weapon: 'pharaoh', kind: 'pharaoh', color: '#ffcf4a'
    }),
    ring: (p, dir) => new Shot({
      x: p.x + (dir > 0 ? p.w + 2 : -14), y: p.y + 5, w: 12, h: 12, vx: dir * 2.8, outTime: 24, life: 160, dir: dir,
      dmg: 3, weapon: 'ring', kind: 'ring', color: '#59d8ff'
    }),
    dust: (p, dir) => new Shot({
      x: p.x + (dir > 0 ? p.w + 2 : -14), y: p.y + 5, w: 12, h: 12, vx: dir * 2.6, vy: -0.35, gravity: 0.06, life: 62, dir: dir,
      dmg: 3, weapon: 'dust', kind: 'dust', color: '#e8b45e'
    }),
    dive: (p, dir) => new Shot({
      x: p.x + p.w / 2 - 4 + dir * 8, y: p.y + 7, w: 8, h: 8, vx: dir * 2.0, vy: 0, speed: 2.6, life: 150, dir: dir,
      dmg: 3, weapon: 'dive', kind: 'dive', color: '#e8ecf5'
    }),
    drill: (p, dir) => new Shot({
      x: p.x + (dir > 0 ? p.w + 2 : -14), y: p.y + 7, w: 12, h: 8, vx: dir * 3.4, life: 70, dir: dir,
      dmg: 4, weapon: 'drill', kind: 'drill', color: '#ffd23e'
    }),
    saberwave: (p, dir) => new Shot({
      x: p.x + (dir > 0 ? p.w - 2 : -22), y: p.y + 1, w: 22, h: 20, vx: dir * 4.2, vy: 0, life: 75, dir: dir,
      dmg: 4, weapon: 'buster', kind: 'saberwave', color: '#8dff6a', pierce: true
    }),
    // ---- 敌方弹幕 ----
    ebullet: (x, y, vx, vy, dmg, opt) => new Shot(Object.assign({
      x: x - 3, y: y - 3, w: 6, h: 6, vx: vx, vy: vy, owner: 'enemy', kind: 'ebullet', dmg: dmg || 2, life: 170, color: '#ff9bd0'
    }, opt || {})),
    ebig: (x, y, vx, vy, dmg) => new Shot({ x: x - 4, y: y - 4, w: 8, h: 8, vx: vx, vy: vy, owner: 'enemy', kind: 'ebig', dmg: dmg || 3, life: 180, color: '#c88cff' }),
    ering: (x, y, vx, vy, boss, outTime) => new Shot({
      x: x - 6, y: y - 6, w: 12, h: 12, vx: vx, vy: vy, owner: 'enemy', kind: 'ering', dmg: 2, life: 170,
      outTime: outTime || 28, homeX: boss ? boss.x + boss.w / 2 : x, homeY: boss ? boss.y + boss.h / 2 : y, color: '#ff6bd0'
    }),
    emissile: (x, y, dir) => new Shot({
      x: x - 4, y: y - 4, w: 8, h: 8, vx: dir * 1.4, vy: 0, speed: 1.8, owner: 'enemy', kind: 'emissile', dmg: 2, life: 150, dir: dir, color: '#f5f0e8'
    }),
    ebomb: (x, y, vx, vy) => new Shot({
      x: x - 3, y: y - 3, w: 7, h: 7, vx: vx || 0, vy: vy === undefined ? 0.4 : vy, gravity: 0.16, owner: 'enemy', kind: 'ebomb', dmg: 2, life: 200, color: '#4a4a60'
    }),
    edrop: (x, y) => new Shot({ x: x, y: y, w: 4, h: 9, vx: 0, vy: 2.7, owner: 'enemy', kind: 'edrop', dmg: 2, life: 230, ghost: true, color: '#8fe3ff' }),
    esun: (x, y, vx, vy) => new Shot({ x: x - 5, y: y - 5, w: 10, h: 10, vx: vx, vy: vy, owner: 'enemy', kind: 'esun', dmg: 2, life: 170, color: '#ffcf4a' }),
    ebone: (x, y, vx, vy) => new Shot({ x: x - 4, y: y - 3, w: 8, h: 6, vx: vx, vy: vy, owner: 'enemy', kind: 'ebone', dmg: 2, life: 160, color: '#f0e8ff' })
  };

  // ============================================================
  // 敌人
  // ============================================================
  const ENEMY_DEF = {
    walker:  { w: 14, h: 14, hp: 2, contact: 2, color: '#c86ad8' },
    hopper:  { w: 14, h: 16, hp: 2, contact: 2, color: '#58d68d' },
    flyer:   { w: 14, h: 10, hp: 1, contact: 2, color: '#ff7b7b' },
    turret:  { w: 14, h: 16, hp: 3, contact: 2, color: '#8fa8ff' },
    met:     { w: 14, h: 14, hp: 2, contact: 2, color: '#ffd23e' },
    bomber:  { w: 16, h: 10, hp: 1, contact: 2, color: '#b8c0da' },
    charger: { w: 16, h: 16, hp: 3, contact: 3, color: '#e06c4a' }
  };
  RM.ENEMY_DEF = ENEMY_DEF;

  class Enemy {
    constructor(game, type, x, y, opts) {
      opts = opts || {};
      const d = ENEMY_DEF[type];
      this.game = game; this.type = type; this.opts = opts;
      this.w = d.w; this.h = d.h; this.hp = this.maxHp = d.hp; this.contact = d.contact;
      this.color = opts.color || d.color;
      this.x = x; this.y = y; this.vx = 0; this.vy = 0;
      this.dir = opts.dir || -1;
      this.dead = false; this.active = false; this.grounded = false;
      this.timer = Math.floor(Math.random() * 40); this.flash = 0; this.invuln = 0; this.hitX = false;
      this.baseX = x; this.baseY = y; this.pdx = 0; this.pdy = 0; this.onScreen = false;
      this.persistent = false;
    }
    blocksShot() { return false; }
    hurt(dmg, weapon, game) {
      if (this.dead || this.invuln > 0) return;
      this.hp -= dmg; this.flash = 6; this.invuln = 4;
      if (this.hp <= 0) this.die(game);
    }
    die(game) {
      if (this.dead) return;
      this.dead = true;
      const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 + Math.random();
        RM.Particles.spawn(game, { x: cx, y: cy, vx: Math.cos(a) * (1 + Math.random() * 1.8), vy: Math.sin(a) * (1 + Math.random() * 1.8), life: 16 + (i % 4), max: 20, color: i % 2 ? this.color : '#ffcf6b', size: 2 + (i % 2), shape: 'circle', drag: 0.92 });
      }
      RM.Particles.spawn(game, { x: cx, y: cy, vx: 0, vy: 0, life: 12, max: 12, color: '#fff3c4', size: 20, shape: 'ring' });
      game.sfx('explode');
      if (this.opts.drop) game.spawnPickup(this.opts.drop, cx, cy);
    }
    update(game) {
      if (this.flash > 0) this.flash--;
      if (this.invuln > 0) this.invuln--;
      if (!this.active) {
        if (this.x < game.cam.x + W + 28 && this.x + this.w > game.cam.x - 70) this.active = true;
        else return;
      }
      if (game.enemyFreeze > 0) return;
      const p = game.player;
      this.pdx = (p.x + p.w / 2) - (this.x + this.w / 2);
      this.pdy = (p.y + p.h / 2) - (this.y + this.h / 2);
      this.onScreen = (this.x < game.cam.x + W && this.x + this.w > game.cam.x);
      this.timer++;
      this.tick(game);
      if (this.y > 262) this.dead = true;
    }
    tick(game) {}
    groundMove(game, vx, gravity) {
      this.vx = vx;
      this.vy = Math.min(this.vy + (gravity || 0.25), 5);
      const r = game.moveBody(this, this.vx, this.vy);
      this.grounded = r.onGround; this.hitX = r.hitX;
      return r;
    }
    draw(ctx, cam) {}
    col(c) { return this.flash > 0 ? '#ffffff' : c; }
  }

  // ---------- 步行机兵 ----------
  class Walker extends Enemy {
    tick(game) {
      if (this.grounded) {
        this.vx = this.dir * 0.55;
        const fx = this.dir > 0 ? this.x + this.w + 1 : this.x - 2;
        const groundAhead = game.solidAtPx(fx, this.y + this.h + 5);
        const wallAhead = game.solidAtPx(fx, this.y + this.h * 0.55);
        if (!groundAhead || wallAhead) this.dir *= -1;
      }
      this.vx = this.dir * 0.55;
      this.vy = Math.min(this.vy + 0.25, 5);
      const r = game.moveBody(this, this.vx, this.vy);
      this.grounded = r.onGround;
      if (r.hitX) this.dir *= -1;
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y), d = this.dir;
      if (x < -20 || x > W + 20) return;
      const c = this.col(this.color), dark = RM.shade(this.color, -0.45);
      const ph = Math.floor(this.timer / 7) % 2;
      // 脚
      RM.px(ctx, x + 1, y + 11, 5, 3, dark); RM.px(ctx, x + 8, y + 11, 5, 3, dark);
      RM.px(ctx, x + 1 + (ph ? 1 : 0), y + 12, 4, 2, this.col('#2a1740'));
      RM.px(ctx, x + 9 - (ph ? 1 : 0), y + 12, 4, 2, this.col('#2a1740'));
      // 身体
      RM.px(ctx, x + 1, y + 3, 12, 9, c); RM.px(ctx, x + 2, y + 2, 10, 1, c); RM.px(ctx, x, y + 8, 14, 3, c);
      RM.px(ctx, x + 2, y + 4, 9, 1, 'rgba(255,255,255,0.28)');
      RM.px(ctx, x + 1, y + 10, 12, 1, dark);
      // 观察窗与眼睛
      const vx2 = d > 0 ? x + 7 : x + 2;
      RM.px(ctx, vx2, y + 5, 5, 4, this.col('#1a1230'));
      RM.px(ctx, vx2 + (d > 0 ? 2 : 0), y + 6, 2, 2, this.col('#ffe14a'));
      // 顶部警示灯
      RM.px(ctx, x + 6, y, 2, 2, this.col('#ff6b6b'));
    }
  }

  // ---------- 弹跳蛙 ----------
  class Hopper extends Enemy {
    constructor() { super(...arguments); this.jumpCool = 30 + Math.floor(Math.random() * 30); }
    tick(game) {
      this.vy = Math.min(this.vy + 0.26, 5);
      if (this.grounded) {
        this.vx *= 0.7;
        if (Math.abs(this.vx) < 0.08) this.vx = 0;
        this.jumpCool--;
        if (this.jumpCool <= 0 && Math.abs(this.pdx) < 200 && this.onScreen) {
          this.dir = this.pdx >= 0 ? 1 : -1;
          this.vx = this.dir * 1.15; this.vy = -3.4; this.grounded = false; this.jumpCool = 48 + Math.floor(Math.random() * 16);
        }
      }
      const r = game.moveBody(this, this.vx, this.vy);
      this.grounded = r.onGround;
      if (r.hitX) this.vx = 0;
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y), d = this.dir;
      if (x < -20 || x > W + 20) return;
      const c = this.col(this.color), dark = RM.shade(this.color, -0.42), belly = this.col(RM.shade(this.color, 0.4));
      // 腿
      RM.px(ctx, x + 1, y + 13, 4, 3, dark); RM.px(ctx, x + 9, y + 13, 4, 3, dark);
      // 身体
      RM.px(ctx, x + 2, y + 6, 10, 8, c); RM.px(ctx, x + 1, y + 8, 12, 4, c);
      RM.px(ctx, x + 3, y + 10, 8, 3, belly);
      // 眼睛（凸起）
      RM.px(ctx, x + 2, y + 1, 4, 5, c); RM.px(ctx, x + 8, y + 1, 4, 5, c);
      RM.px(ctx, x + 3, y + 2, 2, 2, '#ffffff'); RM.px(ctx, x + 9, y + 2, 2, 2, '#ffffff');
      const ex = d > 0 ? 1 : 0;
      RM.px(ctx, x + 3 + ex, y + 2, 1, 2, '#1a1230'); RM.px(ctx, x + 9 + ex, y + 2, 1, 2, '#1a1230');
      // 嘴
      RM.px(ctx, x + (d > 0 ? 8 : 3), y + 8, 3, 1, dark);
    }
  }

  // ---------- 飞行翼机 ----------
  class Flyer extends Enemy {
    constructor() {
      super(...arguments);
      this.vy = 0;
    }
    blocksShot() { return false; }
    tick(game) {
      const t = this.timer;
      const targetY = this.baseY + Math.sin(t * 0.085) * 11;
      this.y += (targetY - this.y) * 0.25;
      let targetVx;
      if (Math.abs(this.pdx) < 150 && this.onScreen) targetVx = RM.clamp(this.pdx * 0.012, -0.95, 0.95);
      else targetVx = this.dir * 0.55;
      // 在生成点 ±60 范围内巡逻
      if (Math.abs(this.pdx) >= 150 && Math.abs(this.x - this.baseX) > 64) targetVx = (this.baseX - this.x) > 0 ? 0.55 : -0.55;
      this.vx += (targetVx - this.vx) * 0.06;
      this.dir = this.vx >= 0 ? 1 : -1;
      this.x += this.vx;
      // 不钻进实心
      if (game.solidInRect(this.x, this.y, this.w, this.h)) { this.x -= this.vx; this.vx = -this.vx * 0.5; }
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y);
      if (x < -20 || x > W + 20) return;
      const c = this.col(this.color), dark = RM.shade(this.color, -0.45);
      const flap = Math.floor(this.timer / 5) % 2;
      // 翅膀
      RM.px(ctx, x - 3, y + 1 + flap * 2, 5, 3, dark); RM.px(ctx, x + 12, y + 1 + flap * 2, 5, 3, dark);
      RM.px(ctx, x - 2, y + 1 + flap, 4, 1, c); RM.px(ctx, x + 12, y + 1 + flap, 4, 1, c);
      // 身体
      RM.px(ctx, x + 1, y + 1, 12, 8, c); RM.px(ctx, x + 2, y, 10, 1, c); RM.px(ctx, x + 2, y + 9, 10, 1, dark);
      RM.px(ctx, x + 3, y + 2, 8, 2, 'rgba(255,255,255,0.3)');
      // 眼睛
      RM.px(ctx, x + (this.dir > 0 ? 8 : 3), y + 3, 3, 3, '#1a1230');
      RM.px(ctx, x + (this.dir > 0 ? 9 : 3), y + 4, 2, 2, this.col('#ffe14a'));
      // 尾刺
      RM.px(ctx, x + (this.dir > 0 ? 0 : 13), y + 5, 2, 2, dark);
    }
  }

  // ---------- 炮台 ----------
  class Turret extends Enemy {
    constructor() { super(...arguments); this.cool = 40 + Math.floor(Math.random() * 40); this.aim = Math.PI; }
    tick(game) {
      this.aim = Math.atan2(this.pdy, this.pdx);
      if (this.cool > 0) this.cool--;
      if (this.cool <= 0 && this.onScreen && Math.abs(this.pdx) < 200 && Math.abs(this.pdy) < 150) {
        const cx = this.x + this.w / 2, cy = this.y + 5;
        const a = Math.atan2(this.pdy, this.pdx);
        const sp = 2.0;
        game.addShot(Shots.ebullet(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, Math.cos(a) * sp, Math.sin(a) * sp, 2));
        this.cool = 86;
      }
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y);
      if (x < -20 || x > W + 20) return;
      const c = this.col(this.color), dark = RM.shade(this.color, -0.45), light = RM.shade(this.color, 0.35);
      // 底座
      RM.px(ctx, x + 1, y + 12, 12, 4, dark); RM.px(ctx, x + 3, y + 11, 8, 1, c);
      RM.px(ctx, x + 2, y + 13, 10, 1, light);
      // 炮管
      const cx = this.x - cam.x + 7, cy = this.y + 6;
      const ex = cx + Math.cos(this.aim) * 10, ey = cy + Math.sin(this.aim) * 10;
      ctx.strokeStyle = this.col('#20243a'); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = this.col(light); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
      // 炮塔
      RM.pxCircle(ctx, x + 7, y + 7, 6, dark); RM.pxCircle(ctx, x + 7, y + 7, 5, c); RM.pxCircle(ctx, x + 6, y + 6, 2, light);
      RM.px(ctx, x + (this.aim > 0 && Math.abs(this.aim) < Math.PI / 2 ? 8 : 4), y + 5, 2, 3, this.col('#ff5c5c'));
    }
  }

  // ---------- 金属头盔兵（Met） ----------
  class Met extends Enemy {
    constructor() {
      super(...arguments);
      this.state = 'hide'; this.stateT = 50 + Math.floor(Math.random() * 40); this.fired = false;
    }
    blocksShot() { return this.state !== 'open'; }
    tick(game) {
      this.stateT--;
      if (this.state === 'hide') {
        if (this.stateT <= 0 && this.onScreen && Math.abs(this.pdx) < 170) { this.state = 'rise'; this.stateT = 20; }
      } else if (this.state === 'rise') {
        if (this.stateT <= 0) { this.state = 'open'; this.stateT = 42; this.fired = false; }
      } else if (this.state === 'open') {
        if (!this.fired && this.stateT <= 22 && this.onScreen) {
          this.fired = true;
          const cx = this.x + this.w / 2, cy = this.y + 6;
          const base = Math.atan2(this.pdy, this.pdx);
          for (let i = -1; i <= 1; i++) {
            const a = base + i * 0.34;
            game.addShot(Shots.ebullet(cx + Math.cos(a) * 6, cy + Math.sin(a) * 6, Math.cos(a) * 1.9, Math.sin(a) * 1.9, 2));
          }
          game.sfx('ehit');
        }
        if (this.stateT <= 0) { this.state = 'hide'; this.stateT = 86; }
      }
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y);
      if (x < -20 || x > W + 20) return;
      const c = this.col('#d9b25a'), dark = this.col('#7a5a20'), light = this.col('#ffe9a8');
      if (this.state === 'open') {
        // 露出身体
        RM.px(ctx, x + 2, y + 6, 10, 8, this.col('#f0ead8'));
        RM.px(ctx, x + 3, y + 8, 8, 4, this.col('#5a6a99'));
        RM.px(ctx, x + (this.pdx > 0 ? 7 : 3), y + 7, 4, 3, this.col('#1a1230'));
        RM.px(ctx, x + (this.pdx > 0 ? 8 : 4), y + 8, 2, 1, this.col('#ffe14a'));
        // 枪口
        RM.px(ctx, x + (this.pdx > 0 ? 10 : 2), y + 10, 3, 2, this.col('#8a8fa8'));
        // 头盔掀在上方
        RM.px(ctx, x + 2, y, 10, 3, c); RM.px(ctx, x + 1, y + 1, 12, 2, dark);
      } else {
        // 头盔闭合（带机枪扫射的三连发）
        RM.px(ctx, x + 2, y + 2, 10, 11, c); RM.px(ctx, x + 1, y + 4, 12, 8, c); RM.px(ctx, x + 3, y + 1, 8, 1, light);
        RM.px(ctx, x + 1, y + 4, 2, 7, dark); RM.px(ctx, x + 11, y + 4, 2, 7, dark);
        RM.px(ctx, x + 2, y + 11, 10, 2, dark);
        RM.px(ctx, x + 3, y + 7, 8, 2, this.col('#3a2a10'));
        RM.px(ctx, x + 5, y + 13, 2, 1, dark); RM.px(ctx, x + 8, y + 13, 2, 1, dark);
      }
    }
  }

  // ---------- 投弹飞艇 ----------
  class Bomber extends Enemy {
    tick(game) {
      const t = this.timer;
      const targetY = this.baseY + Math.sin(t * 0.07) * 6;
      this.y += (targetY - this.y) * 0.2;
      this.x = this.baseX + Math.sin(t * 0.025) * 34;
      this.dir = Math.cos(t * 0.025) >= 0 ? 1 : -1;
      if (this.onScreen && Math.abs(this.pdx) < 22 && t % 74 === 0) {
        game.addShot(Shots.ebomb(this.x + this.w / 2, this.y + this.h, 0, 0.3));
      }
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y);
      if (x < -20 || x > W + 20) return;
      const c = this.col(this.color), dark = RM.shade(this.color, -0.45), light = RM.shade(this.color, 0.4);
      // 螺旋桨
      const fl = Math.floor(this.timer / 3) % 2 ? 5 : 2;
      RM.px(ctx, x + 8 - fl, y - 1, fl * 2, 1, dark);
      RM.px(ctx, x + 7, y, 2, 2, dark);
      // 气囊
      RM.px(ctx, x + 2, y + 2, 12, 6, c); RM.px(ctx, x + 1, y + 3, 14, 4, c); RM.px(ctx, x + 3, y + 1, 10, 1, c);
      RM.px(ctx, x + 3, y + 3, 8, 1, light); RM.px(ctx, x + 2, y + 7, 12, 1, dark);
      // 吊舱
      RM.px(ctx, x + 6, y + 8, 4, 1, dark);
      RM.px(ctx, x + 5, y + 9, 6, 2, dark);
      RM.px(ctx, x + 6, y + 9, 4, 1, this.col('#ffd23e'));
    }
  }

  // ---------- 冲锋战车 ----------
  class Charger extends Enemy {
    constructor() {
      super(...arguments);
      this.state = 'idle'; this.stateT = 40; this.dir = -1; this.vx = 0;
    }
    tick(game) {
      this.vy = Math.min(this.vy + 0.25, 5);
      if (this.state === 'idle') {
        this.vx = 0; this.stateT--;
        const sameLevel = Math.abs(this.pdy) < 44;
        if (this.stateT <= 0 && this.onScreen && Math.abs(this.pdx) < 170 && sameLevel && Math.abs(this.pdx) > 12) {
          this.dir = this.pdx > 0 ? 1 : -1;
          this.state = 'dash'; this.stateT = 64; this.vx = this.dir * 2.3; this.grounded = false;
          RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h, vx: 0, vy: -0.4, life: 10, max: 10, color: '#ffe9c9', size: 8, shape: 'ring' });
        }
      } else if (this.state === 'dash') {
        this.stateT--;
        this.vx = this.dir * 2.3;
        // 悬崖前停车
        const fx = this.dir > 0 ? this.x + this.w + 2 : this.x - 4;
        if (this.grounded && !game.solidAtPx(fx, this.y + this.h + 5)) { this.state = 'rest'; this.stateT = 40; this.vx = 0; }
        if (this.stateT <= 0) { this.state = 'rest'; this.stateT = 42; this.vx = 0; }
      } else {
        this.stateT--; this.vx = 0;
        if (this.stateT <= 0) { this.state = 'idle'; this.stateT = 46; }
      }
      const r = game.moveBody(this, this.vx, this.vy);
      this.grounded = r.onGround;
      if (r.hitX && this.state === 'dash') { this.state = 'rest'; this.stateT = 42; this.vx = 0; game.shake(2, 5); }
      if (this.state === 'dash' && this.grounded && this.timer % 4 === 0) {
        RM.Particles.spawn(game, { x: this.x + (this.dir > 0 ? 0 : this.w), y: this.y + this.h - 2, vx: -this.dir * 0.8, vy: -0.3, life: 10, max: 10, color: '#d9c7a8', size: 2, shape: 'rect' });
      }
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y), d = this.dir;
      if (x < -24 || x > W + 24) return;
      const c = this.col(this.state === 'dash' ? '#ff8a5c' : this.color), dark = RM.shade(this.color, -0.45), light = RM.shade(this.color, 0.35);
      // 车轮
      RM.px(ctx, x + 1, y + 12, 5, 4, this.col('#2a1c1c')); RM.px(ctx, x + 10, y + 12, 5, 4, this.col('#2a1c1c'));
      RM.px(ctx, x + 2, y + 13, 3, 2, this.col('#8a7a70')); RM.px(ctx, x + 11, y + 13, 3, 2, this.col('#8a7a70'));
      // 车身
      RM.px(ctx, x + 1, y + 5, 14, 8, c); RM.px(ctx, x + 2, y + 4, 12, 1, c); RM.px(ctx, x, y + 8, 16, 4, c);
      RM.px(ctx, x + 2, y + 6, 10, 1, light);
      // 前撞角
      const hx = d > 0 ? x + 14 : x - 2;
      RM.px(ctx, hx, y + 7, 4, 5, this.col('#e8e2d0')); RM.px(ctx, d > 0 ? hx + 3 : hx - 1, y + 9, 2, 2, this.col('#ffffff'));
      // 眼睛
      const ex = d > 0 ? x + 10 : x + 3;
      RM.px(ctx, ex, y + 7, 4, 3, this.col('#1a1230')); RM.px(ctx, ex + (d > 0 ? 1 : 2), y + 8, 2, 1, this.col('#ffe14a'));
      // 尾部排气管
      RM.px(ctx, d > 0 ? x - 1 : x + 15, y + 4, 2, 3, dark);
    }
  }

  RM.Enemy = Enemy;
  RM.EnemyClasses = { walker: Walker, hopper: Hopper, flyer: Flyer, turret: Turret, met: Met, bomber: Bomber, charger: Charger };
  RM.makeEnemy = function (game, type, tx, ty, opts) {
    // 返回位于 (x,y) 的敌人；对地类型以脚底对齐 (ty+1)*16
    const d = ENEMY_DEF[type];
    let x = tx * 16, y = (ty + 1) * 16 - d.h;
    if (type === 'flyer' || type === 'bomber') {
      x = tx * 16 + (16 - d.w) / 2; y = ty * 16 + (16 - d.h) / 2 + 4;
    }
    x = Math.round(x); y = Math.round(y);
    switch (type) {
      case 'walker': return new Walker(game, type, x, y, opts);
      case 'hopper': return new Hopper(game, type, x, y, opts);
      case 'flyer': return new Flyer(game, type, x, y, opts);
      case 'turret': return new Turret(game, type, x, y, opts);
      case 'met': return new Met(game, type, x, y, opts);
      case 'bomber': return new Bomber(game, type, x, y, opts);
      case 'charger': return new Charger(game, type, x, y, opts);
      default: return null;
    }
  };

  // ============================================================
  // 掉落物
  // ============================================================
  class Pickup {
    constructor(kind, cx, cy) {
      this.kind = kind; this.w = 12; this.h = 12;
      this.x = cx - 6; this.y = cy - 6; this.vx = 0; this.vy = 0;
      this.grounded = false; this.dead = false; this.timer = Math.floor(Math.random() * 30); this.life = 900;
    }
    update(game) {
      this.timer++; this.life--;
      if (this.life <= 0) { this.dead = true; return; }
      const p = game.player;
      const dx = (p.x + p.w / 2) - (this.x + 6), dy = (p.y + p.h / 2) - (this.y + 6);
      const d = Math.hypot(dx, dy);
      if (d < 30 && this.timer > 8 && !p.dead) {
        this.x += dx / d * 1.5; this.y += dy / d * 1.5; this.grounded = false;
      } else if (!this.grounded) {
        this.vy = Math.min(this.vy + 0.2, 4.5);
        const r = game.moveBody(this, this.vx, this.vy);
        if (r.onGround) { this.vy = 0; this.grounded = true; }
        if (this.y > 256) this.dead = true;
      }
    }
    draw(ctx, cam) {
      const x = Math.round(this.x - cam.x), y = Math.round(this.y) + Math.round(Math.sin(this.timer * 0.12) * 1.5);
      if (x < -20 || x > W + 20) return;
      if (this.life < 150 && Math.floor(this.timer / 4) % 2 === 0) return;
      if (this.kind === 'small') {
        RM.px(ctx, x + 1, y, 10, 12, '#1b4b8a'); RM.px(ctx, x + 2, y + 1, 8, 10, '#3aa0ff'); RM.px(ctx, x + 3, y + 1, 2, 8, '#9fe0ff');
        RM.px(ctx, x + 5, y + 3, 2, 6, '#ffffff'); RM.px(ctx, x + 3, y + 5, 6, 2, '#ffffff');
      } else if (this.kind === 'big') {
        RM.px(ctx, x - 2, y - 4, 16, 4, '#1b4b8a'); RM.px(ctx, x - 2, y, 16, 16, '#1b4b8a');
        RM.px(ctx, x - 1, y + 1, 14, 14, '#2d8cff'); RM.px(ctx, x, y + 1, 3, 12, '#9fe0ff');
        RM.px(ctx, x - 1, y - 3, 14, 2, '#3aa0ff');
        RM.px(ctx, x + 5, y + 3, 2, 10, '#ffffff'); RM.px(ctx, x + 1, y + 7, 10, 2, '#ffffff');
      } else if (this.kind === 'weapon') {
        RM.px(ctx, x + 1, y, 10, 12, '#7a5a10'); RM.px(ctx, x + 2, y + 1, 8, 10, '#ffd23e'); RM.px(ctx, x + 3, y + 1, 2, 8, '#fff2a8');
        RM.px(ctx, x + 5, y + 1, 2, 2, '#7a5a10');
        // 字母 W
        RM.px(ctx, x + 3, y + 4, 1, 4, '#5a3f08'); RM.px(ctx, x + 8, y + 4, 1, 4, '#5a3f08');
        RM.px(ctx, x + 5, y + 5, 2, 2, '#5a3f08'); RM.px(ctx, x + 4, y + 7, 1, 1, '#5a3f08'); RM.px(ctx, x + 7, y + 7, 1, 1, '#5a3f08');
      } else if (this.kind === 'life') {
        RM.px(ctx, x, y, 12, 12, '#0f2a52');
        RM.px(ctx, x + 2, y + 1, 8, 4, '#3aa0ff'); RM.px(ctx, x + 1, y + 4, 10, 4, '#3aa0ff');
        RM.px(ctx, x + 4, y + 1, 2, 2, '#7fe0ff'); RM.px(ctx, x + 3, y + 5, 6, 4, '#ffd9a8');
        RM.px(ctx, x + 4, y + 5, 2, 2, '#1a1230'); RM.px(ctx, x + 7, y + 5, 2, 2, '#1a1230');
        RM.px(ctx, x + 2, y + 8, 8, 2, '#2f6fd0');
      }
    }
  }
  RM.Pickup = Pickup;

  // ============================================================
  // 粒子
  // ============================================================
  const Particles = RM.Particles = {
    spawn(game, o) {
      if (game.particles.length > 260) return;
      game.particles.push(Object.assign({
        x: 0, y: 0, vx: 0, vy: 0, life: 20, max: 20, color: '#ffffff', size: 2, grav: 0, shape: 'rect', drag: 1
      }, o));
    },
    explosion(game, x, y, color, count, radius) {
      count = count || 8; radius = radius || 14;
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2 + Math.random() * 0.6, sp = 1 + Math.random() * (radius / 7);
        Particles.spawn(game, { x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.4, life: 14 + Math.floor(Math.random() * 10), max: 24, color: i % 3 === 0 ? '#fff3c4' : color, size: 2 + (i % 3), shape: 'circle', grav: 0.04, drag: 0.93 });
      }
      Particles.spawn(game, { x: x, y: y, vx: 0, vy: 0, life: 12, max: 12, color: '#fff3c4', size: radius + 4, shape: 'ring' });
    },
    update(game) {
      const arr = game.particles;
      for (let i = arr.length - 1; i >= 0; i--) {
        const p = arr[i];
        p.x += p.vx; p.y += p.vy; p.vy += p.grav; p.vx *= p.drag; p.vy *= p.drag; p.life--;
        if (p.life <= 0) arr.splice(i, 1);
      }
    },
    draw(ctx, cam, arr) {
      for (let i = 0; i < arr.length; i++) {
        const p = arr[i], x = p.x - cam.x, y = p.y, a = Math.max(0, p.life / p.max);
        if (x < -40 || x > W + 40) continue;
        if (p.shape === 'ring') {
          ctx.globalAlpha = a;
          RM.pxRing(ctx, x, y, Math.max(1, Math.round(p.size * (1.2 - a * 0.7))), 2, p.color);
          ctx.globalAlpha = 1;
        } else if (p.shape === 'circle') {
          const r = Math.max(1, Math.round(p.size * (0.5 + a * 0.5)));
          ctx.globalAlpha = Math.min(1, a * 1.6);
          RM.pxCircle(ctx, x, y, r, p.color);
          ctx.globalAlpha = 1;
        } else {
          ctx.globalAlpha = Math.min(1, a * 1.6);
          const s = Math.max(1, Math.round(p.size * (0.5 + a * 0.5)));
          ctx.fillStyle = p.color; ctx.fillRect(Math.round(x), Math.round(y), s, s);
          ctx.globalAlpha = 1;
        }
      }
    }
  };
})();
