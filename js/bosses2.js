/* bosses2.js — 首领 AI（下）：尘埃人 / 潜水人 / 骷髅人 / 钻头人 / 威利机器 */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};
  const Shots = RM.Shots;
  const Boss = RM.Boss;
  const W = RM.W;
  const C = RM.BossClasses = RM.BossClasses || {};

  // ---------- 5. 尘埃人 Dust Man ----------
  class Dust extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'walk'; this.modeT = 56; this.cycle = 0; this.fired = false; this.landShock = false;
    }
    tick(game) {
      this.facePlayer(game);
      this.modeT--;
      if (this.mode === 'walk') {
        this.vx = this.dir * 0.45;
        if (this.modeT <= 0) {
          this.cycle++;
          if (this.cycle % 2 === 1) { this.mode = 'throw'; this.modeT = 42; this.fired = false; this.vx = 0; }
          else { this.mode = 'slam'; this.modeT = 74; this.vx = this.dir * 1.5; this.vy = -4.9; this.onGround = false; this.fired = false; this.landShock = false; game.sfx('jump'); }
        }
      } else if (this.mode === 'throw') {
        this.vx = 0;
        if (!this.fired && this.modeT <= 26) {
          this.fired = true;
          const cx = this.x + this.w / 2 + this.dir * 12, cy = this.y + 9;
          game.addShot(new RM.Shot({
            x: cx - 6, y: cy - 6, w: 12, h: 12, vx: this.dir * 2.2, vy: -0.5, gravity: 0.055, life: 62,
            owner: 'enemy', kind: 'edust', dmg: 2, weapon: 'dust', split: true, color: '#d8b06a', dir: this.dir
          }));
          game.sfx('ehit');
        }
        if (this.modeT <= 0) { this.mode = 'walk'; this.modeT = 46; }
      } else if (this.mode === 'slam') {
        if (!this.fired && this.vy >= -0.8) this.fired = true;
        if (this.fired && this.onGround && !this.landShock) {
          this.landShock = true; this.modeT = 20;
          game.sfx('explode'); game.shake(4, 12);
          RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h - 2, vx: 0, vy: 0, life: 14, max: 14, color: '#e8d8b8', size: 26, shape: 'ring' });
          for (let i = 0; i < 3; i++) RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 30, y: this.y + this.h - 2, vx: (Math.random() - 0.5) * 2.4, vy: -1.2 - Math.random(), life: 16, max: 16, color: '#cdbb9a', size: 3, shape: 'circle', grav: 0.14 });
          const cy = this.y + this.h - 8;
          for (let i = -1; i <= 1; i += 2) game.addShot(Shots.ebullet(this.x + this.w / 2 + i * 10, cy, i * 2.3, 0, 2));
        }
        if (this.modeT <= 0 && (this.landShock || this.onGround)) { this.mode = 'walk'; this.modeT = 46; }
      }
      this.applyGravity(game, 0.27);
    }
  }
  C.dust = Dust;

  // ---------- 6. 潜水人 Dive Man ----------
  class Dive extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'hover'; this.modeT = 72; this.cycle = 0; this.fired = 0; this.dvx = 0; this.dvy = 0;
    }
    tick(game) {
      const p = game.player;
      this.facePlayer(game);
      this.modeT--;
      const cx = this.x + this.w / 2;
      if (this.mode === 'hover') {
        const targetY = 96 + Math.sin(this.t * 0.035) * 34;
        this.y += (targetY - this.y) * 0.035;
        this.x += RM.clamp(((p.x + p.w / 2) - cx) * 0.012, -0.55, 0.55);
        this.x = RM.clamp(this.x, this.minX, this.maxX);
        this.y = RM.clamp(this.y, 30, 178);
        if (this.modeT <= 0) { this.cycle++; this.mode = 'missiles'; this.modeT = 46; this.fired = 0; }
      } else if (this.mode === 'missiles') {
        this.y = RM.clamp(this.y + Math.sin(this.t * 0.1) * 0.3, 30, 170);
        if (this.fired === 0 && this.modeT <= 34) {
          this.fired = 1;
          game.addShot(Shots.emissile(cx + this.dir * 12, this.y + this.h / 2, this.dir));
          game.sfx('missile');
        }
        if (this.fired === 1 && this.modeT <= 16) {
          this.fired = 2;
          game.addShot(Shots.emissile(cx - this.dir * 10, this.y + this.h / 2 + 4, -this.dir));
          game.sfx('missile');
        }
        if (this.modeT <= 0) { this.mode = 'diveWind'; this.modeT = 22; }
      } else if (this.mode === 'diveWind') {
        this.y = Math.max(26, this.y - 0.9);
        if (this.modeT % 4 === 0) RM.Particles.spawn(game, { x: cx + (Math.random() - 0.5) * 22, y: this.y + this.h, vx: 0, vy: 0.6, life: 10, max: 10, color: '#bfe9ff', size: 2, shape: 'circle' });
        if (this.modeT <= 0) {
          const dx = (p.x + p.w / 2) - cx, dy = (p.y + p.h / 2) - (this.y + this.h / 2);
          const d = Math.hypot(dx, dy) || 1;
          this.dvx = dx / d * 3.9; this.dvy = dy / d * 3.9;
          this.mode = 'dive'; this.modeT = 38;
          game.sfx('missile');
        }
      } else if (this.mode === 'dive') {
        this.x += this.dvx; this.y += this.dvy;
        if (this.t % 2 === 0) RM.Particles.spawn(game, { x: cx, y: this.y + this.h / 2, vx: -this.dvx * 0.3, vy: -this.dvy * 0.3, life: 12, max: 12, color: '#bfe9ff', size: 3, shape: 'circle' });
        let hit = false;
        if (this.x <= this.minX) { this.x = this.minX; hit = true; }
        if (this.x >= this.maxX) { this.x = this.maxX; hit = true; }
        if (this.y <= 26) { this.y = 26; hit = true; }
        if (this.y + this.h >= 198) { this.y = 198 - this.h; hit = true; }
        if (hit || this.modeT <= 0) { this.mode = 'hover'; this.modeT = 62; }
      }
    }
  }
  C.dive = Dive;

  // ---------- 7. 骷髅人 Skull Man ----------
  class Skull extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'stand'; this.modeT = 44; this.cycle = 0; this.fired = 0; this.tele = false;
    }
    fire3(game, cx, cy) {
      const p = game.player;
      const base = Math.atan2((p.y + p.h / 2) - cy, (p.x + p.w / 2) - cx);
      for (let i = -1; i <= 1; i++) {
        const a = base + i * 0.28;
        game.addShot(Shots.ebone(cx, cy, Math.cos(a) * 2.2, Math.sin(a) * 2.2));
      }
      game.sfx('ehit');
    }
    tick(game) {
      const p = game.player;
      this.facePlayer(game);
      this.modeT--;
      if (this.mode === 'stand') {
        this.vx = 0;
        if (this.modeT <= 0) {
          this.cycle++;
          const r = this.cycle % 3;
          if (r === 1) { this.mode = 'volley'; this.modeT = 48; this.fired = 0; }
          else if (r === 2) { this.mode = 'tele'; this.modeT = 28; this.fired = 0; this.tele = false; }
          else { this.mode = 'jump'; this.vx = this.dir * 1.4; this.vy = -5.2; this.onGround = false; this.fired = 0; game.sfx('jump'); }
        }
      } else if (this.mode === 'volley') {
        this.vx = 0;
        if (this.fired < 3 && this.modeT === 36 - this.fired * 10) {
          this.fire3(game, this.x + this.w / 2 + this.dir * 8, this.y + 12);
          this.fired++;
        }
        if (this.modeT <= 0) { this.mode = 'stand'; this.modeT = 36; }
      } else if (this.mode === 'tele') {
        this.vx = 0;
        if (this.modeT <= 16 && !this.tele) {
          this.tele = true;
          RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h / 2, vx: 0, vy: 0, life: 14, max: 14, color: '#c9b0ff', size: 30, shape: 'ring' });
          game.sfx('teleport');
          const px2 = p.x + p.w / 2;
          const playerOnRight = px2 > game.cam.x + 128;
          this.x = playerOnRight ? this.minX : this.maxX;
          this.y = this.groundTop; this.vy = 0; this.vx = 0;
          this.dir = playerOnRight ? 1 : -1;
          RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h / 2, vx: 0, vy: 0, life: 14, max: 14, color: '#c9b0ff', size: 30, shape: 'ring' });
        }
        if (this.modeT <= 0) { this.mode = 'dash'; this.modeT = 36; this.vx = this.dir * 3.8; game.sfx('flash'); }
      } else if (this.mode === 'dash') {
        this.vx = this.dir * 3.8;
        if (this.t % 2 === 0) RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + 8 + Math.random() * 18, vx: -this.dir * 1.2, vy: 0, life: 10, max: 10, color: '#a78bd1', size: 3, shape: 'circle' });
      } else if (this.mode === 'jump') {
        if (!this.fired && this.vy >= -0.8) { this.fired = 1; this.fire3(game, this.x + this.w / 2, this.y + 12); }
        if (this.fired && this.onGround) { this.mode = 'stand'; this.modeT = 34; }
      }
      const r = this.applyGravity(game, 0.27);
      if (this.mode === 'dash' && (r.hitX || this.modeT <= 0)) { this.mode = 'stand'; this.modeT = 36; }
    }
  }
  C.skull = Skull;

  // ---------- 8. 钻头人 Drill Man ----------
  class Drill extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'stand'; this.modeT = 44; this.cycle = 0; this.fired = false; this.burrowPhase = 0;
    }
    tick(game) {
      const p = game.player;
      this.facePlayer(game);
      this.modeT--;
      if (this.mode === 'stand') {
        this.vx = 0;
        if (this.modeT <= 0) {
          this.cycle++;
          const r = this.cycle % 3;
          if (r === 1) { this.mode = 'shoot'; this.modeT = 36; this.fired = false; }
          else if (r === 2) { this.mode = 'burrow'; this.modeT = 78; this.burrowPhase = 0; this.untargetable = true; this.vx = 0; game.sfx('drill'); }
          else { this.mode = 'chargeWind'; this.modeT = 24; this.vx = 0; this.facePlayer(game); }
        }
      } else if (this.mode === 'shoot') {
        this.vx = 0;
        if (!this.fired && this.modeT <= 20) {
          this.fired = true;
          const cx = this.x + this.w / 2 + this.dir * 12, cy = this.y + 12;
          const dx = (p.x + p.w / 2) - cx, dy = (p.y + p.h / 2) - cy, d = Math.hypot(dx, dy) || 1;
          game.addShot(new RM.Shot({
            x: cx - 6, y: cy - 4, w: 12, h: 8, vx: dx / d * 2.2, vy: dy / d * 2.2 - 0.15, gravity: 0.05, life: 90,
            owner: 'enemy', kind: 'edrill', dmg: 3, weapon: 'drill', color: '#ffd23e', dir: this.dir
          }));
          game.sfx('drill');
        }
        if (this.modeT <= 0) { this.mode = 'stand'; this.modeT = 34; }
      } else if (this.mode === 'burrow') {
        this.untargetable = true;
        if (this.burrowPhase === 0) {
          this.y += 2.4;
          if (this.t % 3 === 0) RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 16, y: 206, vx: (Math.random() - 0.5) * 1.2, vy: -1 - Math.random(), life: 12, max: 12, color: '#d6965c', size: 2, shape: 'rect' });
          if (this.y > 232 || this.modeT <= 62) { this.burrowPhase = 1; game.shake(2, 6); }
        } else if (this.burrowPhase === 1) {
          const target = p.x + p.w / 2 - this.w / 2;
          this.x += RM.clamp(target - this.x, -1.8, 1.8);
          this.x = RM.clamp(this.x, this.minX, this.maxX);
          if (this.t % 4 === 0) {
            RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 18, y: 208, vx: (Math.random() - 0.5) * 1.4, vy: -1.4 - Math.random(), life: 12, max: 12, color: '#d6965c', size: 2, shape: 'rect' });
            game.shake(1, 3);
          }
          if (this.modeT <= 38) { this.burrowPhase = 2; this.y = 208; this.vy = -6.0; this.vx = 0; this.untargetable = false; game.sfx('drill'); }
        } else {
          const r = this.applyGravity(game, 0.3);
          if (this.t % 2 === 0) RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 20, y: this.y + this.h, vx: 0, vy: 1.5, life: 10, max: 10, color: '#ffcf6b', size: 2, shape: 'circle' });
          if (r.onGround || this.modeT <= 0) { this.mode = 'stand'; this.modeT = 40; this.untargetable = false; }
        }
        return;
      } else if (this.mode === 'chargeWind') {
        this.vx = 0;
        if (this.modeT % 5 === 0) RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 20, y: this.y + this.h - 2, vx: 0, vy: -0.8, life: 10, max: 10, color: '#ffcf6b', size: 2, shape: 'circle' });
        if (this.modeT <= 0) { this.mode = 'charge'; this.modeT = 44; this.vx = this.dir * 2.9; game.sfx('drill'); }
      } else if (this.mode === 'charge') {
        this.vx = this.dir * 2.9;
        if (this.t % 2 === 0) RM.Particles.spawn(game, { x: this.x + (this.dir > 0 ? -2 : this.w + 2), y: this.y + this.h - 2, vx: -this.dir * 1.2, vy: -0.3, life: 10, max: 10, color: '#d6965c', size: 2, shape: 'rect' });
      }
      const r = this.applyGravity(game, 0.27);
      if (this.mode === 'charge' && (r.hitX || this.modeT <= 0)) { this.mode = 'stand'; this.modeT = 40; this.vx = 0; }
    }
  }
  C.drill = Drill;

  // ---------- 9. 威利机器 Wily Machine ----------
  class Wily extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.introT = 96; this.contact = 4;
      this.targetX = x; this.targetY = 54; this.attackT = 80; this.attackMode = 0; this.phase = 1;
    }
    tick(game) {
      const p = game.player;
      this.facePlayer(game);
      if (this.phase === 1 && this.hp <= this.maxHp / 2) {
        this.phase = 2; game.sfx('bigexplode'); game.shake(5, 20);
        RM.Particles.explosion(game, this.x + this.w / 2, this.y + this.h / 2, '#ff8a3c', 14, 24);
      }
      if (this.t % 80 === 0 || this.t === 1) {
        this.targetX = this.minX + 6 + Math.random() * Math.max(10, this.maxX - this.minX - 12);
        this.targetY = 38 + Math.random() * 62;
      }
      const sp = this.phase === 2 ? 1.5 : 1.0;
      const dx = this.targetX - this.x, dy = this.targetY - this.y, d = Math.hypot(dx, dy);
      if (d > 2) { this.x += dx / d * Math.min(sp, d); this.y += dy / d * Math.min(sp, d); }
      this.x = RM.clamp(this.x, this.minX, this.maxX);
      this.y = RM.clamp(this.y, 24, 128);
      this.y += Math.sin(this.t * 0.06) * 0.35;

      this.attackT--;
      if (this.attackT <= 0) {
        this.attackT = this.phase === 2 ? 44 : 64;
        const cx = this.x + this.w / 2, cy = this.y + this.h - 4;
        const base = Math.atan2((p.y + p.h / 2) - cy, (p.x + p.w / 2) - cx);
        const m = this.attackMode % 3;
        if (m === 0) {
          const n = this.phase === 2 ? 5 : 3, step = this.phase === 2 ? 0.26 : 0.34;
          for (let i = 0; i < n; i++) {
            const a = base + (i - (n - 1) / 2) * step;
            game.addShot(Shots.ebig(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, Math.cos(a) * 2.0, Math.sin(a) * 2.0, 3));
          }
          game.sfx('wily');
        } else if (m === 1) {
          const n = this.phase === 2 ? 4 : 2;
          for (let i = 0; i < n; i++) {
            const bx = n === 1 ? cx : this.x + 8 + i * (this.w - 16) / (n - 1);
            game.addShot(Shots.ebomb(bx, this.y + this.h, (Math.random() - 0.5) * 1.2, 0.6));
          }
          game.sfx('ehit');
        } else {
          for (let i = -1; i <= 1; i++) {
            const a = base + i * 0.16;
            game.addShot(Shots.ebullet(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, Math.cos(a) * 2.8, Math.sin(a) * 2.8, 2));
          }
          game.sfx('shoot');
        }
        this.attackMode++;
      }
      if (this.phase === 2 && this.t % 4 === 0) {
        RM.Particles.spawn(game, { x: this.x + 6 + Math.random() * (this.w - 12), y: this.y + this.h - 6, vx: (Math.random() - 0.5) * 0.6, vy: 0.5, life: 16, max: 16, color: '#5a5a6a', size: 3, shape: 'circle' });
      }
    }
  }
  C.wily = Wily;

  // 工厂：在竞技场右侧生成首领
  RM.createBoss = function (game, id) {
    const Cls = RM.BossClasses[id];
    if (!Cls) return null;
    const d = RM.BOSS_DEFS[id];
    const ax = game.cam.x + W - 74 - d.w;
    const ay = (id === 'wily') ? 64 : (208 - d.h);
    return new Cls(game, id, ax, ay);
  };
})();
