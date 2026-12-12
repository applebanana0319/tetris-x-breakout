// Dual-Theme Canvas Renderer for 테트리스 x 벽돌깨기
// Visualizes:
// - Separated tetrisGrid (Puyo Puyo theme + pink D2 2-block Domino)
// - Separated pitGrid (BALL x PIT dungeon slabs + 2-hit golden armor shields)
// - 6 Breakout Power-Ups (capsules, wide paddle, haste trails, pierce drill aura, floor shield wall, twin lasers)
// - 5 Tetris Timed Debuffs (armor shields, icy ballSlow, web paddleSlow, dark blind fog, shrink paddle)

import {
  COLS,
  ROWS,
  DEADLINE_ROW,
  WIN_HEIGHT,
  PADDLE_Y,
  PADDLE_H,
  PIECE_NAMES,
  ELEMENT_INFO,
  POWERUP_INFO,
  getPieceCells,
} from './engine.js';

export const PUYO_COLORS = [
  { main: '#22c1d6', light: '#99f6ff', dark: '#0e7490' }, // I
  { main: '#ffbe0b', light: '#fff3a1', dark: '#b45309' }, // O
  { main: '#a855f7', light: '#e9d5ff', dark: '#6b21a8' }, // T
  { main: '#2ec46c', light: '#bbf7d0', dark: '#15803d' }, // S
  { main: '#ff4d6d', light: '#ffc2d1', dark: '#be123c' }, // Z
  { main: '#3a86ff', light: '#bfdbfe', dark: '#1d4ed8' }, // J
  { main: '#ff7f11', light: '#fed7aa', dark: '#c2410c' }, // L
  { main: '#f15bb5', light: '#fbcfe8', dark: '#9d174d' }, // D2 (2-block!)
];

const PIT_BRICK_COLORS = [
  { fill: '#284a54', rim: '#5897a6', rune: '#9be7f5' },
  { fill: '#574623', rim: '#b8923e', rune: '#fde68a' },
  { fill: '#472d52', rim: '#9362ab', rune: '#e9d5ff' },
  { fill: '#284c37', rim: '#519c6e', rune: '#bbf7d0' },
  { fill: '#5c262c', rim: '#b84c57', rune: '#fecdd3' },
  { fill: '#273a5c', rim: '#5077ba', rune: '#bfdbfe' },
  { fill: '#5c3822', rim: '#b87143', rune: '#fed7aa' },
  { fill: '#572647', rim: '#b55696', rune: '#fbcfe8' },
];

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export class DualRenderer {
  constructor() {
    this.bubbles = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.025 + Math.random() * 0.055,
      spd: 0.015 + Math.random() * 0.025,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  renderBoard(ctx, engine, mode, width, height) {
    const isPuyo = mode === 'puyo';
    const cw = width / COLS;
    const ch = height / ROWS;

    ctx.save();

    const shake = isPuyo ? engine.shakeTetris : engine.shakePit;
    if (shake > 0.01) {
      const mag = shake * (width * 0.022);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const toScreenX = (x) => x * cw;
    const toScreenY = (y) => (isPuyo ? height - y * ch : y * ch);
    const cellRect = (c, r) => ({
      x: c * cw,
      y: isPuyo ? height - (r + 1) * ch : r * ch,
      w: cw,
      h: ch,
    });

    if (isPuyo) {
      this._renderPuyoBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect);
    } else {
      this._renderPitBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect);
    }

    // Popups always sit ABOVE fog/effects so players always see what triggered!
    for (const pop of engine.popups) {
      if (pop.view !== 'both' && pop.view !== mode) continue;
      const age = pop.maxLife - pop.life;
      const alpha = Math.min(1, pop.life * 2.2);
      const sy = toScreenY(pop.y) - age * (ch * 1.15);
      const fontSize = Math.max(11, Math.round(cw * 0.52 * pop.scale));

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      const halfW = ctx.measureText(pop.text).width / 2 + 8;
      const sx = Math.max(halfW, Math.min(width - halfW, toScreenX(pop.x)));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, fontSize * 0.22);
      ctx.strokeStyle = isPuyo ? '#ffffff' : '#09070c';
      ctx.strokeText(pop.text, sx, sy);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, sx, sy);
      ctx.restore();
    }

    ctx.restore();
  }

  _renderPuyoBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect) {
    this._drawPuyoBackground(ctx, engine, width, height, cw, ch);
    this._drawPaddle(ctx, engine, true, toScreenX, toScreenY, cw, ch);

    const topOutY = toScreenY(18);
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.moveTo(0, topOutY);
    ctx.lineTo(width, topOutY);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = engine.tetrisDanger ? 'rgba(239, 68, 68, 0.75)' : 'rgba(59, 130, 246, 0.22)';
    ctx.stroke();
    ctx.restore();

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = engine.tetrisGrid[r][c];
        if (!cell) continue;
        this._drawPuyoJelly(
          ctx, cellRect(c, r), cell.colorId, false, 1, 1,
          cell.squash, engine.time + cell.seed * 6, false, false
        );
      }
    }

    for (const fl of engine.lineClearFlashes) {
      const y = height - (fl.r + 1) * ch;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fl.alpha * 0.8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0, y, width, ch);
      ctx.restore();
    }

    if (engine.activePiece && engine.status !== 'ended') {
      const p = engine.activePiece;
      const ghostCells = getPieceCells(p.type, p.rot, p.x, engine.getGhostY());
      const activeCells = getPieceCells(p.type, p.rot, p.x, p.y);
      const pal = PUYO_COLORS[p.colorId % PUYO_COLORS.length];

      for (const [cx, cy] of ghostCells) {
        if (cy < 0 || cy >= ROWS) continue;
        const rect = cellRect(cx, cy);
        ctx.save();
        ctx.globalAlpha = 0.28;
        drawRoundedRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, rect.w * 0.34);
        ctx.fillStyle = pal.main; ctx.fill();
        ctx.globalAlpha = 0.7; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
        ctx.strokeStyle = pal.dark; ctx.stroke();
        ctx.restore();
      }
      for (const [cx, cy] of activeCells) {
        if (cy < 0 || cy >= ROWS) continue;
        this._drawPuyoJelly(ctx, cellRect(cx, cy), p.colorId, false, 1, 1, 0, engine.time, false, true);
      }
    }

    for (const pt of engine.particles) {
      if (pt.view !== 'both' && pt.view !== 'puyo') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(toScreenX(pt.x), toScreenY(pt.y), pt.size * cw, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (engine.tetrisDanger && engine.status === 'playing') {
      const pulse = 0.14 + 0.12 * Math.sin(engine.time * 10);
      ctx.save();
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse + 0.35})`;
      ctx.lineWidth = 8;
      ctx.strokeRect(4, 4, width - 8, height - 8);
      ctx.restore();
    }
  }

  _renderPitBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect) {
    this._drawPitBackground(ctx, engine, width, height, cw, ch);
    this._drawDeadline(ctx, engine, width, toScreenY(DEADLINE_ROW));

    const armorActive = engine.effects.armor > 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = engine.pitGrid[r][c];
        if (!cell) continue;
        this._drawPitBrick(ctx, cell, cellRect(c, r), armorActive, engine.time);
      }
    }

    // Floor Energy Shield ('shield' buff!)
    if (engine.effects.shield > 0) {
      const sy = toScreenY(21.55);
      const pulse = 0.65 + 0.35 * Math.sin(engine.time * 10);
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
      ctx.stroke();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.fillRect(0, sy, width, height - sy);
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(`🛡 바닥 방벽 (${engine.effects.shieldSaves}회 남음)`, width / 2, sy - 5);
      ctx.restore();
    }

    // Twin Laser Bolts ('laser' buff)
    for (const lz of engine.lasers) {
      const lx = toScreenX(lz.x);
      const ly = toScreenY(lz.y);
      ctx.save();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx, ly + ch * 0.75);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }

    // Falling Power-Up Capsules (6 types!)
    for (const pu of engine.powerups) {
      const info = POWERUP_INFO[pu.type];
      const px = toScreenX(pu.x);
      const py = toScreenY(pu.y);
      const pw = cw * 1.18;
      const ph = ch * 0.62;
      const bob = Math.sin(pu.phase) * 2;
      ctx.save();
      ctx.translate(px, py + bob);
      // Outer glow
      ctx.shadowColor = info.color;
      ctx.shadowBlur = 10;
      drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
      ctx.fillStyle = info.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.font = `900 ${Math.max(10, Math.round(cw * 0.42))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(info.icon, 0, 0.5);
      ctx.restore();
    }

    // XP Gems
    for (const g of engine.gems) {
      const gx = toScreenX(g.x);
      const gy = toScreenY(g.y);
      const r = cw * (g.value >= 2 ? 0.27 : 0.21);
      const pulse = 1 + Math.sin(g.phase) * 0.14;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.25);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r * 1.25);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fillStyle = g.color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }

    this._drawPaddle(ctx, engine, false, toScreenX, toScreenY, cw, ch);

    for (const sw of engine.shockwaves) {
      if (sw.view && sw.view !== 'pit' && sw.view !== 'both') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.beginPath();
      ctx.arc(toScreenX(sw.x), toScreenY(sw.y), sw.r * cw, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(2, cw * 0.16 * sw.alpha);
      ctx.strokeStyle = sw.color;
      ctx.stroke();
      ctx.restore();
    }

    for (const arc of engine.lightningArcs) {
      this._drawLightning(ctx, toScreenX(arc.x1), toScreenY(arc.y1), toScreenX(arc.x2), toScreenY(arc.y2), arc.color, arc.alpha);
    }

    for (const b of engine.balls) {
      this._drawBall(ctx, engine, b, toScreenX, toScreenY, cw, engine.time);
    }

    for (const pt of engine.particles) {
      if (pt.view !== 'both' && pt.view !== 'pit') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      const sx = toScreenX(pt.x), sy = toScreenY(pt.y), sz = pt.size * cw;
      ctx.fillRect(sx - sz, sy - sz, sz * 2, sz * 2);
      ctx.restore();
    }

    // Tetris 'blind' debuff: Dark Fog Veil covering the arena (small flashlight around paddle!)
    if (engine.effects.blind > 0) {
      const fade = Math.min(1, engine.effects.blind * 1.4);
      const px = toScreenX(engine.paddle.x);
      const py = toScreenY(PADDLE_Y);
      ctx.save();
      const fog = ctx.createRadialGradient(px, py, cw * 1.4, px, py, cw * 5.2);
      fog.addColorStop(0, `rgba(6, 4, 12, ${0.12 * fade})`);
      fog.addColorStop(0.55, `rgba(6, 4, 12, ${0.86 * fade})`);
      fog.addColorStop(1, `rgba(4, 3, 9, ${0.96 * fade})`);
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, width, height);

      // Faint ominous eye glints for balls so skilled players can barely track them!
      for (const b of engine.balls) {
        ctx.beginPath();
        ctx.arc(toScreenX(b.x), toScreenY(b.y), cw * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(254, 240, 138, ${0.38 * fade})`;
        ctx.fill();
      }

      // Banner inside darkness
      ctx.font = `900 ${Math.max(12, Math.round(cw * 0.55))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = `rgba(203, 213, 225, ${0.85 * fade})`;
      ctx.fillText(`🌑 암흑 장막 (${engine.effects.blind.toFixed(1)}s)`, width / 2, height * 0.36);
      ctx.restore();
    }
  }

  _drawPuyoBackground(ctx, engine, w, h, cw, ch) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#c8ebff');
    grad.addColorStop(0.45, '#e8f7ff');
    grad.addColorStop(1, '#fff9ec');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    for (const bb of this.bubbles) {
      const bx = ((bb.x + Math.sin(engine.time * 0.6 + bb.phase) * 0.03) % 1) * w;
      const by = (1 - ((bb.y + engine.time * bb.spd) % 1)) * h;
      ctx.beginPath();
      ctx.arc(bx, by, bb.r * w, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(58, 134, 255, 0.035)';
    for (let c = 0; c < COLS; c += 2) ctx.fillRect(c * cw, 0, cw, h);

    const riftH = ch * 2.5;
    const riftGrad = ctx.createLinearGradient(0, 0, 0, riftH);
    riftGrad.addColorStop(0, 'rgba(22, 16, 30, 0.92)');
    riftGrad.addColorStop(0.68, 'rgba(42, 22, 48, 0.52)');
    riftGrad.addColorStop(1, 'rgba(42, 22, 48, 0)');
    ctx.fillStyle = riftGrad;
    ctx.fillRect(0, 0, w, riftH);

    const stats = engine.getCompleteStats();
    const pct = Math.min(1, stats.height / WIN_HEIGHT);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(8, 6, w - 16, 6);
    ctx.fillStyle = stats.height >= WIN_HEIGHT - 3 ? '#facc15' : '#38bdf8';
    ctx.fillRect(8, 6, (w - 16) * pct, 6);
  }

  _drawPitBackground(ctx, engine, w, h, cw, ch) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0d0a10');
    grad.addColorStop(0.5, '#17121b');
    grad.addColorStop(1, '#21181e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255, 215, 160, 0.035)';
    ctx.lineWidth = 1;
    for (let r = 0; r < ROWS; r++) {
      const y = r * ch;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    const flicker = 0.85 + 0.15 * Math.sin(engine.time * 9.3) * Math.cos(engine.time * 5.7);
    for (const ty of [h * 0.25, h * 0.65]) {
      for (const tx of [0, w]) {
        const tg = ctx.createRadialGradient(tx, ty, 2, tx, ty, w * 0.34);
        tg.addColorStop(0, `rgba(245, 158, 11, ${0.18 * flicker})`);
        tg.addColorStop(0.5, `rgba(217, 119, 6, ${0.06 * flicker})`);
        tg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = tg;
        ctx.fillRect(0, ty - w * 0.35, w, w * 0.7);
      }
    }

    const heroY = PADDLE_Y * ch;
    const floorGrad = ctx.createRadialGradient(w / 2, heroY, 4, w / 2, heroY, w * 0.55);
    floorGrad.addColorStop(0, 'rgba(217, 119, 6, 0.14)');
    floorGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, heroY - ch * 2.2, w, ch * 3);
  }

  _drawDeadline(ctx, engine, w, dlY) {
    const stats = engine.getCompleteStats();
    const close = stats.height >= DEADLINE_ROW - 2;
    const pulse = 0.55 + 0.45 * Math.sin(engine.time * (close ? 9 : 3));

    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([7, 5]);
    ctx.lineDashOffset = -engine.time * 18;
    ctx.moveTo(0, dlY); ctx.lineTo(w, dlY);
    ctx.lineWidth = close ? 2.5 : 1.8;
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.55 + pulse * 0.4})`;
    ctx.stroke();

    const fs = Math.max(9, Math.round(w * 0.037));
    ctx.font = `800 ${fs}px system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('⚠ 방어선 (돌파 시 패배)', w - 6, dlY + 3);
    ctx.restore();
  }

  _drawPuyoJelly(ctx, rect, colorId, isComplete, hp, maxHp, squash, t, hitFlash, isActive) {
    const pal = PUYO_COLORS[colorId % PUYO_COLORS.length];
    const sq = squash * 0.14;
    const pad = 1.4;
    const bx = rect.x + pad - rect.w * sq * 0.5;
    const bw = rect.w - pad * 2 + rect.w * sq;
    const bh = rect.h - pad * 2 - rect.h * sq * 0.6;
    const by = rect.y + (rect.h - bh) - pad;
    const radius = rect.w * 0.40;

    ctx.save();
    drawRoundedRect(ctx, bx, by + 1.5, bw, bh, radius);
    ctx.fillStyle = pal.dark; ctx.fill();

    drawRoundedRect(ctx, bx, by, bw, bh - 1.5, radius);
    const bodyGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
    bodyGrad.addColorStop(0, hitFlash ? '#ffffff' : pal.light);
    bodyGrad.addColorStop(0.28, hitFlash ? '#fff7ed' : pal.main);
    bodyGrad.addColorStop(1, hitFlash ? '#fed7aa' : pal.dark);
    ctx.fillStyle = bodyGrad; ctx.fill();

    ctx.lineWidth = isActive ? 1.5 : 1.1;
    ctx.strokeStyle = colorId === 7 ? '#fef08a' : 'rgba(255,255,255,0.6)';
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(bx + bw * 0.3, by + bh * 0.23, bw * 0.16, bh * 0.09, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();

    const eyeY = by + bh * 0.52;
    const eyeSpread = bw * 0.19;
    const eyeR = Math.max(1.8, bw * 0.12);
    const blink = Math.sin(t * 1.9) > 0.96 && !hitFlash;

    for (const dir of [-1, 1]) {
      const ex = bx + bw * 0.5 + dir * eyeSpread;
      if (blink) {
        ctx.beginPath(); ctx.moveTo(ex - eyeR, eyeY); ctx.lineTo(ex + eyeR, eyeY);
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.5; ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
        ctx.beginPath(); ctx.arc(ex + dir * 0.4, eyeY + 0.4, eyeR * 0.54, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b'; ctx.fill();
      }
    }
    ctx.restore();
  }

  _drawPitBrick(ctx, cell, rect, armorActive, t) {
    const pal = PIT_BRICK_COLORS[cell.colorId % PIT_BRICK_COLORS.length];
    const pad = 1.2;
    const shakeX = cell.hitFlash > 0 ? (Math.random() - 0.5) * 3 * cell.hitFlash : 0;
    const x = rect.x + pad + shakeX, y = rect.y + pad, w = rect.w - pad * 2, h = rect.h - pad * 2;

    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 3.5);
    ctx.fillStyle = cell.hitFlash > 0.25 ? '#ffffff' : pal.fill;
    ctx.fill();

    if (cell.hitFlash <= 0.25) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 1, y + 1, w - 2, 2.5);
      ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(x + 1, y + h - 3, w - 2, 2.5);
    }

    // Golden shield glow when Tetris 'armor' (2-hit guard!) is active and uncracked
    const hasGuard = armorActive && cell.armorHit < 1;
    ctx.lineWidth = hasGuard ? 2.4 : (cell.hp >= 3 ? 2.4 : cell.hp === 2 ? 1.8 : 1.1);
    ctx.strokeStyle = cell.hitFlash > 0.25
      ? '#fef08a'
      : (hasGuard
        ? `rgba(250, 204, 21, ${0.75 + 0.25 * Math.sin(t * 8)})`
        : (cell.hp >= 3 ? '#f59e0b' : cell.hp === 2 ? '#cbd5e1' : pal.rim));
    ctx.stroke();

    if (hasGuard && cell.hitFlash <= 0.25) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
      ctx.fill();
    }

    if (cell.hitFlash <= 0.25) {
      const ey = y + h * 0.26;
      ctx.fillStyle = hasGuard || cell.hp >= 3 ? '#facc15' : pal.rune;
      ctx.fillRect(x + w * 0.26, ey, Math.max(2, w * 0.12), Math.max(2, h * 0.1));
      ctx.fillRect(x + w * 0.62, ey, Math.max(2, w * 0.12), Math.max(2, h * 0.1));
    }

    const fs = Math.max(10, Math.round(w * 0.46));
    ctx.font = `900 ${fs}px ui-monospace, SFMono-Regular, monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = cell.hitFlash > 0.25 ? '#111827' : (hasGuard || cell.hp >= 3 ? '#fef08a' : '#f8fafc');
    ctx.fillText(hasGuard ? `${cell.hp}+` : `${cell.hp}`, x + w / 2, y + h * 0.64);

    if (cell.hp < cell.maxHp || (armorActive && cell.armorHit >= 1)) {
      this._drawCracks(ctx, x, y, w, h, 'rgba(0, 0, 0, 0.78)');
    }
    ctx.restore();
  }

  _drawCracks(ctx, x, y, w, h, strokeColor) {
    ctx.save();
    ctx.strokeStyle = strokeColor; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.18, y + h * 0.15);
    ctx.lineTo(x + w * 0.46, y + h * 0.45);
    ctx.lineTo(x + w * 0.35, y + h * 0.78);
    ctx.moveTo(x + w * 0.46, y + h * 0.45);
    ctx.lineTo(x + w * 0.82, y + h * 0.62);
    ctx.stroke();
    ctx.restore();
  }

  _drawPaddle(ctx, engine, isPuyo, toScreenX, toScreenY, cw, ch) {
    const p = engine.paddle;
    const px = toScreenX(p.x - p.w / 2);
    const pw = p.w * cw;
    const ph = PADDLE_H * ch;
    const cy = isPuyo ? ch * 1.35 : toScreenY(PADDLE_Y);
    const py = cy - ph / 2;

    ctx.save();
    if (isPuyo) ctx.globalAlpha = 0.85;

    // Aura for paddleSlow / wide / shrink
    if (engine.effects.paddleSlow > 0) {
      drawRoundedRect(ctx, px - 4, py - 4, pw + 8, ph + 8, ph * 0.6);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.38)'; ctx.fill();
    } else if (engine.effects.wide > 0) {
      drawRoundedRect(ctx, px - 3, py - 3, pw + 6, ph + 6, ph * 0.6);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.28)'; ctx.fill();
    } else if (engine.effects.shrink > 0) {
      drawRoundedRect(ctx, px - 3, py - 3, pw + 6, ph + 6, ph * 0.6);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)'; ctx.fill();
    }

    // Twin laser cannons mounted on paddle tips during 'laser' buff!
    if (!isPuyo && engine.effects.laser > 0) {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(px + 2, py - 7, 5, 8);
      ctx.fillRect(px + pw - 7, py - 7, 5, 8);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(px + 3.5, py - 8, 2, 4);
      ctx.fillRect(px + pw - 5.5, py - 8, 2, 4);
    }

    drawRoundedRect(ctx, px, py, pw, ph, ph * 0.45);
    const pg = ctx.createLinearGradient(px, py, px, py + ph);
    if (p.hitFlash > 0.2) { pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#fde047'); }
    else if (engine.effects.paddleSlow > 0) { pg.addColorStop(0, '#c084fc'); pg.addColorStop(1, '#6b21a8'); }
    else if (engine.effects.wide > 0) { pg.addColorStop(0, '#34d399'); pg.addColorStop(1, '#047857'); }
    else if (engine.effects.shrink > 0) { pg.addColorStop(0, '#f87171'); pg.addColorStop(1, '#991b1b'); }
    else { pg.addColorStop(0, '#f59e0b'); pg.addColorStop(0.5, '#d97706'); pg.addColorStop(1, '#78350f'); }
    ctx.fillStyle = pg; ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = engine.elementSlots.length >= 2 ? '#fef08a' : '#fed7aa';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(toScreenX(p.x), cy, ph * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = engine.elementSlots.length >= 2
      ? '#fef08a'
      : (engine.activeImbue ? ELEMENT_INFO[engine.activeImbue].color : '#38bdf8');
    ctx.fill();

    if (!isPuyo) {
      engine.elementSlots.forEach((el, idx) => {
        const info = ELEMENT_INFO[el];
        const side = idx === 0 ? -1 : 1;
        const ox = toScreenX(p.x) + side * (pw * 0.36);
        const oy = cy - ph * 0.85 + Math.sin(engine.time * 6 + idx * 2) * 2.5;
        ctx.beginPath(); ctx.arc(ox, oy, Math.max(3.5, cw * 0.16), 0, Math.PI * 2);
        ctx.fillStyle = info.color; ctx.fill();
        ctx.lineWidth = 1.2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      });

      if (engine.reloadTimer > 0) {
        const pct = Math.max(0, 1 - engine.reloadTimer / 1.35);
        ctx.beginPath();
        ctx.arc(toScreenX(p.x), cy, ph * 0.95, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
        ctx.lineWidth = 2.5; ctx.strokeStyle = '#facc15'; ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawBall(ctx, engine, b, toScreenX, toScreenY, cw, t) {
    const isPierce = engine.effects.pierce > 0;
    const isSlow = engine.effects.ballSlow > 0;
    const isHaste = engine.effects.haste > 0;
    const color = isPierce
      ? '#e879f9'
      : (b.fusionColor || (isSlow ? '#60a5fa' : (isHaste ? '#fb923c' : (b.element ? ELEMENT_INFO[b.element].color : (b.isMain ? '#fef08a' : '#93c5fd')))));
    const br = b.r * cw;

    ctx.save();
    for (let i = 0; i < b.trail.length; i++) {
      const pt = b.trail[i];
      const frac = (i + 1) / (b.trail.length + 1);
      ctx.beginPath();
      ctx.arc(toScreenX(pt.x), toScreenY(pt.y), br * frac * 0.88, 0, Math.PI * 2);
      ctx.globalAlpha = frac * 0.48;
      ctx.fillStyle = color; ctx.fill();
    }

    const bx = toScreenX(b.x), by = toScreenY(b.y);
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(bx, by, br * 0.2, bx, by, br * 2.3);
    glow.addColorStop(0, color); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(bx, by, br * 2.3, 0, Math.PI * 2); ctx.fill();

    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.lineWidth = b.fusion || isPierce ? 2.8 : 2.0;
    ctx.strokeStyle = color; ctx.stroke();

    if (b.fusion || isPierce) {
      ctx.save();
      ctx.translate(bx, by); ctx.rotate(t * (isPierce ? 12 : 8));
      ctx.strokeStyle = isPierce ? '#f0abfc' : '#ffffff';
      ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.arc(0, 0, br * 1.48, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawLightning(ctx, x1, y1, x2, y2, color, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.strokeStyle = color; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    for (let i = 1; i < 4; i++) {
      const f = i / 4;
      ctx.lineTo(x1 + (x2 - x1) * f + (Math.random() - 0.5) * 14, y1 + (y2 - y1) * f + (Math.random() - 0.5) * 14);
    }
    ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
  }

  renderMiniPiece(ctx, pieceType, w, h) {
    ctx.clearRect(0, 0, w, h);
    if (!pieceType) return;
    const idx = PIECE_NAMES.indexOf(pieceType);
    if (idx < 0) return;
    const cells = getPieceCells(pieceType, 0, 0, 0);
    let minX = 99, maxX = -99, minY = 99, maxY = -99;
    for (const [cx, cy] of cells) {
      if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
    }
    const pw = maxX - minX + 1, ph = maxY - minY + 1;
    const cellSize = Math.min((w - 10) / 4, (h - 10) / 3);
    const offX = (w - pw * cellSize) / 2, offY = (h - ph * cellSize) / 2;
    for (const [cx, cy] of cells) {
      this._drawPuyoJelly(
        ctx,
        { x: offX + (cx - minX) * cellSize, y: offY + (maxY - cy) * cellSize, w: cellSize, h: cellSize },
        idx, false, 1, 1, 0, 0.5, false, true
      );
    }
  }
}
