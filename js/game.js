/* game.js — 游戏状态机与核心逻辑（画面绘制在 gameui.js） */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};
  const W = RM.W, H = RM.H, T = RM.T;
  const SAVE_KEY = 'rockman4_steel_retaliation_save_v1';

  class Game {
    constructor() {
      this.inp = RM.Input;
      this.state = 'title';
      this.time = 0;
      this.tickN = 0;
      this.lives = 3;

      this.progress = { defeated: [], weapons: [], wily: false };
      this.saved = null;
      this.hasSave = false;
      this.titleCursor = 0;
      this.titleItems = [];
      this.menuT = 0;

      this.player = new RM.Player(this);
      this.cam = { x: 0 };
      this.stage = null;
      this.currentDef = null;
      this.final = false;
      this.fortressQueue = [];
      this.bossIndex = 0;

      this.enemies = [];
      this.shots = [];
      this.pickups = [];
      this.particles = [];
      this.floats = [];
      this.boss = null;
      this.pendingBoss = null;
      this.bossBanner = null;
      this.arenaCleared = false;
      this.locked = false;
      this.respawnPoint = { x: 0, y: 0 };

      this.enemyFreeze = 0;
      this.rainT = 0;
      this.screenFlash = 0;
      this.shakeT = 0;
      this.shakeMag = 0;
      this.hitstop = 0;
      this.weaponToast = 0;
      this.noEnergyT = 0;
      this.deathT = 0;

      this.introT = 0;
      this.weapT = 0;
      this.weaponGet = null;
      this.endingPage = 0;
      this.endingT = 0;
      this.goCursor = 0;
      this.selectCursor = 0;
      this.lastGrid = 0;
      this.portraits = {};
      this.charId = 'rock'; this.charCursor = 0; this.charsPrev = 'title'; this.charToast = 0;

      this.loadSave();
      this.player.applyCharacter(this.charId);
      this.refreshTitleItems();
      RM.Audio.playMusic('title');
    }

    // ---------- 存档 ----------
    loadSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const s = JSON.parse(raw);
          if (s && Array.isArray(s.defeated)) {
            this.saved = { defeated: s.defeated.slice(0, 8), weapons: Array.isArray(s.weapons) ? s.weapons.slice(0, 8) : [], wily: !!s.wily, char: (typeof s.char === 'string' && RM.CHAR_DEFS[s.char]) ? s.char : 'rock' };
            this.charId = this.saved.char;
            this.hasSave = true;
            return;
          }
        }
      } catch (err) { /* file:// 下 localStorage 可能不可用 */ }
      this.saved = null; this.hasSave = false;
    }
    saveGame() {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ defeated: this.progress.defeated, weapons: this.progress.weapons, wily: this.progress.wily, char: this.charId }));
        this.saved = { defeated: this.progress.defeated.slice(), weapons: this.progress.weapons.slice(), wily: this.progress.wily, char: this.charId };
        this.hasSave = true;
      } catch (err) { /* ignore */ }
    }
    refreshTitleItems() {
      const items = [{ id: 'new', label: 'NEW GAME' }];
      if (this.hasSave) items.push({ id: 'continue', label: 'CONTINUE' });
      items.push({ id: 'char', label: 'CHARACTER' });
      items.push({ id: 'help', label: 'HOW TO PLAY' });
      items.push({ id: 'sound', label: 'SOUND: ' + (RM.Audio.isMuted() ? 'OFF' : 'ON') });
      this.titleItems = items;
      if (this.titleCursor >= items.length) this.titleCursor = 0;
    }

    // ---------- 小工具 ----------
    sfx(n) { RM.Audio.playSfx(n); }
    shake(mag, t) { this.shakeMag = Math.max(this.shakeMag, mag); this.shakeT = Math.max(this.shakeT, t); }
    hitPause(n) { this.hitstop = Math.max(this.hitstop, n); }
    addShot(s) {
      // 玩家子弹上限（含敌方）避免失控
      if (this.shots.length > 160) return;
      this.shots.push(s);
    }
    addFloat(x, y, text, color) {
      this.floats.push({ x: x, y: y, text: text, color: color || '#ffffff', life: 46, max: 46 });
    }
    dust(x, y, n) {
      n = n || 3;
      for (let i = 0; i < n; i++) {
        RM.Particles.spawn(this, { x: x + (Math.random() - 0.5) * 8, y: y - 1, vx: (Math.random() - 0.5) * 1.4, vy: -0.4 - Math.random() * 0.5, life: 12, max: 12, color: '#dfe8f5', size: 2, shape: 'circle', drag: 0.92 });
      }
    }
    hitFx(x, y, color, big, block) {
      const n = big ? 8 : 4;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, sp = (big ? 2.2 : 1.4) * (0.4 + Math.random());
        RM.Particles.spawn(this, { x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 10 + (i % 3) * 2, max: 14, color: i % 2 ? '#ffffff' : (color || '#ffe36a'), size: big ? 3 : 2, shape: 'circle', drag: 0.9 });
      }
      if (big) RM.Particles.spawn(this, { x: x, y: y, vx: 0, vy: 0, life: 10, max: 10, color: color || '#ffe36a', size: 16, shape: 'ring' });
      if (!block) this.sfx('ehit');
    }
    explosion(x, y, color, count, radius) { RM.Particles.explosion(this, x, y, color, count, radius); this.sfx('explode'); }

    // ---------- 瓦片 / 碰撞 ----------
    tileAt(tx, ty) {
      const st = this.stage;
      if (!st) return T.EMPTY;
      if (tx < 0 || tx >= st.cols || ty < 0 || ty >= st.rows) return T.EMPTY;
      return st.grid[ty * st.cols + tx];
    }
    solidAtPx(px, py) { return this.tileAt(Math.floor(px / 16), Math.floor(py / 16)) === T.SOLID; }
    standablePx(px, py) { const t = this.tileAt(Math.floor(px / 16), Math.floor(py / 16)); return t === T.SOLID || t === T.PLAT || t === T.SPIKE; }
    solidInRect(x, y, w, h) {
      if (w <= 0 || h <= 0) return false;
      const tx0 = Math.floor(x / 16), tx1 = Math.floor((x + w - 0.01) / 16);
      const ty0 = Math.floor(y / 16), ty1 = Math.floor((y + h - 0.01) / 16);
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        if (this.tileAt(tx, ty) === T.SOLID) return true;
      }
      return false;
    }
    // 平台穿越检测：返回平台表面 y 或 0
    platUnder(x, w, prevBottom, newBottom) {
      const rowStart = Math.max(0, Math.floor(prevBottom / 16));
      const rowEnd = Math.min(14, Math.floor(newBottom / 16));
      for (let row = rowStart; row <= rowEnd; row++) {
        const top = row * 16;
        if (top < prevBottom - 0.6 || top > newBottom + 0.01) continue;
        const tx0 = Math.floor((x + 1) / 16), tx1 = Math.floor((x + w - 2) / 16);
        for (let tx = tx0; tx <= tx1; tx++) if (this.tileAt(tx, row) === T.PLAT) return top;
      }
      return 0;
    }
    // 通用 AABB 瓦片移动：e 需要有 x,y,w,h；返回 {hitX, hitY, onGround}
    moveBody(e, dx, dy, opts) {
      opts = opts || {};
      let hitX = false, hitY = false;
      const sh = opts.shrink || 0;
      e.x += dx;
      if (this.solidInRect(e.x, e.y + sh, e.w, e.h - sh * 2)) {
        const step = dx > 0 ? 1 : -1;
        let guard = 0;
        while (this.solidInRect(e.x, e.y + sh, e.w, e.h - sh * 2) && guard++ < 40) e.x -= step;
        hitX = true;
      }
      const prevBottom = e.y + e.h;
      e.y += dy;
      if (dy >= 0) {
        if (this.solidInRect(e.x, e.y, e.w, e.h)) {
          // 贴到脚下方最近实心瓦片的顶面（精确吸附，避免抖动）
          const row = Math.floor((e.y + e.h - 0.01) / 16);
          e.y = row * 16 - e.h;
          let guard = 0;
          while (this.solidInRect(e.x, e.y, e.w, e.h) && guard++ < 40) e.y -= 1;
          hitY = true; e.onGround = true;
        } else {
          let plat = 0;
          if (!opts.noPlat && !opts.dropPlat) plat = this.platUnder(e.x, e.w, prevBottom, e.y + e.h);
          if (plat) { e.y = plat - e.h; hitY = true; e.onGround = true; }
          else e.onGround = false;
        }
      } else {
        if (this.solidInRect(e.x, e.y, e.w, e.h)) {
          // 头顶撞到实心瓦片底面
          const row = Math.floor(e.y / 16);
          e.y = (row + 1) * 16;
          let guard = 0;
          while (this.solidInRect(e.x, e.y, e.w, e.h) && guard++ < 40) e.y += 1;
          hitY = true;
        }
        e.onGround = false;
      }
      return { hitX: hitX, hitY: hitY, onGround: !!e.onGround };
    }

    // ---------- 战斗辅助 ----------
    aoeDamage(cx, cy, r, dmg, weapon, exclude) {
      const self = this;
      const hit = function (t) {
        if (!t || t === exclude || t.dead) return;
        const tx = t.x + t.w / 2, ty = t.y + t.h / 2;
        if (Math.hypot(tx - cx, ty - cy) <= r + Math.max(t.w, t.h) * 0.3) t.hurt(dmg, weapon, self);
      };
      for (let i = 0; i < this.enemies.length; i++) if (this.enemies[i].active) hit(this.enemies[i]);
      if (this.boss) hit(this.boss);
    }
    enemyExplode(cx, cy, r, dmg) {
      RM.Particles.explosion(this, cx, cy, '#ff9a5c', 8, r);
      this.sfx('explode');
      this.shake(2, 6);
      const p = this.player;
      if (!p.dead) {
        const px = RM.clamp(cx, p.x, p.x + p.w), py = RM.clamp(cy, p.y, p.y + p.h);
        if (Math.hypot(cx - px, cy - py) <= r) this.damagePlayer(dmg, cx);
      }
    }
    findNearestTarget(x, y, shot) {
      let best = null, bestD = 1e9;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.dead || !e.active) continue;
        if (e.x < this.cam.x - 56 || e.x > this.cam.x + W + 56) continue;
        const d = Math.hypot(e.x + e.w / 2 - x, e.y + e.h / 2 - y);
        if (d < bestD) { bestD = d; best = { ref: e, cx: e.x + e.w / 2, cy: e.y + e.h / 2 }; }
      }
      if (this.boss && this.boss.hittable()) {
        const b = this.boss;
        const d = Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y);
        if (d < bestD) { bestD = d; best = { ref: b, cx: b.x + b.w / 2, cy: b.y + b.h / 2 }; }
      }
      return best;
    }
    noEnergy(isLimit) {
      if (this.noEnergyT <= 0) { this.sfx('ping'); this.noEnergyT = 24; }
    }
    rainAttack() {
      this.rainT = 96;
      this.sfx('rain');
      const self = this;
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.active && !e.dead) e.hurt(4, 'rain', self);
      }
      if (this.boss) this.boss.hurt(4, 'rain', self);
      // 冲刷掉敌方弹幕
      for (let i = 0; i < this.shots.length; i++) {
        const s = this.shots[i];
        if (s.owner === 'enemy' && !s.dead) {
          s.dead = true;
          RM.Particles.spawn(this, { x: s.x + s.w / 2, y: s.y + s.h / 2, vx: 0, vy: 1.2, life: 12, max: 12, color: '#9fe8ff', size: 2, shape: 'circle' });
        }
      }
      this.addFloat(this.player.x + 6, this.player.y - 8, '雨水冲洗!', '#9fe8ff');
    }
    flashAttack() {
      this.enemyFreeze = 200;
      this.screenFlash = 0.95;
      this.sfx('flash');
      if (this.boss) this.boss.hurt(4, 'flash', this);
      this.addFloat(this.player.x + 6, this.player.y - 8, '闪光停止!', '#ffe36a');
    }
    damagePlayer(dmg, srcX) {
      const p = this.player;
      if (p.dead || p.invuln > 0 || this.state !== 'playing') return false;
      if (this.boss && this.boss.dead) return false; // 首领爆炸演出期间不再受伤
      const armored = !!(p.char && p.char.armor);
      if (armored && dmg > 1) dmg -= 1;                 // 超级装甲：受到的伤害 -1
      p.hp -= dmg;
      p.invuln = 80; p.hurtT = 18; p.flashHit = 8;
      p.chargeT = 0; p.chargeLevel = 0;
      if (p.state === 'slide') {
        p.state = 'normal'; p.h = 22; p.y -= 10;
        if (this.solidInRect(p.x + 1, p.y, p.w - 2, 22)) { p.y += 10; p.h = 12; p.state = 'slide'; p.slideT = 2; }
      } else if (p.state === 'ladder') { p.state = 'normal'; p.h = 22; }
      if (armored) {
        // 超级霸体：不进入击退硬直，只短暂无敌并原地稳住
        p.hurtT = 0; p.knockDir = 0; p.vx = 0;
        this.sfx('hurt'); this.shake(4, 10); this.hitPause(2);
      } else {
        const dir = (p.x + p.w / 2) < srcX ? -1 : 1;
        p.knockDir = dir; p.vx = dir * 1.3; p.vy = -2.2; p.onGround = false;
        this.sfx('hurt'); this.shake(4, 10); this.hitPause(3);
      }
      if (p.hp <= 0) { p.hp = 0; this.killPlayer('damage'); }
      return true;
    }
    // 杰洛光刃近战判定：命中敌人 / 首领，并可抵消敌方弹幕
    updateMelee() {
      const p = this.player; if (!p.slashHit) p.slashHit = new Set();
      const hb = p.meleeBox();
      const self = this;
      const hit = function (t) {
        if (!t || t.dead || p.slashHit.has(t)) return;
        if (t === self.boss && !self.boss.hittable()) return;
        if (!RM.aabb(hb, t)) return;
        p.slashHit.add(t);
        if (t.blocksShot && t.blocksShot()) {
          self.hitFx(t.x + t.w / 2, t.y + t.h / 2, '#cfe8ff', false, true);
          self.sfx('ping');
          return;
        }
        t.hurt(3, 'buster', self);
        self.hitFx(t.x + t.w / 2, t.y + t.h / 2, '#b8ff8a', false);
        self.hitPause(2); self.shake(2, 4);
      };
      for (let i = 0; i < this.enemies.length; i++) { const e = this.enemies[i]; if (e.active) hit(e); }
      if (this.boss) hit(this.boss);
      // 斩击抵消弹幕
      for (let i = 0; i < this.shots.length; i++) {
        const s = this.shots[i];
        if (s.dead || s.owner !== 'enemy') continue;
        if (RM.aabb(hb, { x: s.x, y: s.y, w: s.w, h: s.h })) {
          s.dead = true;
          self.hitFx(s.x + s.w / 2, s.y + s.h / 2, '#d8ffb0', false, true);
          for (let k = 0; k < 3; k++) RM.Particles.spawn(self, { x: s.x + s.w / 2, y: s.y + s.h / 2, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 10, max: 10, color: '#b8ff8a', size: 2, shape: 'circle' });
        }
      }
    }
    killPlayer(cause) {
      const p = this.player;
      if (p.dead) return;
      p.dead = true; p.hp = 0; p.deathTimer = 0;
      this.deathT = 0; this.deathCause = cause || 'damage';
      p.state = 'normal'; p.h = 22; p.chargeT = 0; p.chargeLevel = 0; p.barrierT = 0; p.hurtT = 0;
      this.enemyFreeze = 0; this.rainT = 0;
      for (let i = 0; i < this.shots.length; i++) if (this.shots[i].owner === 'enemy') this.shots[i].dead = true;
      this.sfx('death');
      const cx = p.x + p.w / 2, cy = Math.min(p.y + p.h / 2, 224);
      RM.Particles.explosion(this, cx, cy, '#5b9bff', 16, 22);
      RM.Particles.spawn(this, { x: cx, y: cy, vx: 0, vy: 0, life: 18, max: 18, color: '#ffffff', size: 44, shape: 'ring' });
      this.shake(4, 12);
    }
    checkSpikes() {
      const p = this.player;
      if (p.invuln > 0 || p.dead) return;
      const x0 = Math.floor((p.x + 2) / 16), x1 = Math.floor((p.x + p.w - 3) / 16);
      const y0 = Math.floor((p.y + p.h * 0.35) / 16), y1 = Math.floor((p.y + p.h - 1) / 16);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        if (this.tileAt(tx, ty) === T.SPIKE) { this.killPlayer('spike'); return; }
      }
    }
    spawnPickup(kind, cx, cy) { this.pickups.push(new RM.Pickup(kind, cx, cy)); }
    collectPickup(pk) {
      if (pk.dead) return;
      pk.dead = true;
      const p = this.player;
      if (pk.kind === 'small') {
        p.hp = Math.min(p.maxHp, p.hp + 4);
        this.addFloat(pk.x + 6, pk.y - 2, '+4', '#8fffb8');
        this.sfx('item');
      } else if (pk.kind === 'big') {
        p.hp = Math.min(p.maxHp, p.hp + 10);
        this.addFloat(pk.x + 6, pk.y - 2, '+10', '#8fffb8');
        this.sfx('item');
      } else if (pk.kind === 'weapon') {
        const owned = this.progress.weapons || [];
        for (let i = 0; i < owned.length; i++) p.energy[owned[i]] = Math.min(28, (p.energy[owned[i]] || 0) + 10);
        this.addFloat(pk.x + 6, pk.y - 2, '武器能量+10', '#ffe36a');
        this.sfx('item');
      } else if (pk.kind === 'life') {
        this.lives++;
        this.addFloat(pk.x + 6, pk.y - 2, '1UP', '#8fe8ff');
        this.sfx('oneup');
      }
    }

    // ==================== 主循环 tick ====================
    tick() {
      this.time += 1 / 60; this.tickN++;
      if (this.inp.pressed('mute')) this.toggleMute();
      if (this.charToast > 0) this.charToast--;
      switch (this.state) {
        case 'title': this.tickTitle(); break;
        case 'help': this.tickHelp(); break;
        case 'chars': this.tickChars(); break;
        case 'select': this.tickSelect(); break;
        case 'intro': this.tickIntro(); break;
        case 'playing': this.tickPlaying(); break;
        case 'paused': this.tickPaused(); break;
        case 'weaponget': this.tickWeaponGet(); break;
        case 'gameover': this.tickGameOver(); break;
        case 'ending': this.tickEnding(); break;
        default: break;
      }
      this.menuT++;
    }
    toggleMute() {
      RM.Audio.toggleMute();
      this.refreshTitleItems();
      this.sfx('menu');
    }

    // ---------- 标题 ----------
    tickTitle() {
      this.refreshTitleItems();
      const n = this.titleItems.length;
      if (this.inp.pressed('up')) { this.titleCursor = (this.titleCursor - 1 + n) % n; this.sfx('menu'); }
      if (this.inp.pressed('down')) { this.titleCursor = (this.titleCursor + 1) % n; this.sfx('menu'); }
      if (this.inp.confirm()) {
        const it = this.titleItems[this.titleCursor];
        if (!it) return;
        if (it.id === 'new') {
          this.progress = { defeated: [], weapons: [], wily: false };
          this.lives = 3;
          this.saveGame();
          this.player.weapon = 'buster';
          this.player.refillWeapons();
          this.sfx('select');
          this.gotoSelect();
        } else if (it.id === 'continue') {
          const s = this.saved;
          if (s) this.progress = { defeated: s.defeated.slice(), weapons: s.weapons.slice(), wily: !!s.wily };
          this.lives = 3;
          this.player.weapon = 'buster';
          this.player.refillWeapons();
          this.sfx('select');
          this.gotoSelect();
        } else if (it.id === 'char') {
          this.openChars('title');
        } else if (it.id === 'help') {
          this.state = 'help'; this.sfx('select');
        } else if (it.id === 'sound') {
          this.toggleMute();
        }
      }
    }
    tickHelp() {
      if (this.inp.confirm() || this.inp.pressed('pause')) {
        this.state = 'title'; this.titleCursor = 0; this.refreshTitleItems(); this.sfx('back');
      }
    }

    // ---------- 角色选择 ----------
    openChars(prev) {
      this.charsPrev = prev || 'title';
      const i = RM.CHAR_ORDER.indexOf(this.charId);
      this.charCursor = i < 0 ? 0 : i;
      this.state = 'chars';
      this.sfx('select');
    }
    setCharacter(id) {
      if (!RM.CHAR_DEFS[id]) return;
      this.charId = id;
      this.player.applyCharacter(id);
      this.player.weapon = 'buster';
      this.player.chargeT = 0; this.player.chargeLevel = 0;
      if (this.hasSave) this.saveGame();
    }
    cycleCharacter() {
      const i = RM.CHAR_ORDER.indexOf(this.charId);
      const next = RM.CHAR_ORDER[(i + 1) % RM.CHAR_ORDER.length];
      this.setCharacter(next);
      this.charToast = 110;
      this.sfx('select');
    }
    tickChars() {
      if (this.inp.pressed('left') || this.inp.pressed('up')) { this.charCursor = (this.charCursor + RM.CHAR_ORDER.length - 1) % RM.CHAR_ORDER.length; this.sfx('menu'); }
      if (this.inp.pressed('right') || this.inp.pressed('down')) { this.charCursor = (this.charCursor + 1) % RM.CHAR_ORDER.length; this.sfx('menu'); }
      if (this.inp.confirm() || this.inp.pressed('start')) {
        this.setCharacter(RM.CHAR_ORDER[this.charCursor]);
        this.sfx('select');
        if (this.charsPrev === 'select') { this.state = 'select'; }
        else { this.state = 'title'; this.titleCursor = 0; this.refreshTitleItems(); }
        return;
      }
      if (this.inp.pressed('pause') || this.inp.pressed('reset')) {
        this.sfx('back');
        if (this.charsPrev === 'select') this.state = 'select';
        else { this.state = 'title'; this.titleCursor = 0; this.refreshTitleItems(); }
      }
    }

    // ---------- 关卡选择 ----------
    gotoSelect() {
      this.state = 'select';
      this.player.applyCharacter(this.charId);
      this.player.weapon = 'buster';
      const unlocked = this.progress.defeated.length >= RM.Stages.STAGES.length;
      const maxIdx = unlocked ? 8 : 7;
      if (this.selectCursor > maxIdx) this.selectCursor = 0;
      this.lastGrid = Math.min(this.selectCursor, 7);
      RM.Audio.playMusic('select');
    }
    tickSelect() {
      const unlocked = this.progress.defeated.length >= RM.Stages.STAGES.length;
      const maxIdx = unlocked ? 8 : 7;
      if (this.inp.pressed('char')) this.cycleCharacter();
      let c = this.selectCursor;
      if (this.inp.pressed('left')) { if (c < 8) { const col = c % 4; if (col > 0) c = c - 1; } else c = 4; this.sfx('menu'); }
      if (this.inp.pressed('right')) { if (c < 8) { const col = c % 4; if (col < 3) c = c + 1; } this.sfx('menu'); }
      if (this.inp.pressed('up')) {
        if (c === 8) c = 4;
        else if (c >= 4) c = c - 4;
        this.sfx('menu');
      }
      if (this.inp.pressed('down')) {
        if (c < 4) c = c + 4;
        else if (c < 8) { if (unlocked) c = 8; }
        this.sfx('menu');
      }
      c = RM.clamp(c, 0, maxIdx);
      this.selectCursor = c;
      if (c < 8) this.lastGrid = c;

      if (this.inp.confirm()) {
        const def = c === 8 ? RM.Stages.FINAL_STAGE : RM.Stages.STAGES[c];
        this.sfx('select');
        this.startStage(def);
      }
    }

    // ---------- 关卡开始 ----------
    startStage(def) {
      this.currentDef = def;
      this.stage = RM.Stages.create(def);
      this.final = def.id === 'fortress';
      this.fortressQueue = this.final ? def.bossRush.concat([def.finalBoss]) : [];
      this.bossIndex = 0;
      this.cam.x = 0; this.locked = false; this.arenaCleared = false;
      this.boss = null; this.pendingBoss = null; this.bossBanner = null;
      this.enemies = []; this.shots = []; this.pickups = []; this.particles = []; this.floats = [];
      this.enemyFreeze = 0; this.rainT = 0; this.screenFlash = 0;
      this.shakeT = 0; this.shakeMag = 0; this.hitstop = 0; this.weaponToast = 0; this.noEnergyT = 0;
      this.respawnPoint = { x: this.stage.checkpoint.x, y: this.stage.checkpoint.y };
      this.cpReached = false;
      this.rebuildEntities();
      this.player.applyCharacter(this.charId);
      this.player.reset(this.stage.start.x, this.stage.start.y);
      this.player.weapon = 'buster'; this.player.chargeT = 0; this.player.chargeLevel = 0;
      this.player.refillAll();
      if (this.lives < 1) this.lives = 3;
      this.introT = 125;
      this.state = 'intro';
      RM.Audio.stopMusic();
    }
    rebuildEntities() {
      this.enemies = []; this.pickups = [];
      const sp = this.stage.spawns;
      for (let i = 0; i < sp.length; i++) {
        const s = sp[i];
        if (s.type === 'item') this.pickups.push(new RM.Pickup(s.kind, s.tx * 16 + 8, s.ty * 16 + 8));
        else {
          const e = RM.makeEnemy(this, s.type, s.tx, s.ty, s.opts || {});
          if (e) this.enemies.push(e);
        }
      }
    }
    tickIntro() {
      const skip = this.introT < 105 && (this.inp.pressed('start') || this.inp.pressed('confirm') || this.inp.pressed('jump') || this.inp.pressed('shoot'));
      this.introT--;
      if (this.introT <= 0 || skip) {
        this.state = 'playing';
        RM.Audio.playMusic(this.currentDef.track);
      }
    }

    // ==================== 游戏中 ====================
    tickPlaying() {
      const inp = this.inp, p = this.player;
      if (this.shakeT > 0) this.shakeT--;
      if (this.screenFlash > 0) { this.screenFlash *= 0.86; if (this.screenFlash < 0.02) this.screenFlash = 0; }

      // 死亡演出
      if (p.dead) {
        this.deathT++;
        this.updateParticles();
        this.updateFloats();
        if (this.deathT >= 96) this.handleDeathEnd();
        return;
      }
      if (this.enemyFreeze > 0) this.enemyFreeze--;
      if (this.rainT > 0) this.rainT--;
      if (this.weaponToast > 0) this.weaponToast--;
      if (this.noEnergyT > 0) this.noEnergyT--;
      if (this.bossBanner) { this.bossBanner.t--; if (this.bossBanner.t <= 0) this.bossBanner = null; }
      if (this.hitstop > 0) { this.hitstop--; return; }

      // 暂停
      if (inp.pressed('pause') || inp.pressed('start')) {
        this.state = 'paused'; this.sfx('pause'); RM.Audio.duck(0.3); return;
      }
      // 切换武器
      if (inp.pressed('prev')) p.cycleWeapon(-1);
      if (inp.pressed('next')) p.cycleWeapon(1);
      for (let i = 1; i <= 8; i++) if (inp.pressed('slot' + i)) p.selectSlot(i - 1);

      p.update(this, inp);
      if (p.dead) return;
      if (p.slashT > 0 && p.weapon === 'buster' && p.char.saber) this.updateMelee();
      this.checkSpikes();
      if (p.dead) return;

      this.updateCamera();
      this.updateEnemies();

      if (this.boss) this.boss.update(this);
      else if (this.pendingBoss) {
        this.pendingBoss.delay--;
        if (this.pendingBoss.delay <= 0) { const id = this.pendingBoss.id; this.pendingBoss = null; this.spawnBoss(id); }
      }
      // 首领接触伤害
      if (this.boss && this.boss.hittable() && !p.dead) {
        const pb = { x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 4 };
        if (RM.aabb(pb, { x: this.boss.x + 2, y: this.boss.y + 2, w: this.boss.w - 4, h: this.boss.h - 4 })) {
          this.damagePlayer(this.boss.contact, this.boss.x + this.boss.w / 2);
        }
      }
      if (p.dead) return;

      this.updateShots();
      if (p.dead) return;
      this.updatePickups();
      this.updateParticles();
      this.updateFloats();

      if (this.enemies.some(function (e) { return e.dead; })) this.enemies = this.enemies.filter(function (e) { return !e.dead; });
      if (this.shots.some(function (s) { return s.dead; })) this.shots = this.shots.filter(function (s) { return !s.dead; });
      if (this.pickups.some(function (k) { return k.dead; })) this.pickups = this.pickups.filter(function (k) { return !k.dead; });

      // 雨水冲洗的雨点视觉
      if (this.rainT > 0 && this.rainT % 1 === 0) {
        for (let i = 0; i < 2; i++) {
          RM.Particles.spawn(this, { x: this.cam.x + 8 + Math.random() * (W - 16), y: 12 + Math.random() * 16, vx: -0.35, vy: 4.2 + Math.random() * 1.8, life: 30, max: 30, color: i % 2 ? '#9fe8ff' : '#d6f5ff', size: 2, shape: 'rect' });
        }
      }
    }

    updateCamera() {
      const p = this.player, st = this.stage;
      if (this.locked) { this.cam.x = st.arenaX; return; }
      const target = RM.clamp(p.x + p.w / 2 - 104, 0, st.arenaX);
      const d = target - this.cam.x;
      this.cam.x += RM.clamp(d, -5, 5);
      if (Math.abs(target - this.cam.x) < 0.6) this.cam.x = target;
      this.cam.x = RM.clamp(this.cam.x, 0, st.arenaX);
      // 检查点
      const cp = st.checkpoint;
      if (p.x >= cp.x && this.respawnPoint.x < cp.x) {
        this.respawnPoint = { x: cp.x, y: cp.y };
        this.addFloat(cp.x + 10, 168, 'CHECKPOINT', '#9fe8ff');
        this.sfx('item');
      }
      // 进入首领房间
      if (p.x >= st.arenaX + 104 && !this.arenaCleared) this.enterArena();
    }

    updateEnemies() {
      const p = this.player;
      if (p.dead) return;
      const pb = { x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 4 };
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.dead) continue;
        e.update(this);
        if (e.dead || !e.active) continue;
        if (RM.aabb(pb, { x: e.x + 1, y: e.y + 1, w: e.w - 2, h: e.h - 2 })) {
          this.damagePlayer(e.contact, e.x + e.w / 2);
          if (p.dead) return;
        }
      }
    }

    updateShots() {
      const shots = this.shots, p = this.player;
      for (let i = 0; i < shots.length; i++) {
        const s = shots[i];
        if (s.dead) continue;
        if (s.owner === 'enemy' && this.enemyFreeze > 0) continue;
        s.update(this);
      }
      // 玩家子弹 → 敌人 / 首领
      for (let i = 0; i < shots.length; i++) {
        const s = shots[i];
        if (s.dead || s.owner !== 'player') continue;
        const box = { x: s.x, y: s.y, w: s.w, h: s.h };
        for (let j = 0; j < this.enemies.length && !s.dead; j++) {
          const e = this.enemies[j];
          if (e.dead || !e.active) continue;
          if (RM.aabb(box, e)) s.onTarget(this, e);
        }
        if (this.boss && this.boss.hittable() && !s.dead && RM.aabb(box, { x: this.boss.x + 2, y: this.boss.y + 2, w: this.boss.w - 4, h: this.boss.h - 4 })) {
          s.onTarget(this, this.boss);
        }
      }
      // 敌弹 → 玩家 / 护盾
      for (let i = 0; i < shots.length; i++) {
        const s = shots[i];
        if (s.dead || s.owner !== 'enemy') continue;
        const scx = s.x + s.w / 2, scy = s.y + s.h / 2;
        if (p.barrierT > 0 && !p.dead) {
          const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
          if (Math.hypot(scx - pcx, scy - pcy) < 31) {
            s.dead = true;
            this.hitFx(scx, scy, '#bfe9ff', false, true);
            this.sfx('ping');
            continue;
          }
        }
        if (!p.dead && RM.aabb({ x: s.x + 1, y: s.y + 1, w: Math.max(1, s.w - 2), h: Math.max(1, s.h - 2) }, { x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 4 })) {
          const k = s.kind, dmg = s.dmg || 2;
          s.dead = true;
          if (k === 'ebomb' || k === 'esun' || k === 'edrill' || k === 'edust') {
            this.enemyExplode(scx, scy, k === 'edrill' ? 22 : 16, k === 'edrill' ? 3 : dmg);
          }
          this.damagePlayer(dmg, scx);
          if (p.dead) return;
        }
      }
    }

    updatePickups() {
      const list = this.pickups, p = this.player;
      for (let i = 0; i < list.length; i++) {
        const pk = list[i];
        if (pk.dead) continue;
        pk.update(this);
        if (!pk.dead && !p.dead && RM.aabb(pk, { x: p.x, y: p.y, w: p.w, h: p.h })) this.collectPickup(pk);
      }
    }
    updateParticles() { RM.Particles.update(this); }
    updateFloats() {
      for (let i = this.floats.length - 1; i >= 0; i--) {
        const f = this.floats[i];
        f.y -= 0.35; f.life--;
        if (f.life <= 0) this.floats.splice(i, 1);
      }
    }

    // ==================== 首领房间 ====================
    enterArena() {
      const st = this.stage;
      this.locked = true; this.cam.x = st.arenaX;
      this.sfx('door'); this.shake(3, 8);
      let id;
      if (this.final) { this.bossIndex = 0; id = this.fortressQueue[0]; }
      else id = this.currentDef.boss;
      this.spawnBoss(id);
    }
    spawnBoss(id) {
      const b = RM.createBoss(this, id);
      if (!b) return;
      b.x = this.cam.x + W - 74 - b.w;
      b.y = (id === 'wily') ? 64 : (208 - b.h);
      b.state = 'intro'; b.introT = (id === 'wily' ? 96 : 72); b.active = false; b.t = 0;
      this.boss = b; this.arenaCleared = false;
      this.bossBanner = { name: b.name, cn: b.cn, t: 112, max: 112 };
      this.sfx('teleport');
      RM.Particles.spawn(this, { x: b.x + b.w / 2, y: b.y + b.h / 2, vx: 0, vy: 0, life: 18, max: 18, color: '#9fe8ff', size: 34, shape: 'ring' });
      RM.Audio.playMusic(id === 'wily' ? 'wily' : 'boss');
    }
    onBossFightStart(b) { /* 入场结束 */ }
    onBossDying(b) {
      this.enemyFreeze = 0; this.rainT = 0;
      for (let i = 0; i < this.shots.length; i++) if (this.shots[i].owner === 'enemy') this.shots[i].dead = true;
    }
    onBossDefeated(boss) {
      const id = boss.id;
      this.arenaCleared = true;
      if (this.final && this.bossIndex < this.fortressQueue.length - 1) {
        this.bossIndex++;
        const next = this.fortressQueue[this.bossIndex];
        this.boss = null; this.bossBanner = null;
        this.player.refillAll();
        this.player.invuln = Math.max(this.player.invuln, 70);
        this.shots = [];
        if (next === 'wily') {
          this.pendingBoss = { id: next, delay: 56 };
          this.addFloat(this.player.x + 6, this.player.y - 6, '最终决战！', '#ff8a8a');
        } else {
          this.pendingBoss = { id: next, delay: 72 };
          this.bossBanner = { name: 'NEXT BOSS', cn: '下一位挑战者', t: 72, max: 72 };
        }
        return;
      }
      if (id === 'wily') {
        this.progress.wily = true;
        this.saveGame();
        this.state = 'ending'; this.endingPage = 0; this.endingT = 0;
        this.shots = []; this.boss = null; this.bossBanner = null;
        RM.Audio.stopMusic(); RM.Audio.playMusic('ending');
        return;
      }
      // 普通关卡胜利：获得武器
      const wid = RM.BOSS_WEAPON[id];
      if (this.progress.defeated.indexOf(id) < 0) this.progress.defeated.push(id);
      if (wid) {
        if (this.progress.weapons.indexOf(wid) < 0) this.progress.weapons.push(wid);
        this.progress.weapons.sort(function (a, b) { return RM.WEAPON_ORDER.indexOf(a) - RM.WEAPON_ORDER.indexOf(b); });
        this.player.energy[wid] = 28;
      }
      this.player.refillAll();
      this.saveGame();
      this.weaponGet = wid || null;
      if (wid) { this.player.weapon = wid; this.player.chargeT = 0; this.player.chargeLevel = 0; }
      this.weapT = 0; this.state = 'weaponget';
      this.shots = []; this.boss = null; this.pendingBoss = null; this.bossBanner = null;
      RM.Audio.stopMusic();
      this.sfx('weapon');
    }

    // ==================== 死亡 / 重生 ====================
    handleDeathEnd() {
      this.lives--;
      if (this.lives <= 0) {
        this.lives = 0;
        this.state = 'gameover'; this.goCursor = 0;
        RM.Audio.stopMusic();
      } else {
        this.respawn();
      }
    }
    respawn() {
      this.state = 'playing';
      if (this.locked) this.respawnInArena(); else this.respawnAtCheckpoint();
    }
    respawnAtCheckpoint() {
      const p = this.player, cp = this.respawnPoint, st = this.stage;
      this.shots = []; this.particles = []; this.floats = [];
      this.boss = null; this.pendingBoss = null; this.bossBanner = null;
      this.enemyFreeze = 0; this.rainT = 0; this.screenFlash = 0; this.hitstop = 0;
      this.locked = false; this.arenaCleared = false;
      this.rebuildEntities();
      p.reset(cp.x, cp.y);
      p.hp = p.maxHp; p.refillWeapons(); p.invuln = 110;
      if (!p.isOwned(p.weapon)) p.weapon = 'buster';
      this.cam.x = RM.clamp(cp.x - 104, 0, st.arenaX);
      this.deathT = 0; this.state = 'playing';
      RM.Audio.playMusic(this.currentDef.track);
      RM.Audio.duck(0.9);
    }
    respawnInArena() {
      const p = this.player, st = this.stage;
      this.shots = []; this.particles = []; this.floats = [];
      this.boss = null; this.bossBanner = null; this.pendingBoss = null;
      this.enemies = []; this.pickups = [];
      this.enemyFreeze = 0; this.rainT = 0; this.screenFlash = 0; this.hitstop = 0;
      this.locked = true; this.arenaCleared = false; this.cam.x = st.arenaX;
      p.reset(st.arenaX + 22, 208 - 22);
      p.hp = p.maxHp; p.refillWeapons(); p.invuln = 110;
      if (!p.isOwned(p.weapon)) p.weapon = 'buster';
      if (this.final) this.bossIndex = 0;
      const id = this.final ? this.fortressQueue[0] : this.currentDef.boss;
      this.pendingBoss = { id: id, delay: 34 };
      this.deathT = 0; this.state = 'playing';
      RM.Audio.playMusic(id === 'wily' ? 'wily' : 'boss');
      RM.Audio.duck(0.9);
    }

    // ==================== 暂停 / 武器获得 / GAME OVER / 结局 ====================
    tickPaused() {
      if (this.inp.pressed('start') || this.inp.pressed('confirm') || this.inp.pressed('jump')) {
        this.state = 'playing'; this.sfx('pause'); RM.Audio.duck(0.9);
      } else if (this.inp.pressed('pause') || this.inp.pressed('reset')) {
        this.state = 'select'; this.sfx('back'); RM.Audio.duck(0.9); RM.Audio.playMusic('select');
      }
    }
    tickWeaponGet() {
      this.weapT++;
      if (this.weapT > 40 && (this.inp.confirm() || this.inp.pressed('start')) && this.weapT > 60) {
        this.sfx('select');
        this.gotoSelect();
      } else if (this.weapT > 600) {
        this.gotoSelect();
      }
    }
    tickGameOver() {
      if (this.inp.pressed('up') || this.inp.pressed('down')) {
        this.goCursor = this.goCursor === 0 ? 1 : 0; this.sfx('menu');
      }
      if (this.inp.pressed('start') || this.inp.pressed('confirm') || this.inp.pressed('shoot') || this.inp.pressed('jump')) {
        if (this.goCursor === 0) {
          this.lives = 3; this.sfx('select');
          this.respawn();
        } else {
          this.sfx('back'); this.gotoSelect();
        }
      }
    }
    tickEnding() {
      this.endingT++;
      if (this.endingT > 30 && (this.inp.confirm() || this.inp.pressed('start'))) {
        this.sfx('select');
        this.endingPage++; this.endingT = 0;
        if (this.endingPage >= 3) this.gotoTitle();
      }
    }
    gotoTitle() {
      this.state = 'title'; this.titleCursor = 0;
      this.loadSave(); this.refreshTitleItems();
      RM.Audio.playMusic('title');
      RM.Audio.duck(0.9);
    }
  }

  RM.Game = Game;
  RM.SAVE_KEY = SAVE_KEY;
})();
