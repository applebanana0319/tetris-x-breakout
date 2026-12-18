// Zero-asset Web Audio API Synthesizer for PUYO-TRIS x PIT
// Distinct sonic identities: bubbly/bright synth for Puyo Tetris, punchy/arcane tones for BALL x PIT

export class AudioSynth {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastWallTime = 0;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = m;
  }

  _tone(freq, endFreq, dur, type = 'sine', vol = 0.08, delay = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {
      // ignore audio errors
    }
  }

  _noise(dur, vol = 0.06, highpass = 600) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const bufSize = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = highpass;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(now);
    } catch (_) {}
  }

  handleEvent(ev, playerSide) {
    if (this.muted || !this.ctx) return;
    const isBoth = playerSide === 'both';
    const isTetrisPlayer = isBoth || playerSide === 'tetris' || playerSide === 'typing' || playerSide === 'towerdefense';
    const tetVol = isBoth ? 0.9 : (isTetrisPlayer ? 1.0 : 0.45);
    const pitVol = isBoth ? 0.9 : (isTetrisPlayer ? 0.5 : 1.0);

    switch (ev.type) {
      case 'tetris_move':
        if (isTetrisPlayer) this._tone(420, 480, 0.04, 'triangle', 0.045);
        break;
      case 'tetris_rotate':
        if (isTetrisPlayer) this._tone(520, 680, 0.06, 'sine', 0.06);
        break;
      case 'tetris_hard_drop':
        this._tone(260, 110, 0.09, 'triangle', 0.08 * tetVol);
        break;
      case 'tetris_lock':
        this._tone(320, 240, 0.06, 'sine', 0.05 * tetVol);
        break;
      case 'typing_drop': {
        const len = Math.max(2, Math.min(4, ev.len || 3));
        this._tone(460 + len * 60, 620 + len * 70, 0.075, 'triangle', 0.075 * tetVol);
        this._tone(300, 180, 0.08, 'sine', 0.05 * tetVol, 0.04);
        break;
      }
      case 'typing_miss':
        if (isTetrisPlayer) this._tone(220, 150, 0.09, 'sawtooth', 0.055);
        break;
      case 'tetris_hold':
        if (isTetrisPlayer) {
          this._tone(440, 580, 0.06, 'sine', 0.05);
          this._tone(580, 740, 0.07, 'sine', 0.05, 0.05);
        }
        break;
      case 'tetris_complete': {
        // Bubbly Puyo-style ascending chord!
        const base = 392 * Math.pow(1.12, Math.min(5, (ev.chain || 1) - 1));
        const notes = ev.lines >= 4 ? [1, 1.25, 1.5, 2.0, 2.5] : [1, 1.25, 1.5];
        notes.forEach((mult, idx) => {
          this._tone(base * mult, base * mult * 1.04, 0.16, 'triangle', 0.095 * tetVol, idx * 0.055);
        });
        break;
      }
      case 'paddle_bounce':
        this._tone(210, 340, 0.07, 'square', 0.055 * pitVol);
        break;
      case 'wall_bounce': {
        const t = performance.now();
        if (t - this.lastWallTime > 45) {
          this.lastWallTime = t;
          this._tone(180, 140, 0.04, 'triangle', 0.03 * pitVol);
        }
        break;
      }
      case 'brick_hit':
        this._tone(310, 210, 0.06, 'sawtooth', 0.05 * pitVol);
        break;
      case 'brick_break':
        this._tone(540, 280, 0.09, 'square', 0.06 * pitVol);
        this._noise(0.06, 0.04 * pitVol, 900);
        break;
      case 'gem_pickup':
        this._tone(780, 1180, 0.08, 'sine', 0.055 * pitVol);
        break;
      case 'element_gain':
        this._tone(520, 780, 0.1, 'triangle', 0.07 * pitVol);
        this._tone(780, 1040, 0.14, 'triangle', 0.07 * pitVol, 0.07);
        break;
      case 'fusion':
        this._tone(220, 880, 0.22, 'sawtooth', 0.085);
        this._tone(440, 1320, 0.26, 'triangle', 0.08, 0.06);
        this._noise(0.14, 0.05, 500);
        break;
      case 'explosion':
        this._tone(130, 38, 0.18, 'sawtooth', 0.085 * pitVol);
        this._noise(0.15, 0.07 * pitVol, 250);
        break;
      case 'lightning':
        this._tone(1100, 380, 0.09, 'sawtooth', 0.05 * pitVol);
        this._noise(0.05, 0.04 * pitVol, 1800);
        break;
      case 'ball_miss':
        this._tone(240, 95, 0.22, 'sawtooth', 0.08 * pitVol);
        break;
      case 'powerup':
        this._tone(587, 784, 0.08, 'triangle', 0.08 * pitVol);
        this._tone(784, 1175, 0.12, 'triangle', 0.08 * pitVol, 0.06);
        break;
      case 'debuff':
        this._tone(340, 150, 0.16, 'sawtooth', 0.075);
        this._tone(240, 110, 0.18, 'square', 0.055, 0.08);
        break;
      case 'laser_fire':
        this._tone(960, 420, 0.05, 'sawtooth', 0.032 * pitVol);
        break;
      case 'vulcan_fire':
        this._tone(520, 210, 0.045, 'square', 0.025 * pitVol);
        break;
      case 'blue_laser_fire':
        this._tone(1050, 520, 0.065, 'sawtooth', 0.03 * pitVol);
        break;
      case 'plasma_fire':
        this._tone(680, 920, 0.07, 'triangle', 0.03 * pitVol);
        break;
      case 'bomb_blast':
        this._tone(120, 28, 0.42, 'sawtooth', 0.12);
        this._noise(0.38, 0.09, 180);
        break;
      case 'fighter_hit':
        this._tone(280, 75, 0.25, 'sawtooth', 0.095 * pitVol);
        this._noise(0.18, 0.07 * pitVol, 350);
        break;
      case 'anipang_select':
        this._tone(580, 720, 0.05, 'sine', 0.05 * pitVol);
        break;
      case 'anipang_invalid':
        this._tone(240, 190, 0.08, 'triangle', 0.05 * pitVol);
        break;
      case 'anipang_pop': {
        // Classic ascending Anipang combo chime!
        const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
        const idx = Math.min(scale.length - 1, Math.max(0, (ev.combo || 1) - 1));
        const f = scale[idx];
        this._tone(f, f * 1.15, 0.11, 'sine', 0.085 * pitVol);
        this._tone(f * 1.5, f * 1.6, 0.13, 'triangle', 0.06 * pitVol, 0.045);
        break;
      }
      case 'anipang_special':
        this._tone(660, 1180, 0.16, 'triangle', 0.085 * pitVol);
        this._tone(880, 1480, 0.18, 'sine', 0.07 * pitVol, 0.05);
        break;
      case 'anipang_fever':
        [523, 659, 784, 1046, 1318].forEach((f, idx) => {
          this._tone(f, f * 1.04, 0.18, 'triangle', 0.09, idx * 0.055);
        });
        break;
      // --- 애니팡 vs 타워디펜스 ---
      case 'tower_select':
        if (isTetrisPlayer) this._tone(640, 760, 0.04, 'triangle', 0.04);
        break;
      case 'tower_build':
        this._tone(330, 495, 0.09, 'square', 0.05 * tetVol);
        this._tone(495, 660, 0.08, 'triangle', 0.045 * tetVol, 0.06);
        break;
      case 'tower_merge':
      case 'building_merge':
        [523, 784, 1046].forEach((f, idx) => {
          this._tone(f, f * 1.06, 0.12, 'triangle', 0.07 * (ev.type === 'tower_merge' ? tetVol : pitVol), idx * 0.06);
        });
        break;
      case 'tower_shot':
        if (Math.random() < 0.35) this._tone(900, 700, 0.03, 'triangle', 0.012 * tetVol);
        break;
      case 'tower_zap':
        if (Math.random() < 0.5) this._noise(0.05, 0.02 * tetVol, 2400);
        break;
      case 'tower_boom':
        this._noise(0.12, 0.035 * tetVol, 300);
        break;
      case 'monster_kill':
        if (Math.random() < 0.6) this._tone(760, 1020, 0.05, 'sine', 0.03 * tetVol);
        break;
      case 'base_hit':
        this._tone(180, 110, 0.16, 'sawtooth', 0.06 * tetVol);
        break;
      case 'building_build':
        this._tone(440, 620, 0.08, 'sine', 0.05 * pitVol);
        break;
      case 'building_move':
        this._tone(500, 560, 0.05, 'sine', 0.04 * pitVol);
        break;
      case 'game_over': {
        const won = ev.winner === playerSide;
        const seq = won ? [523, 659, 784, 1046] : [392, 349, 311, 261];
        seq.forEach((f, idx) => {
          this._tone(f, f, 0.22, won ? 'triangle' : 'sawtooth', 0.09, idx * 0.11);
        });
        break;
      }
      default:
        break;
    }
  }
}
