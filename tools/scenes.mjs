// tools/scenes.mjs — gallery.mjs 使用的场景脚本
export const SCENES = {
  title: { setup: `(() => { const g = __RM_GAME; g.state = 'title'; g.titleCursor = 0; g.titleItems = []; g.refreshTitleItems(); g.hasSave = false; return 'ok'; })()` },
  help: { setup: `(() => { __RM_GAME.state = 'help'; return 'ok'; })()` },
  select_mid: {
    setup: `(() => { const g = __RM_GAME; g.progress = { defeated: ['toad', 'pharaoh'], weapons: ['rain', 'flash'], wily: false }; g.gotoSelect(); g.selectCursor = 2; return 'ok'; })()`
  },
  select_full: {
    setup: `(() => { const g = __RM_GAME; g.progress = { defeated: ['toad', 'bright', 'pharaoh', 'ring', 'dust', 'dive', 'skull', 'drill'], weapons: RM.WEAPON_ORDER.slice(1), wily: false }; g.gotoSelect(); g.selectCursor = 8; return 'ok'; })()`
  },
  intro: { setup: `(() => { __RM_GAME.startStage(RM.Stages.STAGES[3]); return 'ok'; })()`, wait: 500 },
  toad_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[0], 700, 60); return 'ok'; })()` },
  bright_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[1], 520, 80); return 'ok'; })()` },
  pharaoh_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[2], 600, 60); return 'ok'; })()` },
  ring_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[3], 560, 210); return 'ok'; })()` },
  dust_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[4], 880, 60); return 'ok'; })()` },
  dive_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[5], 1220, 60); return 'ok'; })()` },
  skull_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[6], 1420, 180); return 'ok'; })()` },
  drill_mid: { setup: `(() => { __H.play(RM.Stages.STAGES[7], 850, 200); return 'ok'; })()` },
  fortress_mid: { setup: `(() => { __H.play(RM.Stages.FINAL_STAGE, 600, 80); return 'ok'; })()` },
  boss_toad: { setup: `(() => { __H.arena(RM.Stages.STAGES[0], 'toad', 320); return 'ok'; })()`, wait: 60 },
  boss_bright: { setup: `(() => { __H.arena(RM.Stages.STAGES[1], 'bright', 130); return 'ok'; })()`, wait: 60 },
  boss_pharaoh: { setup: `(() => { __H.arena(RM.Stages.STAGES[2], 'pharaoh', 140); return 'ok'; })()`, wait: 60 },
  boss_ring: { setup: `(() => { __H.arena(RM.Stages.STAGES[3], 'ring', 150); return 'ok'; })()`, wait: 60 },
  boss_dust: { setup: `(() => { __H.arena(RM.Stages.STAGES[4], 'dust', 150); return 'ok'; })()`, wait: 60 },
  boss_dive: { setup: `(() => { __H.arena(RM.Stages.STAGES[5], 'dive', 140); return 'ok'; })()`, wait: 60 },
  boss_skull: { setup: `(() => { __H.arena(RM.Stages.STAGES[6], 'skull', 160); return 'ok'; })()`, wait: 60 },
  boss_drill: { setup: `(() => { __H.arena(RM.Stages.STAGES[7], 'drill', 150); return 'ok'; })()`, wait: 60 },
  boss_wily: { setup: `(() => { __H.arena(RM.Stages.FINAL_STAGE, 'wily', 150, ['wily']); return 'ok'; })()`, wait: 60 },
  weaponget: {
    setup: `(() => { const g = __RM_GAME; g.progress = { defeated: ['toad'], weapons: ['rain'], wily: false }; g.player.weapon = 'rain'; g.player.energy.rain = 21; g.weaponGet = 'rain'; g.weapT = 100; g.weaponToast = 0; g.state = 'weaponget'; return 'ok'; })()`
  },
  paused: {
    setup: `(() => { __H.play(RM.Stages.STAGES[0], 0, 34); const g = __RM_GAME; g.state = 'paused'; return 'ok'; })()`
  },
  gameover: { setup: `(() => { const g = __RM_GAME; g.state = 'gameover'; g.goCursor = 0; g.lives = 0; return 'ok'; })()` },
  ending: { setup: `(() => { const g = __RM_GAME; g.progress = { defeated: ['toad', 'bright', 'pharaoh', 'ring', 'dust', 'dive', 'skull', 'drill'], weapons: RM.WEAPON_ORDER.slice(1), wily: true }; g.state = 'ending'; g.endingPage = 0; g.endingT = 40; return 'ok'; })()` },
  combat: {
    setup: `(() => {
      const g = __RM_GAME; __H.play(RM.Stages.STAGES[3], 560, 210);
      g.progress.weapons = RM.WEAPON_ORDER.slice(1); const p = g.player; p.refillWeapons();
      p.barrierT = 360; p.barrierAngle = 0.8; p.weapon = 'pharaoh';
      g.addShot(RM.Shots.pharaoh(p, 1)); g.addShot(RM.Shots.ring(p, 1)); g.addShot(RM.Shots.dust(p, 1));
      p.chargeT = 60; p.chargeLevel = 1; p.muzzle = 0; p.weapon = 'buster';
      __H.tick(14, () => { p.invuln = 99999; p.chargeT = 60; p.chargeLevel = 1; p.barrierT = 360; });
      return 'ok';
    })()`
  },
  ending2: { setup: `(() => { const g = __RM_GAME; g.progress = { defeated: ['toad', 'bright', 'pharaoh', 'ring', 'dust', 'dive', 'skull', 'drill'], weapons: RM.WEAPON_ORDER.slice(1), wily: true }; g.state = 'ending'; g.endingPage = 1; g.endingT = 40; return 'ok'; })()`
  },
  chars_rock: { setup: `(() => { const g = __RM_GAME; g.charId = 'rock'; g.state = 'chars'; g.charCursor = 0; return 'ok'; })()` },
  chars_zero: { setup: `(() => { const g = __RM_GAME; g.charId = 'rock'; g.state = 'chars'; g.charCursor = 1; return 'ok'; })()` },
  chars_jet: { setup: `(() => { const g = __RM_GAME; g.charId = 'rock'; g.state = 'chars'; g.charCursor = 2; return 'ok'; })()` },
  chars_super: { setup: `(() => { const g = __RM_GAME; g.charId = 'rock'; g.state = 'chars'; g.charCursor = 3; return 'ok'; })()` },
};
