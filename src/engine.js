// Core Shared Game Engine for 테트리스 x 벽돌깨기 (1P & 2P Local Versus)
// Includes:
// - Separated tetrisGrid (clean clears + D2 2-block Domino) & pitGrid (frontline push + hole penetration)
// - 6 Breakout Power-Up Drops: wide, multi, haste, pierce (timed), shield, laser
// - 5 Tetris Timed Debuffs on line clears: armor (2-hit guard), ballSlow, paddleSlow, blind, shrink
// - 4 Elemental Orbs & 10 Fusion Super Balls

export const COLS = 10;
export const ROWS = 22;
export const INITIAL_COMPLETE_ROWS = 4;
export const DEADLINE_ROW = 14;
export const WIN_HEIGHT = DEADLINE_ROW + 1; // 15
export const PADDLE_Y = 20.3;
export const PADDLE_H = 0.48;
export const BASE_PADDLE_W = 2.45;
export const BALL_RADIUS = 0.27;

export const PIECE_NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'D2'];

const BASE_SHAPES = {
  I: [
    [[0, 2], [1, 2], [2, 2], [3, 2]],
    [[2, 3], [2, 2], [2, 1], [2, 0]],
    [[0, 1], [1, 1], [2, 1], [3, 1]],
    [[1, 3], [1, 2], [1, 1], [1, 0]],
  ],
  O: [
    [[1, 2], [2, 2], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [2, 1]],
  ],
  T: [
    [[1, 2], [0, 1], [1, 1], [2, 1]],
    [[1, 2], [1, 1], [2, 1], [1, 0]],
    [[0, 1], [1, 1], [2, 1], [1, 0]],
    [[1, 2], [0, 1], [1, 1], [1, 0]],
  ],
  S: [
    [[1, 2], [2, 2], [0, 1], [1, 1]],
    [[1, 2], [1, 1], [2, 1], [2, 0]],
    [[1, 1], [2, 1], [0, 0], [1, 0]],
    [[0, 2], [0, 1], [1, 1], [1, 0]],
  ],
  Z: [
    [[0, 2], [1, 2], [1, 1], [2, 1]],
    [[2, 2], [1, 1], [2, 1], [1, 0]],
    [[0, 1], [1, 1], [1, 0], [2, 0]],
    [[1, 2], [0, 1], [1, 1], [0, 0]],
  ],
  J: [
    [[0, 2], [0, 1], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [1, 0]],
    [[0, 1], [1, 1], [2, 1], [2, 0]],
    [[1, 2], [1, 1], [0, 0], [1, 0]],
  ],
  L: [
    [[2, 2], [0, 1], [1, 1], [2, 1]],
    [[1, 2], [1, 1], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1], [0, 0]],
    [[0, 2], [1, 2], [1, 1], [1, 0]],
  ],
  D2: [
    [[1, 1], [2, 1]],
    [[1, 2], [1, 1]],
    [[1, 1], [2, 1]],
    [[1, 2], [1, 1]],
  ],
};

const KICKS_JLSTZ = {
  '0>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1>0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1>2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3>2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3>0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

const KICKS_I = {
  '0>1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1>0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1>2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2>1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2>3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3>2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3>0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0>3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

const KICKS_D2 = {
  '0>1': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
  '1>0': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '1>2': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '2>1': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
  '2>3': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
  '3>2': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '3>0': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '0>3': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
};

export const ELEMENTS = ['fire', 'lightning', 'split', 'phantom'];

export const ELEMENT_INFO = {
  fire: { name: '화염', short: 'FIRE', color: '#ff5722', glow: '#ff9800', icon: '🔥' },
  lightning: { name: '번개', short: 'ZAP', color: '#38bdf8', glow: '#7dd3fc', icon: '⚡' },
  split: { name: '분열', short: 'SPLIT', color: '#4ade80', glow: '#86efac', icon: '✳' },
  phantom: { name: '유령', short: 'GHOST', color: '#e879f9', glow: '#f0abfc', icon: '👻' },
};

// Breakout Power-Up Items (6 types!)
export const POWERUP_TYPES = ['wide', 'multi', 'haste', 'pierce', 'shield', 'laser'];
export const POWERUP_INFO = {
  wide: { name: '막대 확장', short: 'WIDE', icon: '↔', color: '#10b981', dur: 10.0 },
  multi: { name: '멀티볼 +2', short: 'BALL+', icon: '✦', color: '#06b6d4', dur: 0 },
  haste: { name: '볼 가속', short: 'FAST', icon: '⚡', color: '#f59e0b', dur: 8.0 },
  pierce: { name: '벽돌 관통', short: 'PIERCE', icon: '🗡', color: '#d946ef', dur: 5.5 },
  shield: { name: '바닥 방벽', short: 'SHIELD', icon: '🛡', color: '#38bdf8', dur: 12.0 },
  laser: { name: '쌍발 레이저', short: 'LASER', icon: '🔫', color: '#f43f5e', dur: 6.5 },
};

// Tetris Debuff Skills sent on line clears (5 types!)
export const DEBUFF_TYPES = ['armor', 'ballSlow', 'paddleSlow', 'blind', 'shrink'];
export const DEBUFF_INFO = {
  armor: { name: '철벽 2타 방어', icon: '🧱', color: '#eab308', dur: 8.0 },
  ballSlow: { name: '볼 감속', icon: '🐢', color: '#60a5fa', dur: 7.0 },
  paddleSlow: { name: '막대 감속', icon: '🕸', color: '#a855f7', dur: 6.5 },
  blind: { name: '암흑 장막', icon: '🌑', color: '#94a3b8', dur: 4.8 },
  shrink: { name: '막대 축소', icon: '🔻', color: '#ef4444', dur: 7.5 },
};

export const FUSION_RECIPES = {
  'fire+fire': { id: 'inferno', name: '인페르노 폭탄', desc: '광역 5×3 대폭발', color: '#ff3d00' },
  'lightning+lightning': { id: 'thunderstorm', name: '선더스톰', desc: '최대 5연쇄 낙뢰', color: '#0ea5e9' },
  'split+split': { id: 'swarm_nova', name: '스웜 노바', desc: '미니볼 4개 대분열', color: '#22c55e' },
  'phantom+phantom': { id: 'void_piercer', name: '보이드 관통탄', desc: '6연속 벽돌 관통', color: '#d946ef' },
  'fire+lightning': { id: 'plasma_storm', name: '플라즈마 폭풍', desc: '폭발 + 3연쇄 감전', color: '#facc15' },
  'fire+split': { id: 'cluster_bomb', name: '클러스터 폭탄', desc: '폭발성 미니볼 분열', color: '#fb923c' },
  'fire+phantom': { id: 'magma_drill', name: '마그마 드릴', desc: '관통하며 연쇄 폭발', color: '#f43f5e' },
  'lightning+split': { id: 'arc_swarm', name: '아크 스웜', desc: '감전 미니볼 분열', color: '#2dd4bf' },
  'lightning+phantom': { id: 'holy_laser', name: '성광 레이저', desc: '관통 + 주변 감전', color: '#fef08a' },
  'phantom+split': { id: 'ghost_volley', name: '고스트 볼리', desc: '관통하며 미니볼 생성', color: '#c084fc' },
};

export function getFusionRecipe(e1, e2) {
  const key = [e1, e2].sort().join('+');
  return FUSION_RECIPES[key] || FUSION_RECIPES['fire+lightning'];
}

export function getPieceCells(type, rot, x, y) {
  const shape = BASE_SHAPES[type][((rot % 4) + 4) % 4];
  return shape.map(([dx, dy]) => [x + dx, y + dy]);
}

export class GameEngine {
  constructor(options = {}) {
    this.mode = options.mode || '1p';
    this.playerSide = options.playerSide || 'tetris';
    this.difficulty = options.difficulty || 'normal';
    this.onEvent = options.onEvent || (() => {});
    this.reset();
  }

  reset() {
    this.tetrisGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.pitGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.time = 0;
    this.status = 'playing';
    this.winner = null;
    this.winReason = '';

    for (let r = 0; r < INITIAL_COMPLETE_ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        this.pitGrid[r][c] = {
          state: 'complete',
          colorId: (r * 2 + Math.floor(c / 2)) % 8,
          hp: 1,
          maxHp: 1,
          armorHit: 0, // tracks 2-hit guard during Tetris 'armor' debuff
          hitFlash: 0,
          squash: 0,
          seed: Math.random(),
          isOjama: false,
        };
      }
    }

    // Tetris state
    this.bag = [];
    this.nextQueue = [];
    for (let i = 0; i < 4; i++) this.nextQueue.push(this._drawFromBag());
    this.holdPiece = null;
    this.holdUsed = false;
    this.activePiece = null;
    this.fallTimer = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    this.tetrisChain = 0;
    this.tetrisChainTimer = 0;
    this.tetrisLinesTotal = 0;
    this.tetrisDanger = false;
    this.lineClearFlashes = [];

    // Breakout state
    this.paddle = {
      x: COLS / 2,
      w: BASE_PADDLE_W,
      slowTimer: 0,
      hitFlash: 0,
      vx: 0,
    };
    this.balls = [];
    this.gems = [];
    this.powerups = []; // falling Breakout power-up capsules
    this.lasers = [];   // upward laser bolts from 'laser' buff
    this.laserCooldown = 0;

    // Active timed buffs (Breakout) & debuffs (from Tetris)
    this.effects = {
      // Breakout Buffs
      wide: 0,
      haste: 0,
      pierce: 0,
      shield: 0,
      shieldSaves: 0,
      laser: 0,
      // Tetris Debuffs
      armor: 0,
      ballSlow: 0,
      paddleSlow: 0,
      blind: 0,
      shrink: 0,
    };

    this.xp = 0;
    this.xpMax = 6;
    this.elementSlots = [];
    this.activeImbue = null;
    this.imbueTimer = 0;
    this.reloadTimer = 0;
    this.companionReloadTimer = 0;
    this.bricksBrokenTotal = 0;
    this.fusionsUsed = 0;
    this.itemsCollected = 0;
    this.debuffsSent = 0;
    this.ballIdSeq = 1;

    // Visual FX
    this.particles = [];
    this.popups = [];
    this.lightningArcs = [];
    this.shockwaves = [];
    this.shakeTetris = 0;
    this.shakePit = 0;
    this.suddenDeathLevel = 0;

    this._spawnNextPiece();
    this._spawnMainBall(false, -0.25);
    this._spawnCompanionBall(0.28);
  }

  _drawFromBag() {
    if (this.bag.length === 0) {
      this.bag = ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'D2', 'D2'];
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop();
  }

  getCompleteStats() {
    let count = 0;
    let maxRow = -1;
    let totalHp = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.pitGrid[r][c];
        if (cell) {
          count++;
          totalHp += cell.hp;
          if (r > maxRow) maxRow = r;
        }
      }
    }
    return { count, totalHp, height: maxRow + 1, maxRow };
  }

  getSpeedMultiplier() {
    if (this.time < 75) return 1.0;
    return 1.0 + Math.min(0.55, (this.time - 75) / 140);
  }

  // Returns list of currently active timed buffs & debuffs for HUD display
  getActiveEffectsList() {
    const list = [];
    for (const k of ['wide', 'haste', 'pierce', 'shield', 'laser']) {
      if (this.effects[k] > 0) {
        const info = POWERUP_INFO[k];
        list.push({ id: k, kind: 'buff', icon: info.icon, name: info.name, color: info.color, time: this.effects[k] });
      }
    }
    for (const k of DEBUFF_TYPES) {
      if (this.effects[k] > 0) {
        const info = DEBUFF_INFO[k];
        list.push({ id: k, kind: 'debuff', icon: info.icon, name: info.name, color: info.color, time: this.effects[k] });
      }
    }
    return list;
  }

  // --- Tetris Core ---
  isValidPosition(type, rot, x, y) {
    const cells = getPieceCells(type, rot, x, y);
    for (const [cx, cy] of cells) {
      if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) return false;
      if (this.tetrisGrid[cy][cx] !== null) return false;
    }
    return true;
  }

  getGhostY() {
    if (!this.activePiece) return 0;
    let gy = this.activePiece.y;
    while (this.isValidPosition(this.activePiece.type, this.activePiece.rot, this.activePiece.x, gy - 1)) gy--;
    return gy;
  }

  _spawnNextPiece() {
    const type = this.nextQueue.shift();
    this.nextQueue.push(this._drawFromBag());
    const colorId = PIECE_NAMES.indexOf(type);
    const spawnX = 3;
    const spawnY = 18;
    this.activePiece = { type, rot: 0, x: spawnX, y: spawnY, colorId };
    this.fallTimer = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    this.holdUsed = false;

    if (!this.isValidPosition(type, 0, spawnX, spawnY)) {
      if (this.isValidPosition(type, 0, spawnX, spawnY + 1)) {
        this.activePiece.y = spawnY + 1;
      } else {
        this._endGame('breakout', '테트리스 진영 천장 초과 (TOP OUT!)');
      }
    }
  }

  movePiece(dx) {
    if (this.status !== 'playing' || !this.activePiece) return false;
    const p = this.activePiece;
    if (this.isValidPosition(p.type, p.rot, p.x + dx, p.y)) {
      p.x += dx;
      this._resetLockIfGrounded();
      this.onEvent({ type: 'tetris_move' });
      return true;
    }
    return false;
  }

  rotatePiece(dir = 1) {
    if (this.status !== 'playing' || !this.activePiece) return false;
    const p = this.activePiece;
    const oldRot = p.rot;
    const newRot = (((oldRot + dir) % 4) + 4) % 4;
    if (p.type === 'O') return true;
    const key = `${oldRot}>${newRot}`;
    const kicks = p.type === 'I' ? KICKS_I[key] : (p.type === 'D2' ? KICKS_D2[key] : KICKS_JLSTZ[key]);
    for (const [kx, ky] of kicks) {
      if (this.isValidPosition(p.type, newRot, p.x + kx, p.y + ky)) {
        p.x += kx;
        p.y += ky;
        p.rot = newRot;
        this._resetLockIfGrounded();
        this.onEvent({ type: 'tetris_rotate' });
        return true;
      }
    }
    return false;
  }

  softDropStep() {
    if (this.status !== 'playing' || !this.activePiece) return false;
    const p = this.activePiece;
    if (this.isValidPosition(p.type, p.rot, p.x, p.y - 1)) {
      p.y -= 1;
      this.fallTimer = 0;
      return true;
    }
    return false;
  }

  hardDrop() {
    if (this.status !== 'playing' || !this.activePiece) return;
    const p = this.activePiece;
    let dropped = 0;
    while (this.isValidPosition(p.type, p.rot, p.x, p.y - 1)) {
      p.y -= 1;
      dropped++;
    }
    this.onEvent({ type: 'tetris_hard_drop', dropped });
    this._lockActivePiece();
  }

  holdActivePiece() {
    if (this.status !== 'playing' || !this.activePiece || this.holdUsed) return false;
    const currentType = this.activePiece.type;
    if (this.holdPiece === null) {
      this.holdPiece = currentType;
      this._spawnNextPiece();
    } else {
      const swapped = this.holdPiece;
      this.holdPiece = currentType;
      const colorId = PIECE_NAMES.indexOf(swapped);
      this.activePiece = { type: swapped, rot: 0, x: 3, y: 18, colorId };
      this.fallTimer = 0;
      this.lockTimer = 0;
      this.lockResets = 0;
    }
    this.holdUsed = true;
    this.onEvent({ type: 'tetris_hold' });
    return true;
  }

  _resetLockIfGrounded() {
    if (!this.activePiece) return;
    const p = this.activePiece;
    if (!this.isValidPosition(p.type, p.rot, p.x, p.y - 1) && this.lockResets < 12) {
      this.lockTimer = 0;
      this.lockResets++;
    }
  }

  _lockActivePiece() {
    const p = this.activePiece;
    if (!p) return;
    const cells = getPieceCells(p.type, p.rot, p.x, p.y);
    for (const [cx, cy] of cells) {
      if (cy >= 0 && cy < ROWS && cx >= 0 && cx < COLS) {
        this.tetrisGrid[cy][cx] = {
          state: 'unfinished',
          colorId: p.colorId,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
          squash: 1.0,
          seed: Math.random(),
        };
      }
    }
    this.onEvent({ type: 'tetris_lock' });
    this._resolveLineCompletions();
    if (this.status === 'playing') this._spawnNextPiece();
  }

  _triggerTetrisDebuffs(count, bonusDur, puyoPopY, frontY) {
    // Pick unique random debuffs from DEBUFF_TYPES (preferring ones not currently active)
    const inactive = DEBUFF_TYPES.filter((d) => this.effects[d] <= 0.5);
    const pool = inactive.length >= count ? [...inactive] : [...DEBUFF_TYPES];
    const applied = [];

    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const debuff = pool.splice(idx, 1)[0];
      const info = DEBUFF_INFO[debuff];
      this.effects[debuff] = Math.max(this.effects[debuff], info.dur + bonusDur);

      // Opposing buff cancellations for tactical counterplay!
      if (debuff === 'shrink') this.effects.wide = 0;
      if (debuff === 'ballSlow') this.effects.haste = 0;

      applied.push(info);
      this.debuffsSent++;
    }

    if (applied.length > 0) {
      const text = applied.map((a) => `${a.icon} ${a.name}!`).join(' + ');
      this._spawnPopup(COLS / 2, Math.min(18, puyoPopY + 1.1), `방해: ${text}`, applied[0].color, 'puyo', 1.05);
      this._spawnPopup(COLS / 2, Math.min(PADDLE_Y - 2, frontY + 1.3), `디버프! ${text}`, applied[0].color, 'pit', 1.12);
      this.onEvent({ type: 'debuff', debuffs: applied });
    }
  }

  _resolveLineCompletions() {
    const clearedRows = [];
    for (let r = 0; r < ROWS; r++) {
      if (this.tetrisGrid[r].every((cell) => cell !== null)) clearedRows.push(r);
    }
    const k = clearedRows.length;
    if (k === 0) return;

    this.tetrisChain = this.tetrisChainTimer > 0 ? this.tetrisChain + 1 : 1;
    this.tetrisChainTimer = 9.0;
    this.tetrisLinesTotal += k;

    const clearedColorRows = clearedRows.map((r) => this.tetrisGrid[r].map((cell) => cell.colorId));

    for (const r of clearedRows) {
      this.lineClearFlashes.push({ r, alpha: 1.0 });
      for (let c = 0; c < COLS; c++) this._spawnParticles(c + 0.5, r + 0.5, '#ffbe0b', 3, 'puyo');
    }

    // 1) Clear completed rows from tetrisGrid & drop upper blocks down
    const removedSet = new Set(clearedRows);
    const remaining = [];
    for (let r = 0; r < ROWS; r++) {
      if (!removedSet.has(r)) remaining.push(this.tetrisGrid[r]);
    }
    while (remaining.length < ROWS) remaining.push(Array(COLS).fill(null));
    this.tetrisGrid = remaining;

    // 2) Push k new Complete rows into pitGrid at row 0..k-1
    const nextPit = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (let r = 0; r < ROWS - k; r++) nextPit[r + k] = this.pitGrid[r];

    for (let i = 0; i < k; i++) {
      const colors = clearedColorRows[i];
      for (let c = 0; c < COLS; c++) {
        let hp = 1;
        let isOjama = false;
        if (k === 2) hp = (c + i) % 3 === 0 ? 2 : 1;
        else if (k === 3) { hp = (c + i) % 2 === 0 ? 2 : 1; isOjama = c % 3 === 1; }
        else if (k >= 4) { hp = i === 0 ? 3 : 2; isOjama = true; }
        if (this.tetrisChain >= 3 && hp < 3 && (c + i) % 3 === 0) hp++;

        nextPit[i][c] = {
          state: 'complete',
          colorId: colors ? colors[c] : (i + c) % 8,
          hp,
          maxHp: hp,
          armorHit: 0,
          hitFlash: 0.5,
          squash: 1.0,
          seed: Math.random(),
          isOjama,
        };
      }
    }
    this.pitGrid = nextPit;

    for (const b of this.balls) {
      if (b.y < DEADLINE_ROW + 2) b.y = Math.min(PADDLE_Y - 1.0, b.y + k);
    }
    this._ejectOverlappingBalls();

    if (this.tetrisChain >= 2) this._repairRandomHoles(Math.min(this.tetrisChain - 1, 3));

    const stats = this.getCompleteStats();
    const frontY = Math.max(1, stats.height);
    const puyoPopY = Math.max(2, clearedRows[clearedRows.length - 1] + 1);

    // Trigger Tetris Timed Debuffs!
    if (k === 1) {
      if (this.tetrisChain >= 2 || Math.random() < 0.65) {
        this._triggerTetrisDebuffs(1, 0, puyoPopY, frontY);
      }
      const label = this.tetrisChain >= 2 ? `${this.tetrisChain} CHAIN! (+1줄)` : 'LINE PUSH! (+1줄)';
      this._spawnPopup(COLS / 2, puyoPopY, label, this.tetrisChain >= 2 ? '#ffbe0b' : '#2ec4b6', 'puyo', 1.0);
      this.shakePit = Math.max(this.shakePit, 0.16);
    } else if (k === 2) {
      this._triggerTetrisDebuffs(1, 1.5, puyoPopY, frontY);
      this._spawnPopup(COLS / 2, puyoPopY, 'DOUBLE! (+2줄)', '#ffbe0b', 'puyo', 1.12);
      this.shakePit = Math.max(this.shakePit, 0.24);
    } else if (k === 3) {
      this._triggerTetrisDebuffs(2, 1.0, puyoPopY, frontY);
      this._spawnPopup(COLS / 2, puyoPopY, 'TRIPLE! (+3줄)', '#f59e0b', 'puyo', 1.2);
      this.shakePit = Math.max(this.shakePit, 0.4);
    } else {
      // 4-line TETRIS FEVER: 2 strong debuffs + Repel Shockwave!
      this._triggerTetrisDebuffs(2, 2.0, puyoPopY, frontY);
      for (const b of this.balls) {
        if (b.y < stats.height + 1.5) {
          b.y = Math.min(PADDLE_Y - 1.5, stats.height + 1.2);
          b.vy = Math.abs(b.vy);
        }
      }
      this.shockwaves.push({ x: COLS / 2, y: frontY, r: 0.5, maxR: 8.5, alpha: 1, color: '#ffbe0b', view: 'pit' });
      this.shakeTetris = 0.45;
      this.shakePit = 0.7;
      this._spawnPopup(COLS / 2, puyoPopY, 'TETRIS FEVER!! (+4줄)', '#ff4d6d', 'puyo', 1.38);
    }

    for (let c = 0; c < COLS; c++) {
      this._spawnParticles(c + 0.5, Math.max(0.5, frontY - 0.5), '#ffbe0b', 3, 'pit');
    }

    this.onEvent({ type: 'tetris_complete', lines: k, chain: this.tetrisChain });

    if (stats.height >= WIN_HEIGHT) {
      this._endGame('tetris', `Complete 벽돌이 데드라인(${WIN_HEIGHT}줄)을 돌파했습니다!`);
    }
  }

  _repairRandomHoles(count) {
    const stats = this.getCompleteStats();
    if (stats.height <= 0) return;
    const holes = [];
    for (let r = 0; r < stats.height; r++) {
      for (let c = 0; c < COLS; c++) {
        if (this.pitGrid[r][c] === null) holes.push([r, c]);
      }
    }
    for (let i = 0; i < count && holes.length > 0; i++) {
      const idx = Math.floor(Math.random() * holes.length);
      const [r, c] = holes.splice(idx, 1)[0];
      this.pitGrid[r][c] = {
        state: 'complete',
        colorId: (r + c) % 8,
        hp: 1,
        maxHp: 1,
        armorHit: 0,
        hitFlash: 0.6,
        squash: 1.0,
        seed: Math.random(),
        isOjama: false,
      };
      this._spawnParticles(c + 0.5, r + 0.5, '#2ec4b6', 6, 'pit');
    }
  }

  _ejectOverlappingBalls() {
    for (const b of this.balls) {
      const c = Math.floor(b.x);
      const r = Math.floor(b.y);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.pitGrid[r][c]) {
        let nr = r + 1;
        while (nr < ROWS - 2 && this.pitGrid[nr][c]) nr++;
        b.y = Math.min(PADDLE_Y - 0.8, nr + 0.5);
        b.vy = Math.abs(b.vy);
      }
    }
  }

  // --- Breakout Core ---
  _getPaddleSpeedFactor() {
    return this.effects.paddleSlow > 0 ? 0.48 : 1.0;
  }

  _getTargetPaddleWidth() {
    if (this.effects.wide > 0 && this.effects.shrink <= 0) return 3.85;
    if (this.effects.shrink > 0 && this.effects.wide <= 0) return 1.48;
    return BASE_PADDLE_W;
  }

  setPaddleTargetX(targetX, dt, maxSpeed = 55) {
    if (this.status !== 'playing') return;
    const halfW = this.paddle.w / 2;
    const clamped = Math.max(halfW, Math.min(COLS - halfW, targetX));
    const step = maxSpeed * this._getPaddleSpeedFactor() * dt;
    const diff = clamped - this.paddle.x;
    if (Math.abs(diff) <= step) {
      this.paddle.vx = diff / Math.max(dt, 0.001);
      this.paddle.x = clamped;
    } else {
      const dir = Math.sign(diff);
      this.paddle.vx = dir * maxSpeed * this._getPaddleSpeedFactor();
      this.paddle.x += dir * step;
    }
  }

  movePaddleByDir(dir, dt, speed = 26.0) {
    if (this.status !== 'playing') return;
    const halfW = this.paddle.w / 2;
    const nextX = this.paddle.x + dir * speed * this._getPaddleSpeedFactor() * dt;
    const clamped = Math.max(halfW, Math.min(COLS - halfW, nextX));
    this.paddle.vx = (clamped - this.paddle.x) / Math.max(dt, 0.001);
    this.paddle.x = clamped;
  }

  _spawnMainBall(withPenalty = false, angleOffset = null) {
    const offset = angleOffset !== null ? angleOffset : (Math.random() - 0.5) * 0.6;
    const angle = (-Math.PI / 2) + offset;
    const speed = 15.2 * this.getSpeedMultiplier();
    this.balls.push({
      id: this.ballIdSeq++,
      x: this.paddle.x,
      y: PADDLE_Y - PADDLE_H / 2 - BALL_RADIUS - 0.05,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS,
      isMain: true,
      isCompanion: false,
      element: this.activeImbue,
      elementCharges: this.activeImbue ? 3 : 0,
      fusion: null,
      pierceLeft: this.activeImbue === 'phantom' ? 3 : 0,
      ttl: Infinity,
      trail: [],
    });
    if (withPenalty) this._applyBallMissPenalty();
    this.onEvent({ type: 'ball_launch' });
  }

  _spawnCompanionBall(angleOffset = null) {
    const offset = angleOffset !== null ? angleOffset : (Math.random() - 0.5) * 0.7;
    const angle = (-Math.PI / 2) + offset;
    const speed = 14.6 * this.getSpeedMultiplier();
    this.balls.push({
      id: this.ballIdSeq++,
      x: this.paddle.x + (offset >= 0 ? 0.35 : -0.35),
      y: PADDLE_Y - PADDLE_H / 2 - BALL_RADIUS - 0.08,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS * 0.9,
      isMain: false,
      isCompanion: true,
      element: this.activeImbue,
      elementCharges: this.activeImbue ? 2 : 0,
      fusion: null,
      pierceLeft: this.activeImbue === 'phantom' ? 2 : 0,
      ttl: Infinity,
      trail: [],
    });
  }

  _applyBallMissPenalty() {
    const stats = this.getCompleteStats();
    if (stats.count === 0) return;
    const candidates = [];
    for (let r = Math.max(0, stats.height - 2); r < stats.height; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.pitGrid[r][c];
        if (cell && cell.hp < 3) candidates.push([r, c, cell]);
      }
    }
    for (let i = 0; i < 2 && candidates.length > 0; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const [r, c, cell] = candidates.splice(idx, 1)[0];
      cell.hp++;
      cell.maxHp = Math.max(cell.maxHp, cell.hp);
      cell.hitFlash = 0.6;
      this._spawnParticles(c + 0.5, r + 0.5, '#f59e0b', 5, 'pit');
    }
    this._spawnPopup(this.paddle.x, PADDLE_Y - 1.2, '재장전! (적 벽돌 강화)', '#ef4444', 'pit', 0.95);
  }

  _collectPowerup(pu) {
    const info = POWERUP_INFO[pu.type];
    this.itemsCollected++;
    this._spawnParticles(pu.x, PADDLE_Y, info.color, 12, 'pit');
    this._spawnPopup(pu.x, PADDLE_Y - 1.1, `${info.icon} ${info.name}!`, info.color, 'pit', 1.15);
    this.onEvent({ type: 'powerup', powerup: pu.type });

    switch (pu.type) {
      case 'wide':
        this.effects.shrink = 0; // cleanse shrink debuff!
        this.effects.wide = info.dur;
        break;
      case 'multi':
        this._spawnBabyBall(this.paddle.x - 0.3, PADDLE_Y - 0.6, this.activeImbue);
        this._spawnBabyBall(this.paddle.x + 0.3, PADDLE_Y - 0.6, this.activeImbue);
        break;
      case 'haste':
        this.effects.ballSlow = 0; // cleanse ballSlow debuff!
        this.effects.haste = info.dur;
        break;
      case 'pierce':
        this.effects.pierce = info.dur;
        break;
      case 'shield':
        this.effects.shield = info.dur;
        this.effects.shieldSaves = 3;
        break;
      case 'laser':
        this.effects.laser = info.dur;
        this.laserCooldown = 0.05;
        break;
    }
  }

  triggerFusion() {
    if (this.status !== 'playing' || this.elementSlots.length < 2) return false;
    const [e1, e2] = this.elementSlots;
    const recipe = getFusionRecipe(e1, e2);
    this.elementSlots = [];
    this.fusionsUsed++;

    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 0.45;
    const speed = 16.8 * this.getSpeedMultiplier();
    const pierceMap = { void_piercer: 6, magma_drill: 4, holy_laser: 4, ghost_volley: 4 };

    this.balls.push({
      id: this.ballIdSeq++,
      x: this.paddle.x,
      y: PADDLE_Y - PADDLE_H / 2 - 0.35,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS * 1.22,
      isMain: false,
      isCompanion: false,
      element: null,
      elementCharges: 0,
      fusion: recipe.id,
      fusionColor: recipe.color,
      pierceLeft: pierceMap[recipe.id] || 0,
      splitCharges: (recipe.id === 'swarm_nova' || recipe.id === 'cluster_bomb' || recipe.id === 'arc_swarm' || recipe.id === 'ghost_volley') ? 2 : 0,
      ttl: 9.5,
      trail: [],
    });

    this.shockwaves.push({ x: this.paddle.x, y: PADDLE_Y - 0.3, r: 0.3, maxR: 4.0, alpha: 1, color: recipe.color, view: 'pit' });
    this.shakePit = Math.max(this.shakePit, 0.35);
    this._spawnPopup(this.paddle.x, PADDLE_Y - 1.4, `FUSION: ${recipe.name}!`, recipe.color, 'pit', 1.2);
    this.onEvent({ type: 'fusion', recipe });
    return true;
  }

  _spawnBabyBall(x, y, element = null) {
    if (this.balls.length >= 12) return;
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.4;
    const speed = 14.2 * this.getSpeedMultiplier();
    this.balls.push({
      id: this.ballIdSeq++,
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS * 0.8,
      isMain: false,
      isCompanion: false,
      element,
      elementCharges: element ? 2 : 0,
      fusion: null,
      pierceLeft: 0,
      ttl: 10.0,
      trail: [],
    });
  }

  _damageBrick(r, c, dmg = 1, sourceColor = '#ffffff', ignoreArmor = false) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
    const cell = this.pitGrid[r][c];
    if (!cell) return false;

    // Tetris 'armor' debuff (2-hit guard!): first hit absorbs 1 damage & flashes GUARD!
    if (!ignoreArmor && this.effects.armor > 0 && dmg === 1) {
      if (cell.armorHit < 1) {
        cell.armorHit = 1;
        cell.hitFlash = 0.85;
        this._spawnPopup(c + 0.5, r + 0.5, '방어!', '#eab308', 'pit', 0.78);
        this._spawnParticles(c + 0.5, r + 0.5, '#eab308', 4, 'pit');
        this.onEvent({ type: 'brick_hit', r, c, hp: cell.hp });
        return false;
      } else {
        cell.armorHit = 0; // 2nd hit breaks through!
      }
    }

    cell.hp -= dmg;
    cell.hitFlash = 1.0;

    this._spawnPopup(c + 0.5, r + 0.5, `-${dmg}`, sourceColor, 'pit', 0.85);
    this._spawnParticles(c + 0.5, r + 0.5, sourceColor, cell.hp <= 0 ? 10 : 4, 'pit');

    if (cell.hp <= 0) {
      this.pitGrid[r][c] = null;
      this.bricksBrokenTotal++;
      this.onEvent({ type: 'brick_break', r, c });

      // Drop Power-Up Capsule (16% normal, 55% armored)
      if (this.powerups.length < 3 && (cell.maxHp >= 3 ? Math.random() < 0.55 : Math.random() < 0.16)) {
        const type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
        this.powerups.push({
          x: c + 0.5,
          y: r + 0.5,
          vy: 4.7,
          type,
          phase: Math.random() * Math.PI * 2,
        });
      } else if (cell.maxHp >= 2 || Math.random() < 0.55) {
        this.gems.push({
          x: c + 0.5,
          y: r + 0.5,
          vy: 5.8 + Math.random() * 1.5,
          value: cell.maxHp >= 2 ? 2 : 1,
          color: cell.maxHp >= 2 ? '#facc15' : '#38bdf8',
          phase: Math.random() * Math.PI * 2,
        });
      }
      return true;
    } else {
      this.onEvent({ type: 'brick_hit', r, c, hp: cell.hp });
      return false;
    }
  }

  _applyBallSpecialEffect(ball, hitR, hitC) {
    if (ball.element) {
      if (ball.element === 'fire') this._explodeArea(hitR, hitC, 1, 1, 1, '#ff5722');
      else if (ball.element === 'lightning') this._chainLightning(hitR, hitC, 2, 1, '#38bdf8');
      else if (ball.element === 'split') {
        this._spawnBabyBall(ball.x, ball.y, null);
        this._spawnBabyBall(ball.x, ball.y, null);
      }
      ball.elementCharges = (ball.elementCharges || 1) - 1;
      if (ball.elementCharges <= 0) ball.element = null;
    }

    if (!ball.fusion) return;
    switch (ball.fusion) {
      case 'inferno': this._explodeArea(hitR, hitC, 2, 1, 1, '#ff3d00'); break;
      case 'thunderstorm': this._chainLightning(hitR, hitC, 5, 1, '#0ea5e9'); break;
      case 'swarm_nova':
        if (ball.splitCharges > 0) {
          ball.splitCharges--;
          for (let i = 0; i < 3; i++) this._spawnBabyBall(ball.x, ball.y, null);
        }
        break;
      case 'plasma_storm':
        this._explodeArea(hitR, hitC, 1, 1, 1, '#facc15');
        this._chainLightning(hitR, hitC, 3, 1, '#38bdf8');
        break;
      case 'cluster_bomb':
        this._explodeArea(hitR, hitC, 1, 1, 1, '#fb923c');
        if (ball.splitCharges > 0) {
          ball.splitCharges--;
          this._spawnBabyBall(ball.x, ball.y, 'fire');
          this._spawnBabyBall(ball.x, ball.y, 'fire');
        }
        break;
      case 'magma_drill': this._explodeArea(hitR, hitC, 1, 1, 1, '#f43f5e'); break;
      case 'arc_swarm':
        this._chainLightning(hitR, hitC, 2, 1, '#2dd4bf');
        if (ball.splitCharges > 0) {
          ball.splitCharges--;
          this._spawnBabyBall(ball.x, ball.y, 'lightning');
          this._spawnBabyBall(ball.x, ball.y, 'lightning');
        }
        break;
      case 'holy_laser': this._chainLightning(hitR, hitC, 3, 1, '#fef08a'); break;
      case 'ghost_volley':
        if (ball.splitCharges > 0) {
          ball.splitCharges--;
          this._spawnBabyBall(ball.x, ball.y, null);
          this._spawnBabyBall(ball.x, ball.y, null);
        }
        break;
    }
  }

  _explodeArea(cr, cc, rx, ry, dmg, color) {
    this.shockwaves.push({ x: cc + 0.5, y: cr + 0.5, r: 0.2, maxR: Math.max(rx, ry) + 0.9, alpha: 0.9, color, view: 'pit' });
    for (let dr = -ry; dr <= ry; dr++) {
      for (let dc = -rx; dc <= rx; dc++) {
        if (dr === 0 && dc === 0) continue;
        this._damageBrick(cr + dr, cc + dc, dmg, color, true);
      }
    }
    this.shakePit = Math.max(this.shakePit, 0.22);
    this.onEvent({ type: 'explosion' });
  }

  _chainLightning(cr, cc, jumps, dmg, color) {
    let curR = cr, curC = cc;
    const visited = new Set([`${cr},${cc}`]);
    for (let j = 0; j < jumps; j++) {
      let best = null, bestDist = Infinity;
      for (let r = Math.max(0, curR - 2); r <= Math.min(ROWS - 1, curR + 2); r++) {
        for (let c = Math.max(0, curC - 3); c <= Math.min(COLS - 1, curC + 3); c++) {
          const key = `${r},${c}`;
          if (visited.has(key)) continue;
          if (this.pitGrid[r][c]) {
            const d = Math.hypot(r - curR, c - curC);
            if (d < bestDist) { bestDist = d; best = [r, c]; }
          }
        }
      }
      if (!best) break;
      const [nr, nc] = best;
      visited.add(`${nr},${nc}`);
      this.lightningArcs.push({ x1: curC + 0.5, y1: curR + 0.5, x2: nc + 0.5, y2: nr + 0.5, alpha: 1.0, color });
      this._damageBrick(nr, nc, dmg, color, true);
      curR = nr; curC = nc;
    }
    this.onEvent({ type: 'lightning' });
  }

  _collectGem(gem) {
    this.xp += gem.value;
    this._spawnParticles(gem.x, PADDLE_Y, gem.color, 6, 'pit');
    this.onEvent({ type: 'gem_pickup' });

    if (this.xp >= this.xpMax) {
      this.xp -= this.xpMax;
      const elem = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];
      if (this.elementSlots.length < 2) this.elementSlots.push(elem);
      else { this.elementSlots[0] = this.elementSlots[1]; this.elementSlots[1] = elem; }
      this.activeImbue = elem;
      this.imbueTimer = 8.0;
      const info = ELEMENT_INFO[elem];
      this._spawnPopup(this.paddle.x, PADDLE_Y - 1.0, `${info.icon} ${info.name} 충전!`, info.color, 'pit', 1.05);
      this.onEvent({ type: 'element_gain', element: elem });
    }
  }

  // --- Main Fixed-Timestep Update ---
  step(dt) {
    if (this.status !== 'playing') return;
    this.time += dt;
    const speedMult = this.getSpeedMultiplier();
    this.suddenDeathLevel = this.time >= 75 ? Math.min(3, Math.floor((this.time - 75) / 30) + 1) : 0;

    // Tick active buffs & debuffs
    for (const k of ['wide', 'haste', 'pierce', 'shield', 'laser', 'armor', 'ballSlow', 'paddleSlow', 'blind', 'shrink']) {
      if (this.effects[k] > 0) this.effects[k] = Math.max(0, this.effects[k] - dt);
    }
    this.paddle.slowTimer = this.effects.paddleSlow;

    // Smoothly interpolate paddle width (wide / shrink / base)
    const targetW = this._getTargetPaddleWidth();
    this.paddle.w += (targetW - this.paddle.w) * Math.min(1, dt * 10);
    const halfW = this.paddle.w / 2;
    this.paddle.x = Math.max(halfW, Math.min(COLS - halfW, this.paddle.x));

    if (this.tetrisChainTimer > 0) {
      this.tetrisChainTimer -= dt;
      if (this.tetrisChainTimer <= 0) this.tetrisChain = 0;
    }
    if (this.paddle.hitFlash > 0) this.paddle.hitFlash = Math.max(0, this.paddle.hitFlash - dt * 4);
    if (this.imbueTimer > 0) {
      this.imbueTimer -= dt;
      if (this.imbueTimer <= 0) this.activeImbue = null;
    }
    this.shakeTetris = Math.max(0, this.shakeTetris - dt * 2.2);
    this.shakePit = Math.max(0, this.shakePit - dt * 2.2);

    let maxTetrisRow = -1;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tc = this.tetrisGrid[r][c];
        if (tc) {
          if (tc.squash > 0) tc.squash = Math.max(0, tc.squash - dt * 5.0);
          if (r > maxTetrisRow) maxTetrisRow = r;
        }
        const pc = this.pitGrid[r][c];
        if (pc) {
          if (pc.hitFlash > 0) pc.hitFlash = Math.max(0, pc.hitFlash - dt * 4.5);
          if (pc.squash > 0) pc.squash = Math.max(0, pc.squash - dt * 5.0);
          if (this.effects.armor <= 0 && pc.armorHit > 0) pc.armorHit = 0;
        }
      }
    }
    this.tetrisDanger = maxTetrisRow >= 15;

    for (let i = this.lineClearFlashes.length - 1; i >= 0; i--) {
      this.lineClearFlashes[i].alpha -= dt * 4.0;
      if (this.lineClearFlashes[i].alpha <= 0) this.lineClearFlashes.splice(i, 1);
    }

    // 1) Tetris gravity & lock delay
    if (this.activePiece) {
      const gravityInterval = Math.max(0.22, 0.72 / speedMult);
      const p = this.activePiece;
      if (this.isValidPosition(p.type, p.rot, p.x, p.y - 1)) {
        this.lockTimer = 0;
        this.fallTimer += dt;
        if (this.fallTimer >= gravityInterval) {
          this.fallTimer -= gravityInterval;
          p.y -= 1;
        }
      } else {
        this.lockTimer += dt;
        if (this.lockTimer >= 0.52) {
          this._lockActivePiece();
          if (this.status !== 'playing') return;
        }
      }
    }

    // 2) Reload timers for main & companion orbs
    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) this._spawnMainBall(false);
    }
    const hasCompanion = this.balls.some((b) => b.isCompanion);
    if (!hasCompanion) {
      if (this.companionReloadTimer <= 0) this.companionReloadTimer = 4.5;
      else {
        this.companionReloadTimer -= dt;
        if (this.companionReloadTimer <= 0) this._spawnCompanionBall();
      }
    } else {
      this.companionReloadTimer = 0;
    }

    // 3) Twin Laser Cannon auto-fire during 'laser' buff
    if (this.effects.laser > 0) {
      this.laserCooldown -= dt;
      if (this.laserCooldown <= 0) {
        this.laserCooldown = 0.42;
        const leftX = Math.max(0.2, this.paddle.x - this.paddle.w / 2 + 0.2);
        const rightX = Math.min(COLS - 0.2, this.paddle.x + this.paddle.w / 2 - 0.2);
        this.lasers.push({ x: leftX, y: PADDLE_Y - 0.4, vy: -26.0 });
        this.lasers.push({ x: rightX, y: PADDLE_Y - 0.4, vy: -26.0 });
        this.onEvent({ type: 'laser_fire' });
      }
    }
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const lz = this.lasers[i];
      lz.y += lz.vy * dt;
      const c = Math.floor(lz.x);
      const r = Math.floor(lz.y);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.pitGrid[r][c]) {
        this._damageBrick(r, c, 1, '#f43f5e');
        this.lasers.splice(i, 1);
        continue;
      }
      if (lz.y < -0.5) this.lasers.splice(i, 1);
    }

    // 4) Update Falling Power-Up Capsules & XP Gems
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      pu.y += pu.vy * dt;
      pu.phase += dt * 6;
      if (
        pu.y >= PADDLE_Y - PADDLE_H / 2 - 0.35 &&
        pu.y <= PADDLE_Y + PADDLE_H / 2 + 0.45 &&
        Math.abs(pu.x - this.paddle.x) <= this.paddle.w / 2 + 0.5
      ) {
        this._collectPowerup(pu);
        this.powerups.splice(i, 1);
        continue;
      }
      if (pu.y > ROWS + 0.5) this.powerups.splice(i, 1);
    }

    for (let i = this.gems.length - 1; i >= 0; i--) {
      const g = this.gems[i];
      g.y += g.vy * dt;
      g.phase += dt * 7;
      if (g.y > PADDLE_Y - 2.6 && Math.abs(g.x - this.paddle.x) < this.paddle.w * 1.15) {
        g.x += (this.paddle.x - g.x) * Math.min(1, dt * 10);
      }
      if (
        g.y >= PADDLE_Y - PADDLE_H / 2 - 0.3 &&
        g.y <= PADDLE_Y + PADDLE_H / 2 + 0.4 &&
        Math.abs(g.x - this.paddle.x) <= this.paddle.w / 2 + 0.5
      ) {
        this._collectGem(g);
        this.gems.splice(i, 1);
        continue;
      }
      if (g.y > ROWS + 0.5) this.gems.splice(i, 1);
    }

    // 5) Sub-stepped Ball Physics on pitGrid
    const prevCompleteHeight = this.getCompleteStats().height;
    let ballSpeedFactor = 1.0;
    if (this.effects.haste > 0) ballSpeedFactor *= 1.38;
    if (this.effects.ballSlow > 0) ballSpeedFactor *= 0.55;
    const targetSpeed = 15.0 * speedMult * ballSpeedFactor;
    const globalPierce = this.effects.pierce > 0;

    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      if (Number.isFinite(b.ttl)) {
        b.ttl -= dt;
        if (b.ttl <= 0) {
          this._spawnParticles(b.x, b.y, b.fusionColor || '#fff', 6, 'pit');
          this.balls.splice(i, 1);
          continue;
        }
      }

      const curSpd = Math.hypot(b.vx, b.vy);
      const desired = b.fusion ? targetSpeed * 1.15 : targetSpeed;
      if (curSpd > 0.001) {
        const blend = curSpd + (desired - curSpd) * Math.min(1, dt * 4.5);
        b.vx = (b.vx / curSpd) * blend;
        b.vy = (b.vy / curSpd) * blend;
      }

      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > (b.fusion || globalPierce || this.effects.haste > 0 ? 14 : 9)) b.trail.shift();

      const dist = Math.hypot(b.vx * dt, b.vy * dt);
      const subSteps = Math.max(1, Math.ceil(dist / 0.14));
      const subDt = dt / subSteps;

      let removed = false;
      for (let s = 0; s < subSteps; s++) {
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); this.onEvent({ type: 'wall_bounce' }); }
        else if (b.x + b.r > COLS) { b.x = COLS - b.r; b.vx = -Math.abs(b.vx); this.onEvent({ type: 'wall_bounce' }); }
        if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); this.onEvent({ type: 'wall_bounce' }); }

        // Paddle collision
        const pTop = PADDLE_Y - PADDLE_H / 2;
        const pBot = PADDLE_Y + PADDLE_H / 2;
        const pLeft = this.paddle.x - this.paddle.w / 2;
        const pRight = this.paddle.x + this.paddle.w / 2;

        if (b.vy > 0 && b.y + b.r >= pTop && b.y - b.r <= pBot && b.x + b.r >= pLeft && b.x - b.r <= pRight) {
          b.y = pTop - b.r - 0.005;
          const offset = Math.max(-1, Math.min(1, (b.x - this.paddle.x) / (this.paddle.w / 2)));
          const bounceAngle = -Math.PI / 2 + offset * ((64 * Math.PI) / 180);
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(bounceAngle) * spd;
          b.vy = Math.sin(bounceAngle) * spd;
          this.paddle.hitFlash = 1.0;

          if ((b.isMain || b.isCompanion) && this.activeImbue && !b.element) {
            b.element = this.activeImbue;
            b.elementCharges = b.isMain ? 3 : 2;
            if (this.activeImbue === 'phantom') b.pierceLeft = 3;
          }
          this._spawnParticles(b.x, pTop, '#facc15', 5, 'pit');
          this.onEvent({ type: 'paddle_bounce' });
        }

        // Floor Energy Shield ('shield' buff!) saves balls from falling!
        if (this.effects.shield > 0 && b.vy > 0 && b.y + b.r >= 21.55) {
          b.y = 21.55 - b.r - 0.02;
          b.vy = -Math.abs(b.vy);
          this.effects.shieldSaves = Math.max(0, this.effects.shieldSaves - 1);
          if (this.effects.shieldSaves <= 0) this.effects.shield = 0;
          this._spawnParticles(b.x, 21.5, '#38bdf8', 10, 'pit');
          this._spawnPopup(b.x, 20.8, '🛡 방벽 세이브!', '#38bdf8', 'pit', 0.9);
          this.onEvent({ type: 'paddle_bounce' });
        }

        // Complete Brick collision in pitGrid
        const minC = Math.max(0, Math.floor(b.x - b.r));
        const maxC = Math.min(COLS - 1, Math.floor(b.x + b.r));
        const minR = Math.max(0, Math.floor(b.y - b.r));
        const maxR = Math.min(ROWS - 1, Math.floor(b.y + b.r));

        let hitCell = null, hitOverlap = Infinity, hitAxis = 'y';
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const cell = this.pitGrid[r][c];
            if (!cell) continue;
            const closestX = Math.max(c, Math.min(b.x, c + 1));
            const closestY = Math.max(r, Math.min(b.y, r + 1));
            const dx = b.x - closestX;
            const dy = b.y - closestY;
            const d2 = dx * dx + dy * dy;
            if (d2 < b.r * b.r && d2 < hitOverlap) {
              hitOverlap = d2;
              hitCell = { r, c, dx, dy };
              hitAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            }
          }
        }

        if (hitCell) {
          const { r, c, dx, dy } = hitCell;
          // Prevent piercing ball from damaging the exact same cell multiple times in consecutive sub-steps
          const cellKey = `${r},${c}`;
          const isPiercing = globalPierce || b.pierceLeft > 0;
          if (!isPiercing || b.lastPierceKey !== cellKey) {
            b.lastPierceKey = isPiercing ? cellKey : null;
            const color = globalPierce
              ? '#e879f9'
              : (b.fusionColor || (b.element ? ELEMENT_INFO[b.element].color : '#fef08a'));
            const dmg = b.fusion ? 2 : 1;
            this._damageBrick(r, c, dmg, color, globalPierce);
            this._applyBallSpecialEffect(b, r, c);

            if (globalPierce) {
              // Timed pierce buff: pass straight through!
            } else if (b.pierceLeft > 0) {
              b.pierceLeft--;
            } else {
              if (hitAxis === 'x') {
                b.vx = dx >= 0 ? Math.abs(b.vx) : -Math.abs(b.vx);
                b.x += dx >= 0 ? 0.04 : -0.04;
              } else {
                b.vy = dy >= 0 ? Math.abs(b.vy) : -Math.abs(b.vy);
                b.y += dy >= 0 ? 0.04 : -0.04;
              }
              const spd = Math.hypot(b.vx, b.vy);
              const minVy = spd * 0.28;
              if (Math.abs(b.vy) < minVy) {
                b.vy = (b.vy >= 0 ? 1 : -1) * minVy;
                const remVx = Math.sqrt(Math.max(0.01, spd * spd - b.vy * b.vy));
                b.vx = (b.vx >= 0 ? 1 : -1) * remVx;
              }
            }
          }
        } else {
          b.lastPierceKey = null;
        }

        if (b.y - b.r > ROWS + 0.25) {
          const wasMain = b.isMain;
          this.balls.splice(i, 1);
          removed = true;
          if (wasMain) {
            const other = this.balls.find((ob) => !ob.fusion);
            if (other) {
              other.isMain = true;
              other.isCompanion = false;
              other.ttl = Infinity;
              other.r = BALL_RADIUS;
            } else {
              this.reloadTimer = 1.35;
              this._applyBallMissPenalty();
              this.onEvent({ type: 'ball_miss' });
            }
          }
          break;
        }
      }
      if (removed) continue;
    }

    if (this.balls.length === 0 && this.reloadTimer <= 0) this.reloadTimer = 1.0;

    // 6) Check Breakout victory & frontline pushback
    const stats = this.getCompleteStats();
    if (stats.count === 0) {
      this._endGame('breakout', '모든 Complete 벽돌을 파괴했습니다! (0줄 달성)');
      return;
    }
    if (stats.height < prevCompleteHeight) {
      this._spawnPopup(COLS / 2, stats.height + 0.8, '전선 돌파!', '#38bdf8', 'pit', 1.1);
    }

    // 7) Update Particles, Popups, Arcs, Shockwaves
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y += pop.vy * dt; pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].alpha -= dt * 4.5;
      if (this.lightningArcs[i].alpha <= 0) this.lightningArcs.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 8) + dt * 4;
      sw.alpha -= dt * 2.4;
      if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
    }
  }

  _spawnParticles(x, y, color, count, view = 'both') {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 210) break;
      const a = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 5.2;
      this.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        size: 0.08 + Math.random() * 0.14, color, view,
        life: 0.25 + Math.random() * 0.35, maxLife: 0.6,
      });
    }
  }

  _spawnPopup(x, y, text, color, view = 'both', scale = 1.0) {
    this.popups.push({
      x: Math.max(1.5, Math.min(COLS - 1.5, x)),
      y, vy: 0.85, text, color, view, scale,
      life: 1.1, maxLife: 1.1,
    });
  }

  _endGame(winner, reason) {
    if (this.status === 'ended') return;
    this.status = 'ended';
    this.winner = winner;
    this.winReason = reason;
    this.onEvent({ type: 'game_over', winner, reason });
  }
}
