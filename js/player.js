/* player.js — 洛克人（玩家）：移动、跳跃、滑铲、梯子、蓄力炮与八种特殊武器 */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};
  const T = RM.T, W = RM.W, H = RM.H;
  const Shots = RM.Shots;

  const GRAV = 0.27;
  const MAX_FALL = 5.2;
  const PH = 22;          // 站立高度
  const SH = 12;          // 滑铲高度
  const PW = 12;

  // ==================== 可选角色 ====================
  const CHAR_DEFS = RM.CHAR_DEFS = {
    rock: {
      id: 'rock', name: 'ROCKMAN', cn: '洛克人', role: '均衡型', color: '#ffd23e', accent: '#4f9bff',
      primary: 'buster', primaryName: 'BUSTER', dash: 'slide', dashSpeed: 3.2, dashTime: 34, dashLow: true,
      runSpeed: 1.6, jumpV: -5.65, doubleJumpV: -5.3, airJumps: 1, bigJumpV: -6.75, charge1: 32, charge2: 72,
      saber: false, hover: false, jetMax: 0, slam: false, airDash: true, airDashSpeed: 3.6, airDashTime: 14, armor: false,
      tagline: '经典洛克炮 · 三段蓄力 · 滑铲',
      stats: { 速度: 3, 攻击: 3, 防御: 3, 机动: 3 },
      skills: ['V 二段跳 · 空格 冲刺 · 冲刺后大跳', '蓄力洛克炮：长按 C 蓄力，松开射出', '地面滑铲：↓+V 或 空格（可穿矮道）', '可使用全部 8 种首领武器']
    },
    zero: {
      id: 'zero', name: 'ZERO', cn: '杰洛', role: '强攻型', color: '#8dff6a', accent: '#ff5a5a',
      primary: 'saber', primaryName: 'Z-SABER', dash: 'dash', dashSpeed: 4.0, dashTime: 24, dashLow: false,
      runSpeed: 1.7, jumpV: -5.65, doubleJumpV: -5.35, airJumps: 1, bigJumpV: -6.65, charge1: 38, charge2: 0,
      saber: true, hover: false, jetMax: 0, slam: false, airDash: true, airDashSpeed: 3.6, airDashTime: 13, armor: false,
      tagline: '光刃斩击 · 近战消弹 · 高速冲刺',
      stats: { 速度: 4, 攻击: 5, 防御: 2, 机动: 4 },
      skills: ['V 二段跳 · 空格 冲刺 · 冲刺后大跳', '光刃斩：C 近战斩击（3 伤害，可消弹）', '蓄力光刃波：长按 C 蓄力，松开射出', '地面冲刺：↓+V 或 空格（高速带残影）']
    },
    jet: {
      id: 'jet', name: 'JET ARMOR', cn: '飞行装甲', role: '机动型', color: '#6fe4ff', accent: '#56c8ff',
      primary: 'buster', primaryName: 'JET BUSTER', dash: 'slide', dashSpeed: 3.3, dashTime: 34, dashLow: true,
      runSpeed: 1.65, jumpV: -5.7, doubleJumpV: -4.9, airJumps: 1, bigJumpV: -6.6, charge1: 28, charge2: 62,
      saber: false, hover: true, jetMax: 70, slam: false, airDash: true, airDashSpeed: 3.7, airDashTime: 18, armor: false,
      tagline: '喷射悬浮 · 空中冲刺 · 蓄力射击',
      stats: { 速度: 3, 攻击: 3, 防御: 2, 机动: 5 },
      skills: ['V 二段跳 · 空格 冲刺 · 冲刺后大跳', '喷射悬浮：空中长按 V 缓降（耗燃料）', '地面滑铲：↓+V 或 空格', '空中冲刺 空格（每次腾空一次）']
    },
    super: {
      id: 'super', name: 'SUPER ARMOR', cn: '超级装甲', role: '重装型', color: '#ffb347', accent: '#ffd23e',
      primary: 'buster', primaryName: 'SUPER BUSTER', dash: 'slide', dashSpeed: 2.9, dashTime: 28, dashLow: true,
      runSpeed: 1.52, jumpV: -5.5, doubleJumpV: -5.2, airJumps: 1, bigJumpV: -6.85, charge1: 26, charge2: 58,
      saber: false, hover: false, jetMax: 0, slam: true, airDash: true, airDashSpeed: 3.3, airDashTime: 13, armor: true,
      tagline: '霸体减伤 · 空中砸地 · 快速蓄力',
      stats: { 速度: 2, 攻击: 4, 防御: 5, 机动: 2 },
      skills: ['V 二段跳 · 空格 冲刺 · 冲刺后大跳', '超级霸体：受伤 -1 且不会被打退', '空中砸地：空中 ↓+V 落地冲击波', '地面滑铲：↓+V 或 空格']
    }
  };
  const CHAR_ORDER = RM.CHAR_ORDER = ['rock', 'zero', 'jet', 'super'];

  class Player {
    constructor(game) {
      this.game = game;
      this.w = PW; this.h = PH;
      this.x = 0; this.y = 0;
      this.vx = 0; this.vy = 0; this.dir = 1;
      this.onGround = false; this.state = 'normal';
      this.hp = 28; this.maxHp = 28;
      this.invuln = 0; this.hurtT = 0; this.knockDir = 0; this.flashHit = 0;
      this.slideT = 0; this.dropT = 0; this.jumpCut = false;
      this.chargeT = 0; this.chargeLevel = 0; this.muzzle = 0;
      this.weapon = 'buster';
      this.energy = {};
      this.barrierT = 0; this.barrierAngle = 0; this.barrierTick = 0; this._barrierCd = new Map();
      this.dead = false; this.deathTimer = 0;
      this.animT = 0; this.climbPhase = 0;
      // 角色能力状态
      this.charId = 'rock'; this.char = CHAR_DEFS.rock;
      this.airJumpsLeft = 1; this.airDashLeft = 0; this.slamLeft = 0;
      this.jetFuel = 0; this.jetActive = false; this.djFlash = 0;
      this.slashT = 0; this.slashCD = 0; this.slashAlt = 0; this.slashHit = null;
      this.slamHit = null; this.slamT = 0; this.airDashT = 0; this.hurtT = 0;
      this.djBuffer = 0; this.jumpBoostT = 0; this.bigFlash = 0;
      this.applyCharacter(game.charId || 'rock');
    }

    // 切换角色：载入该角色的能力参数并刷新空中状态
    applyCharacter(id) {
      const def = CHAR_DEFS[id] || CHAR_DEFS.rock;
      this.charId = def.id; this.char = def;
      this.w = PW; this.h = PH;
      this.airJumpsLeft = def.airJumps; this.airDashLeft = def.airDash ? 1 : 0; this.slamLeft = def.slam ? 1 : 0;
      this.jetFuel = def.jetMax || 0; this.jetActive = false; this.djFlash = 0;
      this.slashT = 0; this.slashCD = 0; this.slashAlt = 0; this.slashHit = null;
      this.slamHit = null; this.slamT = 0; this.airDashT = 0;
      this.djBuffer = 0; this.jumpBoostT = 0; this.bigFlash = 0;
      this.state = 'normal';
      this.chargeT = 0; this.chargeLevel = 0;
    }

    reset(x, y) {
      this.applyCharacter(this.game.charId || this.charId || 'rock');
      this.x = x; this.y = y; this.w = PW; this.h = PH;
      this.vx = 0; this.vy = 0; this.dir = 1; this.onGround = false; this.state = 'normal';
      this.hurtT = 0; this.knockDir = 0; this.flashHit = 0; this.invuln = 0;
      this.slideT = 0; this.dropT = 0; this.chargeT = 0; this.chargeLevel = 0; this.muzzle = 0;
      this.barrierT = 0; this.barrierAngle = 0; this.barrierTick = 0; this._barrierCd = new Map();
      this.dead = false; this.deathTimer = 0; this.climbPhase = 0;
      this.airJumpsLeft = this.char.airJumps; this.airDashLeft = this.char.airDash ? 1 : 0; this.slamLeft = this.char.slam ? 1 : 0;
      this.jetFuel = this.char.jetMax || 0; this.jetActive = false; this.djFlash = 0;
      this.slashT = 0; this.slashCD = 0; this.slashAlt = 0; this.slashHit = null; this.slamHit = null;
      this.djBuffer = 0; this.jumpBoostT = 0; this.bigFlash = 0;
    }

    refillAll() {
      this.hp = this.maxHp;
      this.refillWeapons();
    }
    refillWeapons() {
      const owned = this.game.progress.weapons || [];
      this.energy = {};
      for (let i = 0; i < owned.length; i++) this.energy[owned[i]] = 28;
    }
    isOwned(id) { return id === 'buster' || (this.game.progress.weapons || []).indexOf(id) >= 0; }
    ownedList() { return ['buster'].concat(this.game.progress.weapons || []); }

    setWeapon(id) {
      if (!this.isOwned(id) || this.weapon === id) return;
      this.weapon = id;
      this.chargeT = 0; this.chargeLevel = 0;
      this.game.sfx('menu');
      this.game.weaponToast = 70;
    }
    cycleWeapon(step) {
      const list = this.ownedList();
      let i = list.indexOf(this.weapon);
      if (i < 0) i = 0;
      i = (i + step + list.length) % list.length;
      this.setWeapon(list[i]);
    }
    selectSlot(index) {
      const list = this.ownedList();
      if (index >= 0 && index < list.length) this.setWeapon(list[index]);
    }
    busterCount() {
      const arr = this.game.shots;
      let n = 0;
      for (let i = 0; i < arr.length; i++) {
        const s = arr[i];
        if (!s.dead && s.owner === 'player' && s.weapon === 'buster') n++;
      }
      return n;
    }

    // ==================== 主更新 ====================
    update(game, inp) {
      if (this.dead) { this.deathTimer++; return; }
      if (this.invuln > 0) this.invuln--;
      if (this.muzzle > 0) this.muzzle--;
      if (this.flashHit > 0) this.flashHit--;
      if (this.slashCD > 0) this.slashCD--;
      if (this.slashT > 0) this.slashT--;
      if (this.djFlash > 0) this.djFlash--;
      if (this.djBuffer > 0) this.djBuffer--;
      if (this.jumpBoostT > 0) this.jumpBoostT--;
      if (this.bigFlash > 0) this.bigFlash--;
      if (this.barrierT > 0) { this.barrierT--; this.barrierAngle += 0.065; this.barrierTick++; }
      this.animT++;
      const c = this.char;

      const left = inp.down('left'), right = inp.down('right'), up = inp.down('up'), down = inp.down('down');
      const jumpPressed = inp.pressed('jump'), jumpHeld = inp.down('jump');
      const shootPressed = inp.pressed('shoot'), shootHeld = inp.down('shoot');
      const dashPressed = inp.pressed('dash');

      // 受击硬直（被击退，失去控制）
      if (this.hurtT > 0) {
        this.hurtT--;
        this.vx = this.knockDir * (this.hurtT > 9 ? 1.3 : 0.5);
        this.vy = Math.min(this.vy + GRAV, MAX_FALL);
        const r = game.moveBody(this, this.vx, this.vy, {});
        this.onGround = r.onGround;
        if (r.hitX) this.vx = 0;
        if (r.onGround) this.vy = 0;
        this.x = RM.clamp(this.x, game.cam.x + 2, game.cam.x + W - this.w - 2);
        this.chargeT = 0; this.chargeLevel = 0;
        if (this.y > 246) game.killPlayer('pit');
        return;
      }

      if (this.state === 'ladder') { this.updateLadder(game, inp); return; }
      if (this.state === 'slide') { this.updateSlide(game, inp); return; }
      if (this.state === 'airdash') { this.updateAirDash(game, inp); return; }
      if (this.state === 'slam') { this.updateSlam(game, inp); return; }

      // 单向平台上 下+跳：下穿
      let dropThrough = false;
      if (jumpPressed && down && this.onGround) {
        const below = game.tileAt(Math.floor((this.x + this.w / 2) / 16), Math.floor((this.y + this.h + 2) / 16));
        if (below === T.PLAT) {
          this.dropT = 9; dropThrough = true; this.y += 2; this.onGround = false;
          game.sfx('land');
        }
      }
      if (jumpPressed && down && this.onGround && !dropThrough) {
        this.startSlide(game);
        return;
      }
      // 冲刺键（空格）：地面 → 滑铲 / 零式冲刺；腾空后按空格 → 空中冲刺（全员可用，每次腾空一次）
      if (dashPressed) {
        if (this.onGround) { this.startSlide(game); return; }
        if (c.airDash && this.airDashLeft > 0) { this.startAirDash(game); return; }
      }

      // 空中 ↓+V：超级装甲 → 砸地；其余角色 → 空中冲刺
      if (jumpPressed && down && !this.onGround && this.state === 'normal' && !dropThrough) {
        if (c.slam && this.slamLeft > 0) { this.startSlam(game); return; }
        if (c.airDash && this.airDashLeft > 0) { this.startAirDash(game); return; }
      }

      // 进入梯子：按上（重叠或在梯顶）；按下（站在梯子顶端，或空中抓梯）
      const inLadder = this.ladderOverlap(game);
      const onLadderBelow = down && this.onGround && game.tileAt(Math.floor((this.x + this.w / 2) / 16), Math.floor((this.y + this.h + 2) / 16)) === T.LADDER;
      const canEnter = (up && (inLadder || onLadderBelow)) || (down && (onLadderBelow || (inLadder && !this.onGround)));
      if (canEnter) {
        if (this.tryEnterLadder(game, up, down)) return;
      }

      // 水平移动（大跳后短暂加速 1.5 倍）
      const move = (right ? 1 : 0) - (left ? 1 : 0);
      const boosted = this.jumpBoostT > 0 && !this.onGround;
      if (move !== 0) { this.dir = move; this.vx = move * c.runSpeed * (boosted ? 1.5 : 1); }
      else this.vx = boosted ? this.dir * c.runSpeed * 1.15 : 0;

      // 跳跃 / 二段跳 / 冲刺后的大跳
      if (jumpPressed && !dropThrough) {
        if (this.djBuffer > 0) { this.startBigJump(game); return; }
        if (this.onGround) {
          this.vy = c.jumpV; this.onGround = false; this.jumpCut = false;
          this.airJumpsLeft = c.airJumps; this.airDashLeft = c.airDash ? 1 : 0; this.slamLeft = c.slam ? 1 : 0;
          this.jetActive = false;
          game.sfx('jump');
          game.dust(this.x + this.w / 2, this.y + this.h, 3);
        } else if (this.airJumpsLeft > 0) {
          this.airJumpsLeft--;
          this.vy = c.doubleJumpV; this.jumpCut = false; this.djFlash = 12;
          if (c.hover) { this.jetActive = true; this.jetFuel = Math.max(0, this.jetFuel - 5); }
          game.sfx(c.hover ? 'jet' : 'djump');
          this.airJumpFx(game);
        }
      }
      if (!jumpHeld && this.vy < -2.6 && !this.jumpCut) { this.vy = -2.6; this.jumpCut = true; }

      const wasGround = this.onGround;
      this.vy = Math.min(this.vy + GRAV, MAX_FALL);

      // 飞行装甲：空中长按跳跃 → 喷射悬浮（缓降）
      if (c.hover && !this.onGround && jumpHeld && !down && this.vy > 0.5 && this.jetFuel > 0) {
        this.vy = Math.min(this.vy, 0.9); this.jetActive = true; this.jetFuel--;
        if (this.animT % 2 === 0) {
          RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 9, y: this.y + this.h + 1, vx: (Math.random() - 0.5) * 0.8, vy: 1.6 + Math.random(), life: 10, max: 10, color: Math.random() < 0.5 ? '#7fe8ff' : '#ffcf6b', size: 2, shape: 'circle' });
        }
      } else if (!this.onGround) { this.jetActive = false; }

      const fallSpeed = this.vy;
      const r = game.moveBody(this, this.vx, this.vy, { dropPlat: this.dropT > 0 });
      if (this.dropT > 0) this.dropT--;
      this.onGround = r.onGround;
      if (r.onGround) {
        if (!wasGround && fallSpeed > 3.4) { game.dust(this.x + this.w / 2, this.y + this.h, 3); game.sfx('land'); }
        this.vy = 0;
        this.airJumpsLeft = c.airJumps; this.airDashLeft = c.airDash ? 1 : 0; this.slamLeft = c.slam ? 1 : 0;
        this.jetActive = false; this.jumpBoostT = 0;
      }
      if (r.hitY && this.vy < 0) this.vy = 0;
      if (c.hover && this.onGround) this.jetFuel = Math.min(c.jetMax, this.jetFuel + 2.2);

      // 相机范围内活动
      this.x = RM.clamp(this.x, game.cam.x + 2, game.cam.x + W - this.w - 2);
      if (this.y > 246) { game.killPlayer('pit'); return; }

      this.handleShoot(game, shootPressed, shootHeld);
      this.updateBarrier(game);
    }

    // 二段跳的小特效
    airJumpFx(game) {
      const c = this.char, cx = this.x + this.w / 2, cy = this.y + this.h;
      const col = c.id === 'jet' ? '#7fe8ff' : c.id === 'zero' ? '#ff8a6a' : c.id === 'super' ? '#ffb347' : '#9fe8ff';
      RM.Particles.spawn(game, { x: cx, y: cy, vx: 0, vy: 0, life: 12, max: 12, color: col, size: 17, shape: 'ring' });
      for (let i = 0; i < 6; i++) {
        RM.Particles.spawn(game, { x: cx + (Math.random() - 0.5) * 8, y: cy, vx: (Math.random() - 0.5) * 1.8, vy: 0.8 + Math.random() * 0.8, life: 12, max: 12, color: i % 2 ? col : '#ffffff', size: 2, shape: 'circle' });
      }
      game.dust(cx, cy, 2);
    }

    // ==================== 开火 / 蓄力 / 光刃 ====================
    handleShoot(game, pressed, held) {
      const isPrimary = this.weapon === 'buster';
      const c = this.char;
      if (isPrimary && c.saber) {
        // 杰洛：光刃近战斩击 + 蓄力光刃波
        if (pressed && this.slashCD <= 0) this.startSlash(game);
        if (held) {
          this.chargeT++;
          const lv = this.chargeT >= (c.charge1 || 38) ? 1 : 0;
          if (lv > this.chargeLevel) { this.chargeLevel = lv; game.sfx('charge1'); }
          if (this.chargeT % 5 === 0) {
            const cx = this.x + this.w / 2 + this.dir * 14, cy = this.y + 11;
            RM.Particles.spawn(game, { x: cx + (Math.random() - 0.5) * 8, y: cy + (Math.random() - 0.5) * 8, vx: -this.dir * 0.5, vy: -0.2, life: 10, max: 10, color: lv >= 1 ? '#b8ff8a' : '#ffe36a', size: 2, shape: 'circle' });
          }
        } else if (this.chargeT > 0) {
          const lv = this.chargeLevel;
          if (lv >= 1 && this.busterCount() < 3) {
            game.addShot(Shots.saberwave(this, this.dir));
            game.sfx('saberwave'); game.shake(2, 4); game.hitPause(2);
            this.muzzle = 8;
          }
          this.chargeT = 0; this.chargeLevel = 0;
        }
        return;
      }
      if (isPrimary) {
        // 洛克 / 飞行装甲 / 超级装甲：洛克炮
        const c1 = c.charge1 || 32, c2 = c.charge2 || 72;
        if (pressed) {
          if (this.busterCount() < 3) {
            game.addShot(Shots.buster(this, this.dir, game));
            game.sfx('shoot'); this.muzzle = 5;
          }
        }
        if (held) {
          this.chargeT++;
          const lv = this.chargeT >= c2 ? 2 : (this.chargeT >= c1 ? 1 : 0);
          if (lv > this.chargeLevel) {
            this.chargeLevel = lv;
            game.sfx(lv === 2 ? 'charge2' : 'charge1');
          }
          if (this.chargeT % 5 === 0) {
            const cx = this.x + this.w / 2 + this.dir * 12, cy = this.y + 10;
            RM.Particles.spawn(game, { x: cx + (Math.random() - 0.5) * 8, y: cy + (Math.random() - 0.5) * 8, vx: -this.dir * 0.5, vy: -0.2, life: 10, max: 10, color: lv >= 2 ? '#8fe8ff' : '#ffe36a', size: 2, shape: 'circle' });
          }
        } else if (this.chargeT > 0) {
          const lv = this.chargeLevel;
          if (lv > 0 && this.busterCount() < 3) {
            game.addShot(lv === 2 ? Shots.charge2(this, this.dir) : Shots.charge1(this, this.dir));
            game.sfx('bigshot');
            if (lv === 2) { game.shake(2, 5); game.hitPause(2); }
            this.muzzle = 8;
          }
          this.chargeT = 0; this.chargeLevel = 0;
        }
      } else {
        if (pressed) this.useWeapon(game);
        if (this.chargeT > 0) { this.chargeT = 0; this.chargeLevel = 0; }
      }
    }

    startSlash(game) {
      this.slashT = 12; this.slashCD = 9;
      this.slashAlt = this.slashAlt ? 0 : 1;
      this.slashHit = new Set();
      this.muzzle = 7;
      game.sfx('saber');
    }
    // 光刃近战判定框（位于角色身前）
    meleeBox() {
      const d = this.dir;
      return { x: this.x + (d > 0 ? this.w - 2 : -22), y: this.y - 6, w: 24, h: 30 };
    }

    useWeapon(game) {
      const id = this.weapon, def = RM.WEAPONS[id];
      if (!def || !this.isOwned(id)) return;
      if (id === 'skull') {
        if (this.barrierT > 0) return;
        if ((this.energy.skull || 0) < def.cost) { game.noEnergy(); return; }
        this.energy.skull -= def.cost;
        this.barrierT = 380; this.barrierAngle = 0; this.barrierTick = 0; this._barrierCd = new Map();
        game.sfx('barrier');
        return;
      }
      const active = game.shots.filter(function (s) { return !s.dead && s.owner === 'player' && s.weapon === id; }).length;
      const maxActive = id === 'ring' ? 1 : (id === 'dive' || id === 'drill' ? 2 : 3);
      if (active >= maxActive) { game.noEnergy(true); return; }
      if ((this.energy[id] || 0) < def.cost) { game.noEnergy(); return; }
      this.energy[id] -= def.cost;
      if (id === 'rain') game.rainAttack();
      else if (id === 'flash') game.flashAttack();
      else if (id === 'pharaoh') { game.addShot(Shots.pharaoh(this, this.dir)); game.sfx('shoot'); }
      else if (id === 'ring') { game.addShot(Shots.ring(this, this.dir)); game.sfx('ring'); }
      else if (id === 'dust') { game.addShot(Shots.dust(this, this.dir)); game.sfx('ehit'); }
      else if (id === 'dive') { game.addShot(Shots.dive(this, this.dir)); game.sfx('missile'); }
      else if (id === 'drill') { game.addShot(Shots.drill(this, this.dir)); game.sfx('drill'); }
      this.muzzle = 6;
    }

    updateBarrier(game) {
      if (this.barrierT <= 0) return;
      const self = this;
      const cx = this.x + this.w / 2, cy = this.y + this.h / 2;
      const hitTarget = function (t) {
        if (!t || t.dead) return;
        const tx = t.x + t.w / 2, ty = t.y + t.h / 2;
        if (Math.hypot(tx - cx, ty - cy) > 42) return;
        const last = self._barrierCd.get(t);
        if (last !== undefined && self.barrierTick - last < 22) return;
        self._barrierCd.set(t, self.barrierTick);
        t.hurt(2, 'skull', game);
        game.hitFx(tx, ty, '#e8f0ff', false);
      };
      const ens = game.enemies;
      for (let i = 0; i < ens.length; i++) if (ens[i].active) hitTarget(ens[i]);
      if (game.boss && game.boss.active) hitTarget(game.boss);
    }

    // ==================== 滑铲 / 高速冲刺 / 空中冲刺 / 砸地 ====================
    startSlide(game) {
      if (this.state !== 'normal') return;
      const c = this.char;
      this.state = 'slide'; this.slideT = c.dashTime;
      if (c.dashLow) { this.y += (PH - SH); this.h = SH; } else { this.h = PH; }
      this.vx = this.dir * c.dashSpeed; this.vy = 0; this.onGround = true;
      this.chargeT = 0; this.chargeLevel = 0; this.slashT = 0;
      game.sfx(c.id === 'zero' ? 'dash' : 'slide');
      game.dust(this.x + this.w / 2, this.y + this.h, 4);
      if (c.id === 'zero') RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h - 8, vx: 0, vy: 0, life: 10, max: 10, color: '#ff7a6a', size: 14, shape: 'ring' });
    }
    updateSlide(game, inp) {
      const c = this.char;
      // 冲刺中按 V → 大跳
      if (inp.pressed('jump')) { this.startBigJump(game); return; }
      this.slideT--;
      this.vx = this.dir * c.dashSpeed;
      this.vy = Math.min(this.vy + GRAV, MAX_FALL);
      const r = game.moveBody(this, this.vx, this.vy, {});
      this.onGround = r.onGround;
      if (r.onGround) this.vy = 0;
      this.x = RM.clamp(this.x, game.cam.x + 2, game.cam.x + W - this.w - 2);
      if (this.animT % 4 === 0) game.dust(this.x + this.w / 2 - this.dir * 6, this.y + this.h, 1);
      if (this.y > 246) { game.killPlayer('pit'); return; }
      if (r.hitX || !this.onGround || this.slideT <= 0) this.tryStand(game);
    }
    tryStand(game) {
      // 冲刺结束：留 9 帧大跳缓冲窗口（冲刺刚结束按 V 仍可大跳）
      if (this.h === PH) { this.state = 'normal'; this.vx = 0; this.slideT = 0; this.djBuffer = 9; return; }
      // 头顶有空间才能起身
      if (!game.solidInRect(this.x + 1, this.y - (PH - SH), this.w - 2, PH)) {
        this.y -= (PH - SH); this.h = PH; this.state = 'normal'; this.vx = 0; this.slideT = 0; this.djBuffer = 9;
      } else {
        this.slideT = 2; // 低矮空间里继续滑行
      }
    }

    // 空中冲刺（杰洛 / 飞行装甲）
    startAirDash(game) {
      const c = this.char;
      this.state = 'airdash'; this.airDashT = c.airDashTime; this.airDashLeft = 0;
      this.vy = 0; this.vx = this.dir * c.airDashSpeed;
      this.chargeT = 0; this.chargeLevel = 0; this.slashT = 0;
      this.onGround = false; this.jetActive = c.id === 'jet';
      game.sfx('jet');
      RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h - 6, vx: 0, vy: 0, life: 12, max: 12, color: c.id === 'jet' ? '#7fe8ff' : '#ff8a6a', size: 16, shape: 'ring' });
    }
    updateAirDash(game, inp) {
      const c = this.char;
      // 空中冲刺中按 V → 大跳
      if (inp.pressed('jump')) { this.startBigJump(game); return; }
      this.airDashT--; this.jetActive = c.id === 'jet';
      this.vx = this.dir * c.airDashSpeed;
      const r = game.moveBody(this, this.vx, 0, { noPlat: true });
      this.onGround = false;
      if (this.animT % 2 === 0) {
        RM.Particles.spawn(game, { x: this.x + this.w / 2 - this.dir * 5, y: this.y + 5 + Math.random() * 11, vx: -this.dir * 0.8, vy: (Math.random() - 0.5) * 0.6, life: 10, max: 10, color: c.id === 'jet' ? '#7fe8ff' : '#ff8a6a', size: 2, shape: 'circle' });
      }
      this.x = RM.clamp(this.x, game.cam.x + 2, game.cam.x + W - this.w - 2);
      if (this.y > 246) { game.killPlayer('pit'); return; }
      if (r.hitX || this.airDashT <= 0) {
        this.state = 'normal'; this.vx = this.dir * c.runSpeed * 0.6; this.vy = -0.4; this.onGround = false; this.jetActive = false;
        this.djBuffer = 9;   // 冲刺刚结束的短暂窗口内按 V 仍可大跳
      }
    }

    // ==================== 大跳（冲刺中 / 冲刺刚结束按 V）====================
    startBigJump(game) {
      const c = this.char;
      // 从低姿滑铲中起跳：先恢复站姿
      if (this.state === 'slide' && this.h === SH) {
        if (game.solidInRect(this.x + 1, this.y - (PH - SH), this.w - 2, PH)) { this.djBuffer = 0; return; }
        this.y -= (PH - SH); this.h = PH;
      }
      const fromGround = this.onGround;
      this.state = 'normal'; this.h = PH;
      this.djBuffer = 0; this.jumpBoostT = 26; this.bigFlash = 14;
      this.vy = c.bigJumpV || -6.75; this.jumpCut = true; this.onGround = false; // 大跳固定满高度，不被松键截断
      if (fromGround) {
        this.airJumpsLeft = c.airJumps; this.airDashLeft = c.airDash ? 1 : 0; this.slamLeft = c.slam ? 1 : 0;
      }
      this.chargeT = 0; this.chargeLevel = 0; this.slashT = 0; this.jetActive = false;
      const col = c.id === 'zero' ? '#ff8a6a' : c.id === 'jet' ? '#7fe8ff' : c.id === 'super' ? '#ffb347' : '#9fe8ff';
      game.sfx('bigjump');
      RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h, vx: 0, vy: 0, life: 14, max: 14, color: col, size: 24, shape: 'ring' });
      RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h, vx: 0, vy: 0, life: 12, max: 12, color: '#ffffff', size: 16, shape: 'ring' });
      for (let i = 0; i < 8; i++) {
        RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 10, y: this.y + this.h - 2, vx: (Math.random() - 0.5) * 2.2 - this.dir * 0.6, vy: 0.6 + Math.random() * 1.4, life: 13, max: 13, color: i % 2 ? col : '#ffffff', size: 2, shape: 'circle' });
      }
      game.dust(this.x + this.w / 2, this.y + this.h, 4);
      game.shake(2, 5);
      game.addFloat(this.x + this.w / 2, this.y - 8, '大跳!', '#ffe36a');
    }

    // 空中砸地（超级装甲）
    startSlam(game) {
      this.state = 'slam'; this.slamLeft = 0; this.slamHit = new Set(); this.slamT = 0;
      this.vy = 6.3; this.vx = this.dir * 1.0;
      this.chargeT = 0; this.chargeLevel = 0; this.slashT = 0; this.jetActive = false;
      game.sfx('jet');
      RM.Particles.spawn(game, { x: this.x + this.w / 2, y: this.y + this.h, vx: 0, vy: 0, life: 12, max: 12, color: '#ffb347', size: 14, shape: 'ring' });
    }
    updateSlam(game, inp) {
      this.slamT++; this.vy = Math.min(this.vy + 0.9, 9.5); this.vx = this.dir * 1.0;
      const box = { x: this.x - 2, y: this.y - 2, w: this.w + 4, h: this.h + 8 };
      const self = this;
      const hit = function (t) {
        if (!t || t.dead || self.slamHit.has(t)) return;
        if (RM.aabb(box, t)) { self.slamHit.add(t); t.hurt(3, 'buster', game); game.hitFx(t.x + t.w / 2, t.y + t.h / 2, '#ffcf6b', false); }
      };
      for (let i = 0; i < game.enemies.length; i++) if (game.enemies[i].active) hit(game.enemies[i]);
      if (game.boss && game.boss.hittable()) hit(game.boss);
      if (this.animT % 2 === 0) RM.Particles.spawn(game, { x: this.x + this.w / 2 + (Math.random() - 0.5) * 10, y: this.y + 4 + Math.random() * 10, vx: (Math.random() - 0.5) * 0.6, vy: -1.2 - Math.random(), life: 12, max: 12, color: Math.random() < 0.5 ? '#ffb347' : '#ffe36c', size: 2, shape: 'circle' });
      const r = game.moveBody(this, this.vx, this.vy, {});
      if (r.hitX) this.vx = 0;
      this.x = RM.clamp(this.x, game.cam.x + 2, game.cam.x + W - this.w - 2);
      if (r.onGround || r.hitY) {
        this.onGround = true; this.vy = 0; this.vx = 0; this.state = 'normal';
        this.slamLand(game);
        return;
      }
      if (this.y > 246) { game.killPlayer('pit'); return; }
    }
    slamLand(game) {
      const cx = this.x + this.w / 2, cy = this.y + this.h - 4;
      game.aoeDamage(cx, cy, 30, 4, 'buster', null);
      for (let i = game.shots.length - 1; i >= 0; i--) {
        const s = game.shots[i];
        if (s.owner === 'enemy' && !s.dead && Math.hypot(s.x + s.w / 2 - cx, s.y + s.h / 2 - cy) <= 32) {
          s.dead = true;
          RM.Particles.spawn(game, { x: s.x, y: s.y, life: 8, max: 8, color: '#ffcf6b', size: 2, shape: 'circle' });
        }
      }
      RM.Particles.spawn(game, { x: cx, y: cy, vx: 0, vy: 0, life: 16, max: 16, color: '#ffcf6b', size: 36, shape: 'ring' });
      RM.Particles.spawn(game, { x: cx, y: cy, vx: 0, vy: 0, life: 12, max: 12, color: '#ffffff', size: 24, shape: 'ring' });
      for (let i = 0; i < 12; i++) {
        const side = i % 2 ? 1 : -1;
        RM.Particles.spawn(game, { x: cx + side * 4, y: cy, vx: side * (1.2 + Math.random() * 2.2), vy: -0.8 - Math.random() * 1.8, life: 16, max: 16, color: i % 3 === 0 ? '#ffb347' : '#e8d8b8', size: 3, shape: 'circle', grav: 0.16 });
      }
      game.shake(5, 14); game.sfx('slam'); game.hitPause(2);
    }

    // ==================== 梯子 ====================
    ladderOverlap(game) {
      const tx0 = Math.floor((this.x + 3) / 16), tx1 = Math.floor((this.x + this.w - 4) / 16);
      const ty0 = Math.floor((this.y + 2) / 16), ty1 = Math.floor((this.y + this.h - 2) / 16);
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        if (game.tileAt(tx, ty) === T.LADDER) return true;
      }
      return false;
    }
    tryEnterLadder(game, up, down) {
      const cx = this.x + this.w / 2, col = Math.floor(cx / 16), feet = this.y + this.h;
      const rowFoot = Math.floor((feet + 1) / 16);
      const onLadder = game.tileAt(col, rowFoot) === T.LADDER || game.tileAt(col, rowFoot - 1) === T.LADDER;
      if (!onLadder) return false;
      if (up) { this.enterLadder(col); return true; }
      if (down) {
        const below = game.tileAt(col, Math.floor((feet + 2) / 16));
        const atTop = game.tileAt(col, Math.floor((feet - 2) / 16)) === T.LADDER;
        if (below === T.LADDER || atTop) { this.enterLadder(col); this.y += 2; return true; }
      }
      return false;
    }
    enterLadder(col) {
      this.state = 'ladder';
      this.x = col * 16 + 8 - this.w / 2;
      this.vx = 0; this.vy = 0; this.onGround = false; this.dropT = 0;
      this.chargeT = 0; this.chargeLevel = 0; this.climbPhase = 0;
    }
    updateLadder(game, inp) {
      const up = inp.down('up'), down = inp.down('down'), left = inp.down('left'), right = inp.down('right');
      const col = Math.floor((this.x + this.w / 2) / 16);
      const feet = this.y + this.h;
      let baseRow = Math.floor((feet + 1) / 16);
      if (game.tileAt(col, baseRow) !== T.LADDER) baseRow = baseRow - 1;
      if (game.tileAt(col, baseRow) !== T.LADDER) { this.state = 'normal'; this.onGround = false; return; }
      let r = baseRow; while (r > 0 && game.tileAt(col, r - 1) === T.LADDER) r--;
      let b = baseRow; while (b < 14 && game.tileAt(col, b + 1) === T.LADDER) b++;
      const topY = r * 16, botY = (b + 1) * 16;
      this.x = col * 16 + 8 - this.w / 2;

      if (inp.pressed('jump')) {
        this.state = 'normal'; this.vy = -5.0; this.vx = (right ? 1 : 0) - (left ? 1 : 0); this.onGround = false;
        game.sfx('jump');
        return;
      }
      let dy = 0;
      if (up) dy -= 1.15;
      if (down) dy += 1.15;
      if (dy < 0) this.y = Math.max(this.y + dy, topY - this.h);
      else if (dy > 0) this.y = Math.min(this.y + dy, botY - this.h);
      if (dy !== 0) this.climbPhase++;

      // 顶端：按左右踏上平台
      const atTop = this.y + this.h <= topY + 0.6;
      if (atTop && (left || right)) {
        const dx = right ? 1 : -1;
        const probeX = dx > 0 ? this.x + this.w + 3 : this.x - 3;
        if (game.standablePx(probeX, this.y + this.h + 2) || game.standablePx(probeX, this.y + this.h - 4)) {
          this.state = 'normal'; this.vx = dx * this.char.runSpeed; this.dir = dx;
          this.x += dx * 1.5; this.y = topY - this.h; this.onGround = true;
          return;
        }
      }
      // 底端：按住下落地
      if (down && this.y + this.h >= botY - 0.6) {
        const below = game.tileAt(col, Math.floor((botY + 2) / 16));
        if (below === T.SOLID || below === T.PLAT) {
          this.state = 'normal'; this.y = botY - this.h; this.onGround = true;
          return;
        }
      }
    }

  }

  RM.Player = Player;
})();
