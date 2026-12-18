// Human-like AI Bots for 뿌셔뿌셔 vs 쌓아쌓아
// - TetrisBot: Evaluates tetrisGrid placements (including D2 2-block Domino)
// - TypingBot: Evaluates best Korean word placements for Typing vs Shooter mode
// - BreakoutBot: Predictive paddle tracker + item/gem hunter + Fusion user
// - ShooterBot: Raiden fighter AI (dodges turret bullets, targets lowest bricks, collects weapon crystals, fires Mega Bomb)
// - AnipangBot: Match-3 AI

import { COLS, ROWS, PADDLE_Y, TYPING_PLAY_ROWS, getPieceCells } from './engine.js';

const TETRIS_DIFF = {
  easy: { interval: 0.35, noise: 0.30, hardDrop: 0.22, useHold: false },
  normal: { interval: 0.24, noise: 0.10, hardDrop: 0.82, useHold: false },
  hard: { interval: 0.20, noise: 0.0, hardDrop: 1.0, useHold: true },
};

const TYPING_DIFF = {
  easy: { think: 1.2, charTime: 0.45, noise: 0.45 },
  normal: { think: 0.42, charTime: 0.22, noise: 0.14 },
  hard: { think: 0.35, charTime: 0.20, noise: 0.03 },
};

const BREAKOUT_DIFF = {
  easy: { maxSpeed: 2.6, jitter: 1.65, retarget: 0.85, fusionDelay: 6.0, chaseItems: false },
  normal: { maxSpeed: 14.5, jitter: 0.32, retarget: 0.10, fusionDelay: 0.7, chaseItems: true },
  hard: { maxSpeed: 23.0, jitter: 0.08, retarget: 0.03, fusionDelay: 0.18, chaseItems: true },
};

const SHOOTER_DIFF = {
  easy: { maxSpeed: 3.0, fireScale: 0.36, dodge: false, chaseDrops: false, bombHeight: 13, retarget: 0.75 },
  normal: { maxSpeed: 12.0, fireScale: 1.0, dodge: true, chaseDrops: true, bombHeight: 10, retarget: 0.14 },
  hard: { maxSpeed: 17.5, fireScale: 1.35, dodge: true, chaseDrops: true, bombHeight: 8, retarget: 0.06 },
};

// 대결 종목별 봇 난이도 보정 (봇 vs 봇 같은 난이도 시뮬레이션에서 승률이 50% 안팎이 되도록 조정)
// 예: BOT_MATCHUP_DIFF.tetris.breakout.easy = { interval: 0.4 } → 벽돌깨기전 쉬움 테트리스 봇만 덮어씀
export const BOT_MATCHUP_DIFF = {
  tetris: {
    breakout: { easy: { interval: 0.24, noise: 0.13 }, hard: { interval: 0.235 } },
    shooter: { hard: { interval: 0.23 } },
  },
  typing: {},
  breakout: {},
  shooter: {
    shooter: { hard: { fireScale: 1.5 } },
  },
  anipang: {
    anipang: { normal: { interval: 0.56 }, hard: { interval: 0.33 } },
    anipang_td: { easy: { interval: 0.95, smartRate: 0.5 } },
  },
};

// 기본 난이도 표에 종목별 보정을 덮어쓴 설정을 돌려줍니다 (조합마다 한 번만 만들어 캐시)
const cfgCache = new Map();
function botCfg(kind, table, diff, matchup) {
  const key = `${kind}|${diff}|${matchup}`;
  let cfg = cfgCache.get(key);
  if (!cfg) {
    const base = table[diff] || table.normal;
    const over = BOT_MATCHUP_DIFF[kind]?.[matchup]?.[diff];
    cfg = over ? { ...base, ...over } : base;
    cfgCache.set(key, cfg);
  }
  return cfg;
}

export class TetrisBot {
  constructor(difficulty = 'normal') { this.setDifficulty(difficulty); this.reset(); }
  setDifficulty(diff) { this.diff = TETRIS_DIFF[diff] ? diff : 'normal'; this.cfg = TETRIS_DIFF[this.diff]; }
  reset() { this.lastPieceRef = null; this.plan = null; this.timer = 0.25; }

  update(engine, dt) {
    if (engine.status !== 'playing' || engine.builderSide !== 'tetris' || !engine.activePiece) return;
    this.cfg = botCfg('tetris', TETRIS_DIFF, this.diff, engine.matchup);
    if (engine.activePiece !== this.lastPieceRef) {
      this.lastPieceRef = engine.activePiece;
      this.plan = this._computePlan(engine);
      this.timer = this.cfg.interval * 0.85;
    }
    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = this.cfg.interval;

    if (!this.plan) { engine.hardDrop(); return; }
    if (this.plan.doHold && !engine.holdUsed) {
      this.plan.doHold = false;
      engine.holdActivePiece();
      this.lastPieceRef = null;
      return;
    }
    const p = engine.activePiece;
    if (p.rot !== this.plan.rot) { engine.rotatePiece(1); return; }
    if (p.x < this.plan.x) { if (!engine.movePiece(1)) engine.hardDrop(); return; }
    if (p.x > this.plan.x) { if (!engine.movePiece(-1)) engine.hardDrop(); return; }
    if (Math.random() < this.cfg.hardDrop) engine.hardDrop();
    else if (!engine.softDropStep()) engine.hardDrop();
  }

  _computePlan(engine) {
    const p = engine.activePiece;
    const candidates = this._evaluatePiece(engine, p.type);
    if (this.cfg.useHold && !engine.holdUsed) {
      const holdType = engine.holdPiece || engine.nextQueue[0];
      if (holdType && holdType !== p.type) {
        const holdCands = this._evaluatePiece(engine, holdType);
        if (holdCands.length > 0 && candidates.length > 0 && holdCands[0].score > candidates[0].score + 2.2) {
          return { ...holdCands[0], doHold: true };
        }
      }
    }
    if (candidates.length === 0) return { rot: p.rot, x: p.x, doHold: false };
    let pickIdx = 0;
    if (this.cfg.noise > 0 && Math.random() < this.cfg.noise) {
      pickIdx = Math.min(candidates.length - 1, 1 + Math.floor(Math.random() * 2));
    }
    return { ...candidates[pickIdx], doHold: false };
  }

  _evaluatePiece(engine, type) {
    const results = [];
    const maxRot = type === 'O' ? 1 : (type === 'I' || type === 'S' || type === 'Z' || type === 'D2' ? 2 : 4);
    for (let rot = 0; rot < maxRot; rot++) {
      for (let x = -2; x < COLS + 1; x++) {
        if (!engine.isValidPosition(type, rot, x, 18)) continue;
        let y = 18;
        while (engine.isValidPosition(type, rot, x, y - 1)) y--;
        const score = this._scorePlacement(engine.tetrisGrid, getPieceCells(type, rot, x, y));
        results.push({ rot, x, y, score });
      }
    }
    results.sort((a, b) => b.score - a.score);
    return results;
  }

  _scorePlacement(grid, placedCells) {
    const occ = Array.from({ length: ROWS }, (_, r) =>
      Array.from({ length: COLS }, (_, c) => (grid[r][c] ? 1 : 0))
    );
    for (const [cx, cy] of placedCells) {
      if (cy < 0 || cy >= ROWS || cx < 0 || cx >= COLS) return -9999;
      occ[cy][cx] = 1;
    }
    let lines = 0;
    for (let r = 0; r < ROWS; r++) {
      let full = true;
      for (let c = 0; c < COLS; c++) { if (!occ[r][c]) { full = false; break; } }
      if (full) lines++;
    }
    const colH = Array(COLS).fill(0);
    let holes = 0, maxH = 0;
    for (let c = 0; c < COLS; c++) {
      let top = -1;
      for (let r = ROWS - 1; r >= 0; r--) { if (occ[r][c]) { top = r; break; } }
      colH[c] = top + 1;
      if (colH[c] > maxH) maxH = colH[c];
      if (top >= 0) {
        for (let r = 0; r < top; r++) { if (!occ[r][c]) holes++; }
      }
    }
    let aggH = 0, bump = 0;
    for (let c = 0; c < COLS; c++) {
      aggH += colH[c];
      if (c > 0) bump += Math.abs(colH[c] - colH[c - 1]);
    }
    const lineBonus = lines === 1 ? 10.5 : lines === 2 ? 23.0 : lines === 3 ? 42.0 : lines >= 4 ? 72.0 : 0;
    return lineBonus - aggH * 0.52 - holes * 4.5 - bump * 0.34 - (maxH >= 15 ? (maxH - 14) * 7.0 : 0);
  }
}

export class BreakoutBot {
  constructor(difficulty = 'normal') { this.setDifficulty(difficulty); this.reset(); }
  setDifficulty(diff) { this.diff = BREAKOUT_DIFF[diff] ? diff : 'normal'; this.cfg = BREAKOUT_DIFF[this.diff]; }
  reset() { this.targetX = COLS / 2; this.retargetTimer = 0; this.fusionWait = 0; }

  update(engine, dt) {
    if (engine.status !== 'playing') return;
    this.cfg = botCfg('breakout', BREAKOUT_DIFF, this.diff, engine.matchup);
    if (engine.elementSlots.length >= 2) {
      this.fusionWait += dt;
      if (this.fusionWait >= this.cfg.fusionDelay) { this.fusionWait = 0; engine.triggerFusion(); }
    } else this.fusionWait = 0;

    this.retargetTimer -= dt;
    if (this.retargetTimer <= 0) {
      this.retargetTimer = this.cfg.retarget;
      this.targetX = this._chooseTargetX(engine);
    }
    engine.setPaddleTargetX(this.targetX, dt, this.cfg.maxSpeed);
  }

  _chooseTargetX(engine) {
    let urgentBall = null, minTime = Infinity;
    for (const b of engine.balls) {
      if (b.vy > 0.2 && b.y < PADDLE_Y) {
        const t = ((PADDLE_Y - b.y) / b.vy) * (b.isMain ? 0.85 : 1.0);
        if (t < minTime) { minTime = t; urgentBall = b; }
      }
    }
    if (urgentBall) {
      const dy = Math.max(0, PADDLE_Y - urgentBall.y);
      let x = urgentBall.x + urgentBall.vx * (dy / Math.max(0.5, urgentBall.vy));
      while (x < 0 || x > COLS) { if (x < 0) x = -x; if (x > COLS) x = 2 * COLS - x; }
      return x + (Math.random() - 0.5) * this.cfg.jitter * 2 + (Math.random() - 0.5) * 0.55;
    }
    if (this.cfg.chaseItems && engine.powerups.length > 0) {
      let bestPu = null, hy = -1;
      for (const pu of engine.powerups) { if (pu.y > hy && pu.y < PADDLE_Y + 0.3) { hy = pu.y; bestPu = pu; } }
      if (bestPu) return bestPu.x;
    }
    if (this.cfg.chaseItems && engine.gems.length > 0) {
      let bestGem = null, hy = -1;
      for (const g of engine.gems) { if (g.y > hy && g.y < PADDLE_Y + 0.3) { hy = g.y; bestGem = g; } }
      if (bestGem) return bestGem.x;
    }
    if (engine.balls.length > 0) return engine.balls[0].x * 0.65 + (COLS / 2) * 0.35;
    return COLS / 2;
  }
}

export class ShooterBot {
  constructor(difficulty = 'normal') { this.setDifficulty(difficulty); this.reset(); }
  setDifficulty(diff) { this.diff = SHOOTER_DIFF[diff] ? diff : 'normal'; this.cfg = SHOOTER_DIFF[this.diff]; }
  reset() { this.targetX = COLS / 2; this.targetY = 19.4; this.retargetTimer = 0; this.bombCooldown = 2.0; }

  update(engine, dt) {
    if (engine.status !== 'playing' || engine.attackerSide !== 'shooter') return;
    this.cfg = botCfg('shooter', SHOOTER_DIFF, this.diff, engine.matchup);
    engine.fireRateScale = this.cfg.fireScale;

    this.bombCooldown = Math.max(0, this.bombCooldown - dt);
    const stats = engine.getCompleteStats();
    if (engine.fighter.bombs > 0 && this.bombCooldown <= 0 && stats.height >= this.cfg.bombHeight) {
      engine.triggerBomb();
      this.bombCooldown = 4.5;
    }

    this.retargetTimer -= dt;
    if (this.retargetTimer <= 0) {
      this.retargetTimer = this.cfg.retarget;
      this._chooseTarget(engine);
    }
    engine.setFighterTarget(this.targetX, this.targetY, dt, this.cfg.maxSpeed);
  }

  _chooseTarget(engine) {
    const f = engine.fighter;

    // 1) Dodge dangerous incoming enemy bullets on Normal/Hard
    if (this.cfg.dodge) {
      for (const eb of engine.enemyBullets) {
        if (eb.y < f.y + 0.5 && eb.y > f.y - 3.6 && Math.abs(eb.x - f.x) < 1.3) {
          const dodgeDir = eb.x > f.x ? -1 : 1;
          this.targetX = Math.max(0.8, Math.min(COLS - 0.8, f.x + dodgeDir * 2.4));
          this.targetY = 19.6;
          return;
        }
      }
    }

    // 2) Chase falling Raiden weapon crystals / missiles / bombs
    if (this.cfg.chaseDrops && engine.shooterDrops.length > 0) {
      let best = null, highestY = 11.5;
      for (const d of engine.shooterDrops) {
        if (d.y > highestY && d.y < 21.0) { highestY = d.y; best = d; }
      }
      if (best) {
        this.targetX = best.x;
        this.targetY = Math.max(15.2, Math.min(20.5, best.y + 0.5));
        return;
      }
    }

    // 3) Target column with lowest/most threatening Complete bricks!
    let bestCol = Math.floor(COLS / 2);
    let maxRow = -1;
    for (let c = 0; c < COLS; c++) {
      for (let r = ROWS - 1; r >= 0; r--) {
        if (engine.pitGrid[r][c]) {
          if (r > maxRow || (r === maxRow && Math.abs(c + 0.5 - f.x) < Math.abs(bestCol + 0.5 - f.x))) {
            maxRow = r;
            bestCol = c;
          }
          break;
        }
      }
    }
    this.targetX = bestCol + 0.5 + (Math.random() - 0.5) * (this.cfg.dodge ? 0.35 : 1.4);
    this.targetY = 19.3;
  }
}

const ANIPANG_DIFF = {
  easy: { interval: 2.9, smartRate: 0.22, feverHeight: 13 },
  normal: { interval: 0.60, smartRate: 0.78, feverHeight: 8 },
  hard: { interval: 0.36, smartRate: 0.96, feverHeight: 6 },
};

export class AnipangBot {
  constructor(difficulty = 'normal') { this.setDifficulty(difficulty); this.reset(); }
  setDifficulty(diff) { this.diff = ANIPANG_DIFF[diff] ? diff : 'normal'; this.cfg = ANIPANG_DIFF[this.diff]; }
  reset() { this.timer = 0.65; }

  update(engine, dt) {
    if (engine.status !== 'playing' || engine.attackerSide !== 'anipang') return;
    this.cfg = botCfg('anipang', ANIPANG_DIFF, this.diff, engine.matchup);
    if (engine.anipangResolveTimer > 0 || engine.anipangSwapCd > 0) return;

    const stats = engine.getCompleteStats();
    // 타워디펜스전: 소환 건물이 충분히 쌓였을 때 피버 러시 / 기존 모드: 벽돌 전선이 내려왔을 때 피버
    const feverReady = engine.builderSide === 'towerdefense'
      ? engine.countBuildings() >= Math.max(3, 13 - this.cfg.feverHeight)
      : stats.height >= this.cfg.feverHeight;
    if (engine.anipangFever >= 100 && feverReady) {
      engine.triggerAnipangFever();
      this.timer = this.cfg.interval * 0.8;
      return;
    }

    this.timer -= dt;
    if (this.timer > 0) return;
    // 타워디펜스전에서는 매치 하나가 건물 하나가 되므로 봇의 매치 속도를 1.5배 느리게 둡니다
    const pace = engine.builderSide === 'towerdefense' ? 1.5 : 1.0;
    this.timer = this.cfg.interval * pace * (0.85 + Math.random() * 0.3);

    const moves = engine.findAnipangMoves();
    if (moves.length === 0) return;

    let pick = moves[0];
    if (Math.random() > this.cfg.smartRate && moves.length > 1) {
      pick = moves[Math.floor(Math.random() * moves.length)];
    }

    if (pick.type === 'bomb') {
      engine.anipangCursor = { r: pick.r, c: pick.c };
      engine.activateAnipangSpecial(pick.r, pick.c);
    } else {
      engine.anipangCursor = { r: pick.r2, c: pick.c2 };
      engine.tryAnipangSwap(pick.r1, pick.c1, pick.r2, pick.c2);
    }
  }
}

export class TypingBot {
  constructor(difficulty = 'normal') { this.setDifficulty(difficulty); this.reset(); }
  setDifficulty(diff) { this.diff = TYPING_DIFF[diff] ? diff : 'normal'; this.cfg = TYPING_DIFF[this.diff]; }
  reset() {
    this.lastRowsRef = null;
    this.target = null;
    this.typedChars = 0;
    this.timer = 0.5;
  }

  update(engine, dt) {
    if (engine.status !== 'playing' || engine.builderSide !== 'typing') return;
    this.cfg = botCfg('typing', TYPING_DIFF, this.diff, engine.matchup);
    if (engine.typingWordRows.length === 0) return;

    if (this.lastRowsRef !== engine.typingWordRows || !this.target) {
      this.lastRowsRef = engine.typingWordRows;
      this.target = this._chooseWord(engine);
      this.typedChars = 0;
      this.timer = this.cfg.think * (0.85 + Math.random() * 0.3);
      engine.typingDraft = '';
    }

    this.timer -= dt;
    if (this.timer > 0) return;

    if (this.typedChars < this.target.text.length) {
      this.typedChars++;
      engine.typingDraft = this.target.text.slice(0, this.typedChars);
      this.timer = this.cfg.charTime * (0.8 + Math.random() * 0.4);
      return;
    }

    const wordText = this.target.text;
    this.target = null;
    engine.submitTypingWord(wordText);
  }

  _chooseWord(engine) {
    const words = engine.getTypingWordsFlat();
    if (words.length === 0) return null;

    const scored = [];
    for (const w of words) {
      const targets = engine.getTypingDropTargets(w);
      const occ = Array.from({ length: ROWS }, (_, r) =>
        Array.from({ length: COLS }, (_, c) => (engine.tetrisGrid[r][c] ? 1 : 0))
      );
      let topOutRisk = 0;
      let targetSum = 0;
      for (const t of targets) {
        targetSum += t.r;
        if (t.r >= TYPING_PLAY_ROWS) topOutRisk += 10;
        if (t.r < ROWS) occ[t.r][t.c] = 1;
      }

      let lines = 0;
      for (let r = 0; r < ROWS; r++) {
        let full = true;
        for (let c = 0; c < COLS; c++) { if (!occ[r][c]) { full = false; break; } }
        if (full) lines++;
      }

      const colH = Array(COLS).fill(0);
      let maxH = 0;
      for (let c = 0; c < COLS; c++) {
        let top = -1;
        for (let r = ROWS - 1; r >= 0; r--) { if (occ[r][c]) { top = r; break; } }
        colH[c] = top + 1;
        if (colH[c] > maxH) maxH = colH[c];
      }
      let bump = 0;
      for (let c = 1; c < COLS; c++) bump += Math.abs(colH[c] - colH[c - 1]);

      const avgR = targetSum / Math.max(1, targets.length);
      const score =
        lines * 28.0 +
        (TYPING_PLAY_ROWS - avgR) * 0.65 +
        w.len * 1.1 -
        maxH * 1.35 -
        bump * 0.42 -
        (maxH >= 14 ? (maxH - 13) * 8.0 : 0) -
        topOutRisk * 25.0;

      scored.push({ word: w, score });
    }

    scored.sort((a, b) => b.score - a.score);
    let idx = 0;
    if (this.cfg.noise > 0 && Math.random() < this.cfg.noise) {
      idx = Math.min(scored.length - 1, 1 + Math.floor(Math.random() * 4));
    }
    return scored[idx].word;
  }
}
