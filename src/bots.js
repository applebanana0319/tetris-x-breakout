// Human-like AI Bots for 테트리스 x 벽돌깨기
// - TetrisBot: Evaluates tetrisGrid placements (including 2-block Domino D2!)
// - BreakoutBot: Wall-bounce trajectory predictor + XP gem collector + Fusion caster

import { COLS, ROWS, PADDLE_Y, getPieceCells } from './engine.js';

const TETRIS_DIFF = {
  easy: { interval: 1.15, noise: 0.48, hardDrop: 0.22, useHold: false },
  normal: { interval: 0.24, noise: 0.10, hardDrop: 0.82, useHold: false },
  hard: { interval: 0.135, noise: 0.0, hardDrop: 1.0, useHold: true },
};

const BREAKOUT_DIFF = {
  easy: { maxSpeed: 2.6, jitter: 1.65, retarget: 0.85, fusionDelay: 6.0, chaseItems: false },
  normal: { maxSpeed: 14.5, jitter: 0.32, retarget: 0.10, fusionDelay: 0.7, chaseItems: true },
  hard: { maxSpeed: 23.0, jitter: 0.08, retarget: 0.03, fusionDelay: 0.18, chaseItems: true },
};

export class TetrisBot {
  constructor(difficulty = 'normal') {
    this.setDifficulty(difficulty);
    this.reset();
  }

  setDifficulty(diff) {
    this.cfg = TETRIS_DIFF[diff] || TETRIS_DIFF.normal;
  }

  reset() {
    this.lastPieceRef = null;
    this.plan = null;
    this.timer = 0.25;
  }

  update(engine, dt) {
    if (engine.status !== 'playing' || !engine.activePiece) return;

    if (engine.activePiece !== this.lastPieceRef) {
      this.lastPieceRef = engine.activePiece;
      this.plan = this._computePlan(engine);
      this.timer = this.cfg.interval * 0.85;
    }

    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = this.cfg.interval;

    if (!this.plan) {
      engine.hardDrop();
      return;
    }

    if (this.plan.doHold && !engine.holdUsed) {
      this.plan.doHold = false;
      engine.holdActivePiece();
      this.lastPieceRef = null;
      return;
    }

    const p = engine.activePiece;
    if (p.rot !== this.plan.rot) {
      engine.rotatePiece(1);
      return;
    }
    if (p.x < this.plan.x) {
      if (!engine.movePiece(1)) engine.hardDrop();
      return;
    }
    if (p.x > this.plan.x) {
      if (!engine.movePiece(-1)) engine.hardDrop();
      return;
    }

    if (Math.random() < this.cfg.hardDrop) {
      engine.hardDrop();
    } else if (!engine.softDropStep()) {
      engine.hardDrop();
    }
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
      for (let c = 0; c < COLS; c++) {
        if (!occ[r][c]) { full = false; break; }
      }
      if (full) lines++;
    }

    const colH = Array(COLS).fill(0);
    let holes = 0;
    let maxH = 0;
    for (let c = 0; c < COLS; c++) {
      let top = -1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (occ[r][c]) { top = r; break; }
      }
      colH[c] = top + 1;
      if (colH[c] > maxH) maxH = colH[c];
      if (top >= 0) {
        for (let r = 0; r < top; r++) {
          if (!occ[r][c]) holes++;
        }
      }
    }

    let aggH = 0;
    let bump = 0;
    for (let c = 0; c < COLS; c++) {
      aggH += colH[c];
      if (c > 0) bump += Math.abs(colH[c] - colH[c - 1]);
    }

    const lineBonus =
      lines === 1 ? 10.5 :
      lines === 2 ? 23.0 :
      lines === 3 ? 42.0 :
      lines >= 4 ? 72.0 : 0;

    return (
      lineBonus -
      aggH * 0.52 -
      holes * 4.5 -
      bump * 0.34 -
      (maxH >= 15 ? (maxH - 14) * 7.0 : 0)
    );
  }
}

export class BreakoutBot {
  constructor(difficulty = 'normal') {
    this.setDifficulty(difficulty);
    this.reset();
  }

  setDifficulty(diff) {
    this.cfg = BREAKOUT_DIFF[diff] || BREAKOUT_DIFF.normal;
  }

  reset() {
    this.targetX = COLS / 2;
    this.retargetTimer = 0;
    this.fusionWait = 0;
  }

  update(engine, dt) {
    if (engine.status !== 'playing') return;

    if (engine.elementSlots.length >= 2) {
      this.fusionWait += dt;
      if (this.fusionWait >= this.cfg.fusionDelay) {
        this.fusionWait = 0;
        engine.triggerFusion();
      }
    } else {
      this.fusionWait = 0;
    }

    this.retargetTimer -= dt;
    if (this.retargetTimer <= 0) {
      this.retargetTimer = this.cfg.retarget;
      this.targetX = this._chooseTargetX(engine);
    }

    engine.setPaddleTargetX(this.targetX, dt, this.cfg.maxSpeed);
  }

  _chooseTargetX(engine) {
    let urgentBall = null;
    let minTime = Infinity;
    for (const b of engine.balls) {
      if (b.vy > 0.2 && b.y < PADDLE_Y) {
        const t = ((PADDLE_Y - b.y) / b.vy) * (b.isMain ? 0.85 : 1.0);
        if (t < minTime) { minTime = t; urgentBall = b; }
      }
    }

    if (urgentBall) {
      const dy = Math.max(0, PADDLE_Y - urgentBall.y);
      let x = urgentBall.x + urgentBall.vx * (dy / Math.max(0.5, urgentBall.vy));
      while (x < 0 || x > COLS) {
        if (x < 0) x = -x;
        if (x > COLS) x = 2 * COLS - x;
      }
      return x + (Math.random() - 0.5) * this.cfg.jitter * 2 + (Math.random() - 0.5) * 0.55;
    }

    if (this.cfg.chaseItems && engine.powerups && engine.powerups.length > 0) {
      let bestPu = null;
      let highestPuY = -1;
      for (const pu of engine.powerups) {
        if (pu.y > highestPuY && pu.y < PADDLE_Y + 0.3) {
          highestPuY = pu.y;
          bestPu = pu;
        }
      }
      if (bestPu) return bestPu.x;
    }

    if (this.cfg.chaseItems) {
      let bestGem = null;
      let highestY = -1;
      for (const g of engine.gems) {
        if (g.y > highestY && g.y < PADDLE_Y + 0.3) {
          highestY = g.y;
          bestGem = g;
        }
      }
      if (bestGem) return bestGem.x;
    }
    if (engine.balls.length > 0) return engine.balls[0].x * 0.65 + (COLS / 2) * 0.35;
    return COLS / 2;
  }
}
