/* bosses.js — 首领 AI（上）：基类 + 青蛙人 / 闪光人 / 法老人 / 圆环人 */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};
  const Shots = RM.Shots;
  const FLOOR = 208, W = RM.W;

  const DEFS = {
    toad:    { name: 'TOAD MAN',      cn: '青蛙人',  hp: 28, w: 30, h: 28, color: '#4fbf6a', weak: 'ring',    weapon: 'rain' },
    bright:  { name: 'BRIGHT MAN',    cn: '闪光人',  hp: 28, w: 28, h: 30, color: '#ffd23e', weak: 'rain',    weapon: 'flash' },
    pharaoh: { name: 'PHARAOH MAN',   cn: '法老人',  hp: 28, w: 28, h: 30, color: '#d9a441', weak: 'flash',   weapon: 'pharaoh' },
    ring:    { name: 'RING MAN',      cn: '圆环人',  hp: 28, w: 28, h: 30, color: '#ff6bb0', weak: 'pharaoh', weapon: 'ring' },
    dust:    { name: 'DUST MAN',      cn: '尘埃人',  hp: 28, w: 32, h: 26, color: '#b08a5a', weak: 'drill',   weapon: 'dust' },
    dive:    { name: 'DIVE MAN',      cn: '潜水人',  hp: 28, w: 28, h: 28, color: '#3f9fd9', weak: 'skull',   weapon: 'dive' },
    skull:   { name: 'SKULL MAN',     cn: '骷髅人',  hp: 28, w: 24, h: 30, color: '#9b7fe0', weak: 'dust',    weapon: 'skull' },
    drill:   { name: 'DRILL MAN',     cn: '钻头人',  hp: 28, w: 30, h: 30, color: '#e07a3c', weak: 'dive',    weapon: 'drill' },
    wily:    { name: 'WILY MACHINE',  cn: '威利机器', hp: 56, w: 46, h: 42, color: '#c93a5a', weak: '',       weapon: '' }
  };
  RM.BOSS_DEFS = DEFS;
  RM.BossClasses = RM.BossClasses || {};

  class Boss {
    constructor(game, id, x, y) {
      const d = DEFS[id];
      this.game = game; this.id = id; this.def = d;
      this.name = d.name; this.cn = d.cn;
      this.w = d.w; this.h = d.h;
      this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.dir = -1;
      this.hp = d.hp; this.maxHp = d.hp;
      this.flash = 0; this.invuln = 0; this.freezeT = 0;
      this.phase = 1;
      this.active = false;
      this.state = 'intro'; this.introT = 72;
      this.dead = false; this.dyingT = 0;
      this.onGround = false; this.untargetable = false;
      this.t = 0; this.contact = 4; this.lastWeak = false;
    }
    get minX() { return this.game.cam.x + 8; }
    get maxX() { return this.game.cam.x + 248 - this.w; }
    get groundTop() { return FLOOR - this.h; }
    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    facePlayer(game) {
      const p = game.player;
      this.dir = (p.x + p.w / 2) < (this.x + this.w / 2) ? -1 : 1;
    }
    applyGravity(game, g) {
      this.vy = Math.min(this.vy + (g || 0.28), 6);
      const r = game.moveBody(this, this.vx, this.vy, {});
      this.onGround = r.onGround;
      if (r.onGround && this.vy > 0) this.vy = 0;
      if (r.hitX) this.vx = 0;
      this.x = RM.clamp(this.x, this.minX, this.maxX);
      return r;
    }
    hittable() { return !this.dead && !this.untargetable && this.state !== 'intro'; }
    hurt(dmg, weapon, game) {
      if (!this.hittable() || this.invuln > 0) return;
      const weak = !!this.def.weak && weapon === this.def.weak;
      let real = dmg;
      if (weapon !== 'buster') real = weak ? RM.WEAK_DMG : RM.WEAPON_DMG;
      this.hp -= real;
      this.flash = 8; this.invuln = 10; this.lastWeak = weak;
      if (weapon === 'flash' && this.id !== 'wily') this.freezeT = weak ? 170 : 45;
      game.sfx('boss_hit');
      if (this.hp <= 0) { this.hp = 0; this.startDeath(game); }
    }
    startDeath(game) {
      this.dead = true; this.dyingT = 0; this.vx = 0; this.vy = 0; this.freezeT = 0;
      this.active = false; this.untargetable = false;
      game.onBossDying(this);
    }
    update(game) {
      if (this.flash > 0) this.flash--;
      if (this.invuln > 0) this.invuln--;
      if (this.dead) { this.updateDeath(game); return; }
      if (this.state === 'intro') {
        this.introT--; this.t++;
        if (this.introT <= 0) { this.state = 'fight'; this.active = true; game.onBossFightStart(this); }
        return;
      }
      if (this.freezeT > 0) {
        this.freezeT--; this.t++;
        if (this.freezeT === 0) game.sfx('freeze');
        return;
      }
      this.t++;
      this.tick(game);
    }
    tick(game) {}
    updateDeath(game) {
      this.dyingT++;
      if (this.dyingT % 7 === 0 && this.dyingT < 104) {
        const cx = this.x + this.w / 2 + (Math.random() - 0.5) * this.w;
        const cy = this.y + this.h / 2 + (Math.random() - 0.5) * this.h;
        RM.Particles.explosion(game, cx, cy, this.def.color, 6, 12);
        game.sfx('explode'); game.shake(2, 5);
      }
      if (this.dyingT === 104) {
        game.sfx('bigexplode'); game.shake(7, 22);
        RM.Particles.explosion(game, this.x + this.w / 2, this.y + this.h / 2, '#fff3c4', 20, 32);
        RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h / 2, vx: 0, vy: 0, life: 24, max: 24, color: '#ffffff', size: 70, shape: 'ring' });
      }
      if (this.dyingT === 126) game.onBossDefeated(this);
    }
    draw(ctx, cam) {
      const draws = RM.BossDraw || {};
      if (this.untargetable) {
        if (this.id === 'drill' && draws.drillMarker) draws.drillMarker(ctx, this, cam);
        return;
      }
      if (this.dead && this.dyingT > 86 && Math.floor(this.dyingT / 2) % 2 === 0) return;
      if (draws[this.id]) draws[this.id](ctx, this, cam);
    }
  }
  RM.Boss = Boss;

  // ---------- 1. 青蛙人 Toad Man ----------
  class Toad extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'hop'; this.modeT = 40; this.hopCool = 24; this.hopCount = 0; this.rainTick = 0;
    }
    tick(game) {
      this.facePlayer(game);
      if (this.mode === 'hop') {
        if (this.onGround) {
          this.vx = 0;
          if (this.hopCount >= 3) {
            this.mode = 'rainCharge'; this.modeT = 44; this.rainTick = 0; game.sfx('charge1');
          } else {
            this.hopCool--;
            if (this.hopCool <= 0) {
              const p = game.player;
              this.dir = (p.x + p.w / 2 < this.x + this.w / 2) ? -1 : 1;
              this.vy = -3.6; this.vx = this.dir * 1.45; this.onGround = false;
              this.hopCount++; this.hopCool = 36;
              game.sfx('jump');
              game.dust(this.x + this.w / 2, this.y + this.h, 2);
            }
          }
        }
      } else if (this.mode === 'rainCharge') {
        this.vx = 0; this.modeT--;
        if (this.modeT % 4 === 0) {
          RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 22, y: this.y + 4, vx: 0, vy: -0.5, life: 12, max: 12, color: '#7fe0ff', size: 2, shape: 'circle' });
        }
        if (this.modeT <= 0) { this.mode = 'rain'; this.modeT = 104; this.rainTick = 0; game.sfx('rain'); }
      } else if (this.mode === 'rain') {
        this.vx = 0; this.modeT--; this.rainTick++;
        if (this.rainTick % 4 === 0 && this.modeT > 8) {
          game.addShot(Shots.edrop(game.cam.x + 8 + Math.random() * (W - 22), 18 + Math.random() * 16));
        }
        if (this.modeT <= 0) { this.mode = 'hop'; this.hopCount = 0; this.hopCool = 24; }
      }
      this.applyGravity(game, 0.27);
    }
  }
  RM.BossClasses.toad = Toad;

  // ---------- 2. 闪光人 Bright Man ----------
  class Bright extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'walk'; this.modeT = 64; this.cycle = 0; this.fired = false;
    }
    tick(game) {
      const p = game.player;
      this.facePlayer(game);
      this.modeT--;
      if (this.mode === 'walk') {
        this.vx = this.dir * 0.55;
        if (this.modeT <= 0) {
          this.cycle++;
          if (this.cycle % 2 === 1) { this.mode = 'shoot'; this.modeT = 38; this.fired = false; this.vx = 0; }
          else { this.mode = 'dashWind'; this.modeT = 26; this.vx = 0; this.facePlayer(game); }
        }
      } else if (this.mode === 'shoot') {
        this.vx = 0; this.facePlayer(game);
        if (!this.fired && this.modeT <= 22) {
          this.fired = true;
          const cx = this.x + this.w / 2, cy = this.y + 10;
          const base = Math.atan2((p.y + p.h / 2) - cy, (p.x + p.w / 2) - cx);
          for (let i = -1; i <= 1; i++) {
            const a = base + i * 0.32;
            game.addShot(Shots.ebullet(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, Math.cos(a) * 2.3, Math.sin(a) * 2.3, 2));
          }
          game.sfx('shoot');
        }
        if (this.modeT <= 0) { this.mode = 'walk'; this.modeT = 62; }
      } else if (this.mode === 'dashWind') {
        this.vx = 0;
        if (this.modeT % 4 === 0) {
          RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 26, y: this.y + Math.random() * this.h, vx: 0, vy: -0.6, life: 14, max: 14, color: '#ffe36a', size: 2, shape: 'circle' });
        }
        if (this.modeT <= 0) { this.mode = 'dash'; this.modeT = 42; this.vx = this.dir * 3.6; game.sfx('flash'); }
      } else if (this.mode === 'dash') {
        this.vx = this.dir * 3.6;
        if (this.t % 2 === 0) {
          RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + 8 + Math.random() * 16, vx: -this.dir * 1.2, vy: 0, life: 12, max: 12, color: '#ffe36a', size: 3, shape: 'circle' });
        }
      }
      const r = this.applyGravity(game, 0.27);
      if (this.mode === 'dash' && (r.hitX || this.modeT <= 0)) { this.mode = 'walk'; this.modeT = 58; this.vx = 0; }
    }
  }
  RM.BossClasses.bright = Bright;

  // ---------- 3. 法老人 Pharaoh Man ----------
  class Pharaoh extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'walk'; this.modeT = 50; this.cycle = 0; this.fired = false;
    }
    fireSpread(game, n, stepA, speed) {
      const p = game.player;
      const cx = this.x + this.w / 2, cy = this.y + (this.mode === 'cast' ? 4 : 12);
      const base = Math.atan2((p.y + p.h / 2) - cy, (p.x + p.w / 2) - cx);
      for (let i = 0; i < n; i++) {
        const a = base + (i - (n - 1) / 2) * stepA;
        game.addShot(Shots.esun(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, Math.cos(a) * speed, Math.sin(a) * speed));
      }
      game.sfx('shoot');
    }
    fireRing(game, n, speed) {
      const cx = this.x + this.w / 2, cy = this.y + 4;
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + this.t * 0.02;
        game.addShot(Shots.esun(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, Math.cos(a) * speed, Math.sin(a) * speed));
      }
    }
    tick(game) {
      this.facePlayer(game);
      this.modeT--;
      if (this.mode === 'walk') {
        this.vx = this.dir * 0.55;
        if (this.modeT <= 0 && this.onGround) {
          this.cycle++;
          if (this.cycle % 3 === 0) { this.mode = 'cast'; this.modeT = 64; this.vx = 0; this.fired = false; }
          else { this.mode = 'jump'; this.vx = this.dir * 1.35; this.vy = -5.2; this.onGround = false; this.fired = false; }
        }
      } else if (this.mode === 'jump') {
        if (!this.fired && this.vy >= -1.2) { this.fired = true; this.fireSpread(game, 3, 0.3, 2.0); }
        if (this.onGround) { this.mode = 'walk'; this.modeT = 48; }
      } else if (this.mode === 'cast') {
        this.vx = 0;
        if (!this.fired && this.modeT <= 30) { this.fired = true; this.fireRing(game, 6, 1.7); this.fireSpread(game, 1, 0, 2.4); game.sfx('flash'); }
        if (this.modeT <= 0) { this.mode = 'walk'; this.modeT = 46; }
      }
      this.applyGravity(game, 0.27);
    }
  }
  RM.BossClasses.pharaoh = Pharaoh;

  // ---------- 4. 圆环人 Ring Man ----------
  class Ring extends Boss {
    constructor(g, id, x, y) {
      super(g, id, x, y);
      this.mode = 'idle'; this.modeT = 44; this.cycle = 0; this.fired = false;
    }
    tick(game) {
      const p = game.player;
      this.facePlayer(game);
      this.modeT--;
      if (this.mode === 'idle') {
        this.vx = 0;
        if (this.modeT <= 0 && this.onGround) {
          this.cycle++;
          if (this.cycle % 2 === 1) { this.mode = 'throw'; this.modeT = 40; this.fired = false; }
          else { this.mode = 'leap'; this.vx = this.dir * 2.1; this.vy = -5.3; this.onGround = false; this.fired = false; game.sfx('jump'); }
        }
      } else if (this.mode === 'throw') {
        this.vx = 0;
        if (!this.fired && this.modeT <= 26) {
          this.fired = true;
          const cx = this.x + this.w / 2 + this.dir * 12, cy = this.y + 12;
          const dx = (p.x + p.w / 2) - cx, dy = (p.y + p.h / 2) - cy, d = Math.hypot(dx, dy) || 1;
          game.addShot(Shots.ering(cx, cy, dx / d * 2.6, dy / d * 2.6, this, 30));
          game.sfx('ring');
        }
        if (this.modeT <= 0) { this.mode = 'idle'; this.modeT = 32; }
      } else if (this.mode === 'leap') {
        if (!this.fired && this.vy >= -2.0) {
          this.fired = true;
          const cx = this.x + this.w / 2, cy = this.y + 14;
          game.addShot(Shots.ering(cx, cy, -this.dir * 1.6, 0.25, this, 24));
          game.sfx('ring');
        }
        if (this.onGround) { this.mode = 'idle'; this.modeT = 26; }
      }
      this.applyGravity(game, 0.27);
    }
  }
  RM.BossClasses.ring = Ring;
})();
