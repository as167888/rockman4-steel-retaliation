/* audio.js — WebAudio 芯片音效与 8-bit 配乐（无需任何音频文件） */
(function () {
  'use strict';
  const RM = window.RM = window.RM || {};

  let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null;
  const waveCache = {};
  let muted = false;
  let cur = null; // 当前音乐

  const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };

  function noteToMidi(name) {
    const m = /^([A-G][#b]?)(-?\d)$/.exec(name);
    if (!m) return 60;
    return 12 * (parseInt(m[2], 10) + 1) + SEMI[m[1]];
  }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function getWave(name) {
    if (waveCache[name]) return waveCache[name];
    const duty = name === 'p12' ? 0.125 : name === 'p50' ? 0.5 : 0.25;
    const n = 40;
    const real = new Float32Array(n + 1), imag = new Float32Array(n + 1);
    for (let i = 1; i <= n; i++) real[i] = Math.sin(i * Math.PI * duty) / i;
    const w = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    waveCache[name] = w;
    return w;
  }

  // ---------- 底层发声 ----------
  function osc(wave, freq, start, dur, vol, dest, slideTo) {
    if (!ctx) return;
    const o = ctx.createOscillator();
    if (wave === 'tri' || wave === 'saw') o.type = wave === 'tri' ? 'triangle' : 'sawtooth';
    else o.setPeriodicWave(getWave(wave || 'p50'));
    o.frequency.setValueAtTime(Math.max(20, freq), start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + dur);
    const g = ctx.createGain();
    const a = Math.min(0.008, dur * 0.25);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * 0.72), start + Math.max(a + 0.005, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(dest || sfxBus);
    o.start(start);
    o.stop(start + dur + 0.03);
  }
  function noise(start, dur, vol, dest, filterType, f0, f1) {
    if (!ctx || !noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    let node = src;
    if (filterType) {
      const f = ctx.createBiquadFilter();
      f.type = filterType;
      f.frequency.setValueAtTime(Math.max(30, f0 || 1000), start);
      if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), start + dur);
      src.connect(f); node = f;
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, start);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    node.connect(g); g.connect(dest || sfxBus);
    src.start(start);
    src.stop(start + dur + 0.02);
  }
  function kick(t, vol) { osc('tri', 150, t, 0.13, vol, musicBus, 42); }
  function snare(t, vol) {
    noise(t, 0.12, vol * 0.9, musicBus, 'highpass', 900, 1400);
    osc('p50', 190, t, 0.06, vol * 0.55, musicBus, 110);
  }
  function hat(t, vol, open) {
    noise(t, open ? 0.16 : 0.035, vol * 0.55, musicBus, 'highpass', 7000, 7000);
  }

  // ---------- 音效 ----------
  function sfx(name) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + 0.005;
    const B = sfxBus;
    switch (name) {
      case 'menu': osc('p50', 660, t, 0.045, 0.22, B); break;
      case 'select':
        osc('p50', 784, t, 0.07, 0.24, B);
        osc('p50', 1175, t + 0.06, 0.11, 0.24, B);
        break;
      case 'back':
        osc('p50', 523, t, 0.06, 0.2, B, 330);
        break;
      case 'shoot':
        osc('p25', 980, t, 0.08, 0.2, B, 320);
        noise(t, 0.04, 0.1, B, 'highpass', 1800);
        break;
      case 'charge1': osc('p25', 988, t, 0.07, 0.18, B); break;
      case 'charge2': osc('p25', 1319, t, 0.12, 0.2, B); osc('p25', 1760, t + 0.07, 0.12, 0.16, B); break;
      case 'bigshot':
        osc('p50', 720, t, 0.24, 0.26, B, 90);
        noise(t, 0.2, 0.2, B, 'bandpass', 1400, 240);
        break;
      case 'jump': osc('p25', 250, t, 0.15, 0.2, B, 640); break;
      case 'djump': osc('p25', 420, t, 0.1, 0.18, B, 900); osc('p50', 700, t + 0.05, 0.1, 0.12, B, 1250); break;
      case 'jet': noise(t, 0.2, 0.16, B, 'bandpass', 900, 2600); osc('p25', 260, t, 0.16, 0.12, B, 620); break;
      case 'dash': noise(t, 0.14, 0.18, B, 'bandpass', 1200, 2600); osc('p25', 520, t, 0.1, 0.14, B, 240); break;
      case 'saber': noise(t, 0.12, 0.2, B, 'bandpass', 2800, 700); osc('p25', 1250, t, 0.11, 0.2, B, 420); osc('p50', 880, t + 0.02, 0.09, 0.12, B, 280); break;
      case 'saberwave': noise(t, 0.22, 0.2, B, 'bandpass', 700, 2800); osc('p25', 300, t, 0.22, 0.2, B, 1400); break;
      case 'slam': noise(t, 0.42, 0.36, B, 'lowpass', 1500, 90); osc('p50', 130, t, 0.35, 0.3, B, 38); break;
      case 'bigjump': noise(t, 0.22, 0.2, B, 'bandpass', 500, 2300); osc('p25', 420, t, 0.18, 0.2, B, 1100); osc('p50', 880, t + 0.06, 0.16, 0.14, B, 1560); break;
      case 'land': noise(t, 0.045, 0.16, B, 'lowpass', 420, 200); break;
      case 'slide': noise(t, 0.2, 0.16, B, 'bandpass', 1500, 500); break;
      case 'hurt':
        osc('p50', 520, t, 0.26, 0.3, B, 85);
        noise(t, 0.16, 0.22, B, 'lowpass', 2000, 300);
        break;
      case 'ehit': osc('p50', 340, t, 0.06, 0.22, B, 130); break;
      case 'ping': osc('p50', 1500, t, 0.04, 0.16, B, 1100); break;
      case 'explode':
        noise(t, 0.32, 0.34, B, 'lowpass', 1800, 120);
        osc('p50', 150, t, 0.22, 0.22, B, 42);
        break;
      case 'bigexplode':
        noise(t, 0.55, 0.42, B, 'lowpass', 2400, 90);
        osc('p50', 120, t, 0.4, 0.3, B, 35);
        break;
      case 'boss_hit': osc('p50', 230, t, 0.09, 0.24, B, 80); noise(t, 0.06, 0.12, B, 'highpass', 1200); break;
      case 'boss_die':
        for (let i = 0; i < 5; i++) {
          const d = t + i * 0.17;
          noise(d, 0.3, 0.36, B, 'lowpass', 2000 - i * 250, 100);
          osc('p50', 180 - i * 22, d, 0.22, 0.22, B, 40);
        }
        break;
      case 'item':
        osc('p50', 880, t, 0.06, 0.2, B);
        osc('p50', 1175, t + 0.055, 0.06, 0.2, B);
        osc('p50', 1568, t + 0.11, 0.12, 0.2, B);
        break;
      case 'weapon':
        [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) {
          osc('p25', f, t + i * 0.085, i === 5 ? 0.5 : 0.09, 0.24, B);
          if (i === 5) osc('p50', f / 2, t + i * 0.085, 0.5, 0.16, B);
        });
        break;
      case 'death':
        [784, 698, 587, 523, 440, 349, 262].forEach(function (f, i) { osc('p50', f, t + i * 0.09, 0.1, 0.24, B, f * 0.8); });
        break;
      case 'teleport':
        osc('p25', 260, t, 0.32, 0.2, B, 1400);
        noise(t, 0.3, 0.12, B, 'bandpass', 600, 3000);
        break;
      case 'flash':
        osc('p25', 600, t, 0.1, 0.2, B, 2200);
        noise(t, 0.3, 0.16, B, 'highpass', 4000, 7000);
        break;
      case 'rain':
        noise(t, 0.6, 0.26, B, 'lowpass', 1600, 350);
        break;
      case 'freeze':
        osc('p25', 1400, t, 0.16, 0.18, B, 2400);
        break;
      case 'ring':
        osc('p25', 1320, t, 0.14, 0.18, B, 660);
        osc('p25', 990, t + 0.03, 0.14, 0.1, B, 500);
        break;
      case 'missile': noise(t, 0.18, 0.14, B, 'bandpass', 500, 1600); osc('p25', 220, t, 0.14, 0.12, B, 440); break;
      case 'barrier': osc('p50', 440, t, 0.1, 0.18, B, 880); osc('p50', 660, t + 0.08, 0.12, 0.14, B, 1320); break;
      case 'drill': noise(t, 0.16, 0.18, B, 'bandpass', 2200, 700); osc('p50', 160, t, 0.14, 0.14, B, 90); break;
      case 'pause': osc('p50', 880, t, 0.06, 0.2, B); osc('p50', 660, t + 0.07, 0.07, 0.18, B); break;
      case 'oneup':
        [784, 988, 1175, 1568].forEach(function (f, i) { osc('p50', f, t + i * 0.07, 0.08, 0.2, B); });
        break;
      case 'door':
        noise(t, 0.3, 0.22, B, 'lowpass', 900, 150);
        osc('tri', 90, t, 0.25, 0.25, B, 55);
        break;
      case 'wily':
        osc('p50', 160, t, 0.25, 0.28, B, 60);
        noise(t, 0.25, 0.22, B, 'bandpass', 900, 200);
        break;
      default: break;
    }
  }

  // ---------- 和弦与曲目 ----------
  function parseChord(sym) {
    const m = /^([A-G][#b]?)(m|min|dim|aug|sus)?$/.exec(sym);
    if (!m) return [48, 52, 55];
    const root = 48 + SEMI[m[1]];
    const q = m[2] || '';
    const iv = q === 'm' || q === 'min' ? [0, 3, 7] : q === 'dim' ? [0, 3, 6] : q === 'aug' ? [0, 4, 8] : q === 'sus' ? [0, 5, 7] : [0, 4, 7];
    return [root, root + iv[1], root + iv[2]];
  }

  const BASS = {
    eighth: [0, null, 0, null, 0, null, 0, null, 0, null, 0, null, 0, null, 12, 7],
    bounce: [0, null, 0, 0, null, null, 0, null, 0, null, 0, 0, null, 7, 12, 7],
    drive: [0, 0, 12, 0, 0, 0, 12, 0, 0, 0, 12, 0, 0, 7, 12, 7],
    gallop: [0, null, 0, 0, 0, null, 0, 0, 0, null, 0, 0, 0, null, 12, 7],
    pulse: [0, null, 0, null, 12, null, 0, null, 0, null, 0, null, 7, null, 12, null],
    long: [0, null, null, null, null, null, null, null, 12, null, null, null, 7, null, 12, null],
    offbeat: [null, null, 0, null, null, null, 0, null, null, null, 0, null, 0, null, 7, 12]
  };
  const ARP = { up: [0, 1, 2, 1], pump: [0, 2, 1, 2], roll: [0, 1, 2, 0, 1, 2, 1, 0] };

  const TRACKS = {
    title: {
      bpm: 132, chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'E'],
      lead: 'A4:4 C5:4 E5:6 D5:2 | C5:4 A4:4 F4:6 A4:2 | G4:4 C5:4 E5:6 D5:2 | D5:4 B4:4 G4:8 | A4:4 C5:4 E5:4 A5:4 | A5:4 G5:2 F5:2 E5:4 C5:4 | D5:4 E5:4 G5:6 F5:2 | E5:8 G#4:4 B4:4',
      leadWave: 'p25', leadVol: 0.2, arp: 'up', arpVol: 0.06, bass: 'pulse', drums: 'k.h.s.h.k.h.s.hh'
    },
    select: {
      bpm: 150, chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'F', 'G'],
      lead: 'E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 C6:4 | D5:2 G5:2 B5:2 G5:2 D5:2 G5:2 B5:4 | C5:2 E5:2 A5:2 E5:2 C5:2 E5:2 A5:4 | A5:2 G5:2 F5:2 E5:2 D5:4 C5:4 | E5:2 G5:2 C6:2 G5:2 E5:2 G5:2 C6:4 | D5:2 G5:2 B5:2 G5:2 D5:2 G5:2 B5:4 | F5:2 A5:2 C6:2 A5:2 G5:2 F5:2 E5:4 | D5:2 E5:2 F5:2 G5:2 A5:4 B5:2 D6:2',
      leadWave: 'p25', leadVol: 0.2, arp: 'roll', arpVol: 0.06, bass: 'bounce', drums: 'k.hks.h.k.hhs.hh'
    },
    toad: {
      bpm: 148, chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G'],
      lead: 'E5:2 G5:2 E5:2 C5:2 D5:2 E5:2 G5:4 | A5:2 E5:2 C5:2 E5:2 A5:4 G5:4 | F5:2 A5:2 C6:2 A5:2 G5:2 F5:2 E5:4 | D5:2 G5:2 B5:2 G5:2 D6:4 B5:2 G5:2 | C6:2 G5:2 E5:2 G5:2 C6:2 B5:2 A5:4 | A5:2 E5:2 A5:2 C6:2 B5:2 A5:2 G5:4 | F5:2 D5:2 F5:2 A5:2 G5:2 F5:2 E5:2 D5:2 | G5:2 B5:2 D6:2 B5:2 G5:4 D5:4',
      leadWave: 'p25', leadVol: 0.2, arp: 'up', arpVol: 0.06, bass: 'bounce', drums: 'k.hks.h.k.hks.hh'
    },
    bright: {
      bpm: 168, chords: ['Em', 'C', 'D', 'B', 'Em', 'C', 'Am', 'B'],
      lead: 'E5:2 E5:2 G5:2 E5:2 B5:2 A5:2 G5:2 E5:2 | G5:2 C6:2 B5:2 G5:2 E5:2 G5:2 C6:4 | D5:2 F#5:2 A5:2 F#5:2 D6:2 C6:2 B5:2 A5:2 | B5:4 D#6:2 B5:2 F#5:4 B5:2 D#6:2 | E6:2 B5:2 G5:2 B5:2 E6:2 D6:2 B5:4 | C6:2 G5:2 E5:2 G5:2 C6:2 B5:2 A5:4 | A5:2 C6:2 E6:2 C6:2 A5:2 G5:2 F#5:2 E5:2 | F#5:2 B5:2 D#6:2 B5:2 F#5:2 B5:2 D#6:2 B5:2',
      leadWave: 'p25', leadVol: 0.2, arp: 'pump', arpVol: 0.06, bass: 'gallop', drums: 'k.h.s.h.k.hks.hh'
    },
    pharaoh: {
      bpm: 138, chords: ['Dm', 'Dm', 'Bb', 'A', 'Dm', 'Gm', 'A', 'A'],
      lead: 'D5:4 F5:2 A5:2 G#5:2 A5:2 C6:4 | A5:2 G5:2 F5:2 E5:2 D5:8 | Bb4:4 D5:4 F5:4 G5:4 | E5:4 A5:4 G#5:2 F5:2 E5:4 | D5:4 F5:2 A5:2 D6:2 C6:2 A5:4 | G5:2 Bb5:2 A5:2 G5:2 F5:2 E5:2 D5:4 | A5:2 C#6:2 E6:2 C#6:2 A5:2 G5:2 F5:2 E5:2 | E5:4 A5:4 C#6:2 B5:2 A5:4',
      leadWave: 'p25', leadVol: 0.2, arp: 'roll', arpVol: 0.055, bass: 'bounce', drums: 'k.hhs.h.k.h.s.hh'
    },
    ring: {
      bpm: 172, chords: ['C', 'C', 'G', 'G', 'Am', 'F', 'G', 'C'],
      lead: 'C5:2 E5:2 G5:2 E5:2 C6:2 G5:2 E5:2 G5:2 | C6:2 B5:2 C6:2 G5:2 E5:2 G5:2 C6:4 | B5:2 D5:2 G5:2 B5:2 D6:2 B5:2 G5:2 B5:2 | D6:2 C6:2 B5:2 A5:2 G5:4 D5:4 | E5:2 A5:2 C6:2 A5:2 E5:2 A5:2 C6:2 E6:2 | A5:2 F5:2 A5:2 C6:2 F6:2 C6:2 A5:2 F5:2 | G5:2 B5:2 D6:2 B5:2 G5:2 A5:2 B5:2 D6:2 | E6:2 D6:2 C6:2 B5:2 C6:4 G5:2 E5:2',
      leadWave: 'p25', leadVol: 0.2, arp: 'roll', arpVol: 0.06, bass: 'gallop', drums: 'k.h.s.hhk.h.s.hh'
    },
    dust: {
      bpm: 142, chords: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'B'],
      lead: 'E5:2 -:2 E5:2 G5:2 A5:4 G5:2 E5:2 | D5:2 -:2 D5:2 E5:2 G5:4 E5:4 | C5:2 E5:2 G5:2 E5:2 C6:4 B5:2 G5:2 | D5:2 F#5:2 A5:2 F#5:2 D6:4 A5:2 F#5:2 | E5:2 -:2 E5:2 G5:2 B5:4 A5:2 G5:2 | B5:2 G5:2 E5:2 G5:2 B5:2 A5:2 G5:4 | C6:2 G5:2 E5:2 C5:2 E5:2 G5:2 C6:4 | B5:2 A5:2 F#5:2 D#5:2 B4:4 D#5:4',
      leadWave: 'p25', leadVol: 0.2, arp: 'pump', arpVol: 0.055, bass: 'drive', drums: 'k..hs..hk..hs.hh'
    },
    dive: {
      bpm: 132, chords: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Gm', 'C'],
      lead: 'A4:4 C5:4 F5:6 E5:2 | E5:4 G5:4 C6:6 G5:2 | D5:4 F5:4 A5:6 G5:2 | Bb4:4 D5:4 F5:6 D5:2 | C5:4 F5:4 A5:6 G5:2 | E5:4 G5:4 C6:6 B5:2 | D5:4 G5:4 Bb5:6 A5:2 | G5:4 E5:4 C5:6 E5:2',
      leadWave: 'p50', leadVol: 0.18, arp: 'roll', arpVol: 0.07, bass: 'long', drums: 'k...h...s...h.h.'
    },
    skull: {
      bpm: 156, chords: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'F', 'Gm', 'A'],
      lead: 'D5:2 -:2 D5:2 F5:2 E5:2 D5:2 A4:4 | A4:2 C5:2 D5:2 F5:2 E5:4 D5:4 | Bb4:2 D5:2 F5:2 D5:2 Bb5:4 A5:2 F5:2 | C5:2 E5:2 G5:2 E5:2 C6:4 Bb5:2 G5:2 | D6:2 A5:2 F5:2 D5:2 A5:2 F5:2 D5:4 | F5:2 A5:2 C6:2 A5:2 F6:4 C6:2 A5:2 | G5:2 Bb5:2 D6:2 Bb5:2 G5:2 F5:2 E5:2 D5:2 | A4:2 C#5:2 E5:2 G5:2 F5:2 E5:2 C#5:2 A4:2',
      leadWave: 'p25', leadVol: 0.2, arp: 'up', arpVol: 0.06, bass: 'drive', drums: 'k.h.s.h.k.hks.h.'
    },
    drill: {
      bpm: 176, chords: ['Em', 'G', 'D', 'A', 'Em', 'G', 'C', 'B'],
      lead: 'E5:2 E5:2 G5:2 A5:2 B5:2 A5:2 G5:2 E5:2 | D5:2 G5:2 B5:2 G5:2 D6:2 B5:2 G5:2 B5:2 | F#5:2 A5:2 D6:2 A5:2 F#5:2 E5:2 D5:2 F#5:2 | E5:2 A5:2 C#6:2 A5:2 E6:2 D6:2 C#6:2 B5:2 | E6:2 B5:2 G5:2 B5:2 E6:2 D6:2 B5:4 | G5:2 B5:2 D6:2 B5:2 G6:2 D6:2 B5:2 G5:2 | C6:2 G5:2 E5:2 G5:2 C6:2 D6:2 E6:4 | B5:2 F#5:2 D#5:2 F#5:2 B5:2 A5:2 F#5:2 D#5:2',
      leadWave: 'p25', leadVol: 0.2, arp: 'pump', arpVol: 0.06, bass: 'drive', drums: 'k.h.s.h.k.k.s.hh'
    },
    boss: {
      bpm: 172, chords: ['Am', 'Am', 'F', 'E', 'Am', 'Am', 'Dm', 'E'],
      lead: 'A4:2 A4:2 C5:2 A4:2 E5:2 D5:2 C5:2 B4:2 | A4:2 C5:2 E5:2 A5:2 G5:2 E5:2 C5:2 E5:2 | F5:2 E5:2 F5:2 A5:2 G5:2 F5:2 E5:2 C5:2 | E5:2 G#5:2 B5:2 G#5:2 E5:2 D5:2 B4:2 G#4:2 | A4:2 A4:2 C5:2 A4:2 E5:2 D5:2 C5:2 B4:2 | E5:4 A5:4 C6:2 B5:2 A5:4 | D6:2 C6:2 A5:2 F5:2 D5:2 F5:2 A5:2 C6:2 | B5:2 G#5:2 E5:2 G#5:2 B5:2 D6:2 E6:4',
      leadWave: 'p25', leadVol: 0.21, arp: 'pump', arpVol: 0.065, bass: 'gallop', drums: 'k.hks.h.k.hks.hh'
    },
    fortress: {
      bpm: 150, chords: ['Dm', 'Dm', 'C', 'Bb', 'Gm', 'Dm', 'A', 'A'],
      lead: 'D5:4 F5:2 E5:2 D5:2 A4:2 D5:4 | F5:2 A5:2 D6:2 C6:2 A5:4 F5:4 | E5:4 G5:4 C6:4 B5:4 | Bb4:2 D5:2 F5:2 Bb5:2 A5:4 F5:4 | G5:4 Bb5:2 A5:2 G5:2 F5:2 E5:4 | D5:2 F5:2 A5:2 F5:2 D5:2 E5:2 F5:4 | A5:4 C#6:4 E6:4 C#6:4 | E5:2 A5:2 C#6:2 A5:2 G5:2 F5:2 E5:4',
      leadWave: 'p25', leadVol: 0.2, arp: 'roll', arpVol: 0.06, bass: 'pulse', drums: 'k.hhs.h.k.h.s.hh'
    },
    wily: {
      bpm: 180, chords: ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Cm', 'Db', 'G'],
      lead: 'C5:2 C5:2 Eb5:2 C5:2 G5:2 F5:2 Eb5:2 D5:2 | C5:2 Eb5:2 G5:2 C6:2 Bb5:2 G5:2 Eb5:2 G5:2 | Ab5:2 G5:2 Ab5:2 C6:2 Bb5:2 Ab5:2 G5:2 Eb5:2 | Bb5:2 F5:2 Bb5:2 D6:2 C6:2 Bb5:2 F5:2 D5:2 | Eb5:2 C5:2 Eb5:2 G5:2 C6:2 Bb5:2 G5:2 Eb5:2 | G5:4 C6:4 Eb6:2 D6:2 C6:4 | Db6:2 C6:2 Ab5:2 Db6:2 C6:2 Ab5:2 F5:2 Ab5:2 | G5:2 B5:2 D6:2 B5:2 G5:2 F5:2 D5:2 B4:2',
      leadWave: 'p25', leadVol: 0.21, arp: 'pump', arpVol: 0.065, bass: 'drive', drums: 'k.h.s.h.k.hks.hh'
    },
    ending: {
      bpm: 120, chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'],
      lead: 'E5:4 G5:4 C6:6 B5:2 | A5:4 E5:4 C5:6 E5:2 | F5:4 A5:4 C6:6 A5:2 | G5:4 B5:4 D6:6 B5:2 | C6:4 G5:4 E5:6 G5:2 | A5:4 C6:4 E6:6 D6:2 | F5:4 A5:4 C6:4 D6:4 | G5:4 B5:4 D6:4 E6:4',
      leadWave: 'p50', leadVol: 0.18, arp: 'up', arpVol: 0.06, bass: 'long', drums: 'k...h...s...h...'
    }
  };

  function compileTrack(def) {
    const chords = def.chords.map(parseChord);
    const bars = chords.length, total = bars * 16;
    const leadAt = [];
    for (let i = 0; i < total; i++) leadAt.push([]);
    let st = 0;
    (def.lead || '').trim().split(/\s+/).forEach(function (tok) {
      if (!tok || tok === '|') return;
      const parts = tok.split(':');
      const n = parts[0], dur = parseFloat(parts[1] || '1');
      if (n !== '-' && n !== '.') {
        const s = Math.round(st);
        if (s >= 0 && s < total) leadAt[s].push({ dur: Math.max(1, Math.round(dur)), midi: noteToMidi(n) });
      }
      st += dur;
    });
    let drums = (def.drums || '').replace(/\s+/g, '');
    if (drums.length === 16) drums = drums.repeat(bars);
    else drums = (drums + '................................................................').slice(0, total);
    return { chords: chords, total: total, leadAt: leadAt, drums: drums, def: def };
  }

  function scheduleStep(cur, step, t) {
    const inst = cur.inst, def = inst.def;
    const stepDur = 60 / def.bpm / 4;
    const bar = Math.floor(step / 16) % inst.chords.length;
    const chord = inst.chords[bar];
    const s16 = step % 16;
    // 主旋律
    inst.leadAt[step].forEach(function (ev) {
      osc(def.leadWave || 'p25', mtof(ev.midi), t, ev.dur * stepDur * 0.93, def.leadVol || 0.2, musicBus);
    });
    // 琶音
    if (def.arp) {
      const pat = ARP[def.arp] || ARP.up;
      const idx = pat[step % pat.length];
      const note = chord[idx % 3] + 12;
      osc('p12', mtof(note), t, stepDur * 0.85, def.arpVol || 0.06, musicBus);
    }
    // 贝斯
    if (def.bass) {
      const bp = BASS[def.bass] || BASS.eighth;
      const off = bp[s16];
      if (off !== null && off !== undefined) {
        const root = chord[0] - 12;
        osc('tri', mtof(root + off), t, stepDur * 1.75, 0.34, musicBus);
      }
    }
    // 鼓
    const d = inst.drums[step];
    if (d === 'k') kick(t, 0.32);
    else if (d === 's') snare(t, 0.24);
    else if (d === 'h') hat(t, 0.22, false);
    else if (d === 'o') hat(t, 0.22, true);
  }

  function scheduleMusic() {
    if (!ctx || !cur || ctx.state !== 'running') return;
    const stepDur = 60 / cur.inst.def.bpm / 4;
    const horizon = ctx.currentTime + 0.16;
    let guard = 0;
    while (cur.nextTime < horizon && guard++ < 32) {
      const t = Math.max(cur.nextTime, ctx.currentTime + 0.005);
      scheduleStep(cur, cur.step, t);
      cur.step = (cur.step + 1) % cur.inst.total;
      cur.nextTime = t + stepDur;
    }
  }

  const Music = {
    play: function (id) {
      if (!ctx) { this._pending = id; return; }
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } }
      if (cur && cur.id === id) return;
      this.stop();
      const def = TRACKS[id];
      if (!def) return;
      cur = { id: id, inst: compileTrack(def), step: 0, nextTime: ctx.currentTime + 0.08, timer: 0 };
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(0.9, ctx.currentTime);
      cur.timer = setInterval(scheduleMusic, 30);
      scheduleMusic();
    },
    stop: function () {
      if (cur) {
        clearInterval(cur.timer);
        if (ctx) {
          musicBus.gain.cancelScheduledValues(ctx.currentTime);
          musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
        }
        cur = null;
      }
      this._pending = null;
    },
    current: function () { return cur ? cur.id : null; },
    setDuck: function (v) {
      if (ctx && cur) musicBus.gain.setValueAtTime(v, ctx.currentTime);
    }
  };

  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 24; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.2;
      master.connect(comp); comp.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.gain.value = 0.9; musicBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.gain.value = 0.85; sfxBus.connect(master);
      // 白噪声缓冲
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } }
      // 恢复待播音乐
      if (Music._pending) { const id = Music._pending; Music._pending = null; Music.play(id); }
    } catch (err) {
      ctx = null;
    }
  }

  RM.Audio = {
    init: init,
    get ctx() { return ctx; },
    playSfx: function (name) { if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } } sfx(name); },
    playMusic: function (id) { Music.play(id); },
    stopMusic: function () { Music.stop(); },
    currentMusic: function () { return Music.current(); },
    duck: function (v) { Music.setDuck(v); },
    setMuted: function (v) {
      muted = !!v;
      if (master) master.gain.setTargetAtTime(muted ? 0 : 0.9, ctx.currentTime, 0.01);
    },
    isMuted: function () { return muted; },
    toggleMute: function () { this.setMuted(!muted); return muted; },
    _TRACKS: TRACKS,
    _compile: compileTrack
  };

  // 首次交互解锁音频
  RM.on('gesture', function () { init(); });

  // 页面隐藏时暂停音频
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    try {
      if (document.hidden) ctx.suspend();
      else if (ctx.state === 'suspended') ctx.resume();
    } catch (err) { /* ignore */ }
  });
})();
