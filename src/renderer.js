// Multi-Theme Canvas Renderer for 뿌셔뿌셔 vs 쌓아쌓아 — (테트리스 | 타자게임) vs (벽돌깨기 | 비행슈팅 | 애니팡)
// Themes:
// - 'puyo'   : Bright Puyo Puyo Tetris (with top rift enemy silhouette + frontline status bar)
// - 'typing' : Emerald-slate studio Typing board (top 5 rows word boxes + bottom 17 rows falling char blocks)
// - 'pit'    : Dark fantasy BALL x PIT Breakout (6 power-ups, 5 debuffs, 10 fusions)
// - 'shooter': Classic 90s Raiden vertical shoot-'em-up (scrolling carrier deck, fighter jet, color-cycling R/B/P crystals, turrets, Mega Bomb)
// - 'anipang': Cozy pastel Anipang Match-3 (descending candy bricks + 8x5 cute animal puzzle tray + Fever star barrage)

import {
  COLS,
  ROWS,
  DEADLINE_ROW,
  WIN_HEIGHT,
  PADDLE_Y,
  PADDLE_H,
  TYPING_WORD_ROWS,
  TYPING_PLAY_ROWS,
  ANIPANG_BOARD,
  ANIPANG_ANIMALS,
  PIECE_NAMES,
  ELEMENT_INFO,
  POWERUP_INFO,
  RAIDEN_WEAPON_INFO,
  getPieceCells,
} from './engine.js';
import { renderTowerDefenseView, renderSummonView } from './td-renderer.js';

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

const TYPING_TILE_COLORS = [
  { bg: '#103b31', border: '#34d399', fill: '#10b981', rim: '#6ee7b7', text: '#ecfdf5' },
  { bg: '#13314c', border: '#38bdf8', fill: '#0ea5e9', rim: '#7dd3fc', text: '#f0f9ff' },
  { bg: '#3f2c12', border: '#fbbf24', fill: '#d97706', rim: '#fde68a', text: '#fffbeb' },
  { bg: '#3d1c36', border: '#f472b6', fill: '#db2777', rim: '#fbcfe8', text: '#fdf2f8' },
  { bg: '#2b214d', border: '#a78bfa', fill: '#7c3aed', rim: '#ddd6fe', text: '#f5f3ff' },
  { bg: '#422216', border: '#fb923c', fill: '#ea580c', rim: '#fed7aa', text: '#fff7ed' },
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

const RAIDEN_BRICK_COLORS = [
  { fill: '#2c3d4f', rim: '#6488ab', core: '#93c5fd' },
  { fill: '#4a422b', rim: '#9c8c58', core: '#fde047' },
  { fill: '#3f324d', rim: '#846aa1', core: '#d8b4fe' },
  { fill: '#2a4538', rim: '#569174', core: '#86efac' },
  { fill: '#522c30', rim: '#ab5962', core: '#fca5a5' },
  { fill: '#2a3852', rim: '#5978ab', core: '#93c5fd' },
  { fill: '#4f3828', rim: '#a87552', core: '#fdba74' },
  { fill: '#4d2b44', rim: '#a35d90', core: '#f9a8d4' },
];

const ANIPANG_BRICK_COLORS = [
  { fill: '#f472b6', rim: '#fbcfe8', dark: '#be185d' },
  { fill: '#fbbf24', rim: '#fef08a', dark: '#b45309' },
  { fill: '#a78bfa', rim: '#ddd6fe', dark: '#6d28d9' },
  { fill: '#34d399', rim: '#a7f3d0', dark: '#047857' },
  { fill: '#fb7185', rim: '#fecdd3', dark: '#be123c' },
  { fill: '#60a5fa', rim: '#bfdbfe', dark: '#1d4ed8' },
  { fill: '#fb923c', rim: '#fed7aa', dark: '#c2410c' },
  { fill: '#e879f9', rim: '#f5d0fe', dark: '#a21caf' },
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
    this.stars = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      sz: 1 + Math.random() * 1.8,
      spd: 0.12 + Math.random() * 0.28,
    }));
  }

  renderBoard(ctx, engine, mode, width, height) {
    const isPuyo = mode === 'puyo';
    const isTyping = mode === 'typing';
    const isBuilder = isPuyo || isTyping;
    const isShooter = mode === 'shooter';
    const isAnipang = mode === 'anipang';
    const isTd = mode === 'td';
    const isSummon = mode === 'anipang_td';
    const cw = width / COLS;
    const ch = height / ROWS;

    ctx.save();

    const shake = isBuilder || isTd ? engine.shakeTetris : engine.shakePit;
    if (shake > 0.01) {
      const mag = shake * (width * 0.022);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const toScreenX = (x) => x * cw;
    const toScreenY = (y) => (isBuilder ? height - y * ch : y * ch);
    const cellRect = (c, r) => ({
      x: c * cw,
      y: isBuilder ? height - (r + 1) * ch : r * ch,
      w: cw,
      h: ch,
    });

    if (isTd) {
      renderTowerDefenseView(this, ctx, engine, width, height, cw, ch, toScreenX, toScreenY);
    } else if (isSummon) {
      renderSummonView(this, ctx, engine, width, height, cw, ch, toScreenX, toScreenY);
    } else if (isPuyo) {
      this._renderPuyoBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect);
    } else if (isTyping) {
      this._renderTypingBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect);
    } else if (isShooter) {
      this._renderRaidenBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect);
    } else if (isAnipang) {
      this._renderAnipangBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect);
    } else {
      this._renderPitBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect);
    }

    // Popups always render above fog/effects
    const popupView = isTd ? 'td' : (isBuilder ? 'puyo' : 'pit');
    for (const pop of engine.popups) {
      if (pop.view !== 'both' && pop.view !== popupView) continue;
      const age = pop.maxLife - pop.life;
      const alpha = Math.min(1, pop.life * 2.2);
      const sy = toScreenY(pop.y) - age * (ch * 1.15);
      const fontSize = Math.max(11, Math.round(cw * 0.50 * pop.scale));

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

  // ==================== 1. PUYO TETRIS BOARD ====================
  _renderPuyoBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect) {
    this._drawPuyoBackground(ctx, engine, width, height, cw, ch);

    // Top rift enemy silhouette (Breakout Paddle / Raiden Fighter Jet / Anipang Animal Trio!)
    if (engine.attackerSide === 'shooter') {
      this._drawFighterJet(ctx, toScreenX(engine.fighter.x), ch * 1.55, cw * 0.72, engine.fighter.tilt, engine.time, 0, true);
    } else if (engine.attackerSide === 'anipang') {
      for (let i = 0; i < 3; i++) {
        const ax = width * (0.28 + i * 0.22);
        const ay = ch * 1.65 + Math.sin(engine.time * 5 + i * 1.6) * 2.5;
        this._drawAnipangAnimalFace(ctx, ax, ay, cw * 0.42, (i * 2) % 5, engine.time + i);
      }
    } else {
      this._drawPaddle(ctx, engine, true, toScreenX, toScreenY, cw, ch);
    }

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
      ctx.globalAlpha = Math.max(0, fl.alpha * 0.82);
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

  // ==================== 1B. TYPING GAME BOARD (builderSide === 'typing') ====================
  _renderTypingBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect) {
    const wordZoneH = TYPING_WORD_ROWS * ch;

    // 1) 배경 (딥 에메랄드-슬레이트 + 상단 단어 보드 분리)
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0c1c22');
    bgGrad.addColorStop(0.24, '#11252c');
    bgGrad.addColorStop(0.25, '#0b151e');
    bgGrad.addColorStop(1, '#101d28');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 10열 수직 정렬 가이드 (상단 단어 열 ↔ 하단 착지 열 1:1 정렬 시각화)
    ctx.save();
    for (let c = 0; c < COLS; c++) {
      ctx.fillStyle = c % 2 === 0 ? 'rgba(52, 211, 153, 0.035)' : 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(c * cw, wordZoneH, cw, height - wordZoneH);
      if (c > 0) {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(c * cw, 0);
        ctx.lineTo(c * cw, height);
        ctx.stroke();
      }
    }
    // 하단 스택 가로 격자 (17줄)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    for (let r = 1; r < TYPING_PLAY_ROWS; r++) {
      const ly = height - r * ch;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(width, ly);
      ctx.stroke();
    }
    ctx.restore();

    // 2) 실시간 입력어(typingDraft) 매칭 및 낙하 가이드 고스트
    const draft = (engine.typingDraft || '').trim();
    const flatWords = engine.getTypingWordsFlat();
    const exactWord = draft ? flatWords.find((w) => w.text === draft) : null;
    const prefixWords = draft ? flatWords.filter((w) => w.text.startsWith(draft)) : [];
    const guideWord = exactWord || (prefixWords.length === 1 ? prefixWords[0] : null);

    if (guideWord) {
      const gx = guideWord.cStart * cw;
      const gw = guideWord.len * cw;
      const startY = guideWord.rowIdx * ch;
      ctx.save();
      const beamGrad = ctx.createLinearGradient(0, startY, 0, height);
      beamGrad.addColorStop(0, exactWord ? 'rgba(250, 204, 21, 0.22)' : 'rgba(56, 189, 248, 0.18)');
      beamGrad.addColorStop(1, 'rgba(52, 211, 153, 0.05)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(gx, startY + ch, gw, height - startY - ch);

      const targets = engine.getTypingDropTargets(guideWord);
      for (const t of targets) {
        if (t.r >= ROWS) continue;
        const rect = cellRect(t.c, t.r);
        ctx.save();
        drawRoundedRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 6);
        ctx.fillStyle = exactWord ? 'rgba(250, 204, 21, 0.22)' : 'rgba(56, 189, 248, 0.18)';
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = exactWord ? '#facc15' : '#38bdf8';
        ctx.stroke();
        ctx.font = `900 ${Math.max(11, Math.round(cw * 0.48))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.fillText(t.ch, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
        ctx.restore();
      }
      ctx.restore();
    }

    // 3) 하단 낙하 완료 블록 렌더링 (아래 공백을 메우며 쌓이는 한글 블록!)
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = engine.tetrisGrid[r][c];
        if (!cell) continue;
        const rect = cellRect(c, r);
        const dropOffY = (cell.fallAnim || 0) * ch;
        const drawY = rect.y - dropOffY;
        const pad = 1.4;
        const pal = TYPING_TILE_COLORS[cell.colorId % TYPING_TILE_COLORS.length];
        const sq = cell.squash || 0;
        const sw = (rect.w - pad * 2) * (1 + sq * 0.10);
        const sh = (rect.h - pad * 2) * (1 - sq * 0.12);
        const sx = rect.x + pad - (sw - (rect.w - pad * 2)) / 2;
        const sy = drawY + pad - (sh - (rect.h - pad * 2)) / 2;

        ctx.save();
        drawRoundedRect(ctx, sx, sy, sw, sh, 6);
        ctx.fillStyle = pal.fill;
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        drawRoundedRect(ctx, sx + 2, sy + 1.5, sw - 4, Math.max(3, sh * 0.26), 4);
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = pal.rim;
        ctx.stroke();

        if (cell.char) {
          ctx.font = `900 ${Math.max(12, Math.round(cw * 0.50))}px system-ui, -apple-system, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
          ctx.strokeText(cell.char, rect.x + rect.w / 2, drawY + rect.h / 2 + 0.5);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(cell.char, rect.x + rect.w / 2, drawY + rect.h / 2 + 0.5);
        }
        ctx.restore();
      }
    }

    // 줄 완성 플래시
    for (const fl of engine.lineClearFlashes) {
      const y = height - (fl.r + 1) * ch;
      ctx.save();
      ctx.globalAlpha = Math.max(0, fl.alpha * 0.85);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(0, y, width, ch);
      ctx.restore();
    }

    // 4) 상단 5줄 / 하단 17줄 경계선 & 패배 상한 안내
    ctx.save();
    ctx.fillStyle = engine.tetrisDanger
      ? `rgba(239, 68, 68, ${0.18 + 0.1 * Math.sin(engine.time * 10)})`
      : 'rgba(16, 185, 129, 0.08)';
    ctx.fillRect(0, wordZoneH, width, ch * 0.65);

    ctx.strokeStyle = engine.tetrisDanger ? '#ef4444' : '#34d399';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, wordZoneH);
    ctx.lineTo(width, wordZoneH);
    ctx.stroke();

    ctx.font = `800 ${Math.max(9.5, Math.round(cw * 0.34))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = engine.tetrisDanger ? '#fecaca' : '#6ee7b7';
    ctx.fillText('▲ 5줄 단어 (입력 시 전체 리셋) · ▼ 17줄 초과 시 패배', width / 2, wordZoneH + ch * 0.34);
    ctx.restore();

    // 5) 상단 5줄 단어 목록 (2~4어절, 시각적 테두리 그룹핑)
    if (engine.typingResetFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(52, 211, 153, ${engine.typingResetFlash * 0.35})`;
      ctx.fillRect(0, 0, width, wordZoneH);
      ctx.restore();
    }

    for (const row of engine.typingWordRows) {
      for (const w of row) {
        const pal = TYPING_TILE_COLORS[w.colorId % TYPING_TILE_COLORS.length];
        const wx = w.cStart * cw + 1.6;
        const wy = w.rowIdx * ch + 2.0;
        const ww = w.len * cw - 3.2;
        const wh = ch - 4.0;

        const isExact = exactWord === w;
        const isPrefix = !isExact && draft.length > 0 && w.text.startsWith(draft);
        const dimmed = draft.length > 0 && prefixWords.length > 0 && !isExact && !isPrefix;

        ctx.save();
        if (dimmed) ctx.globalAlpha = 0.42;

        if (isExact || isPrefix) {
          ctx.shadowColor = isExact ? '#facc15' : '#38bdf8';
          ctx.shadowBlur = isExact ? 10 : 6;
        }
        drawRoundedRect(ctx, wx, wy, ww, wh, 6);
        ctx.fillStyle = isExact ? '#1c3b2e' : pal.bg;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.lineWidth = isExact ? 2.8 : (isPrefix ? 2.4 : 1.9);
        ctx.strokeStyle = isExact ? '#facc15' : (isPrefix ? '#38bdf8' : pal.border);
        ctx.stroke();

        // 단어 안의 개별 블록 경계(몇 칸짜리인지 직관적으로 인지)
        ctx.save();
        ctx.setLineDash([2, 2]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 1;
        for (let i = 1; i < w.len; i++) {
          const sx = (w.cStart + i) * cw;
          ctx.beginPath();
          ctx.moveTo(sx, wy + 4);
          ctx.lineTo(sx, wy + wh - 4);
          ctx.stroke();
        }
        ctx.restore();

        // 글자마다 정확히 해당 열 중심에 출력
        const fs = Math.max(12, Math.round(cw * 0.52));
        ctx.font = `900 ${fs}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let i = 0; i < w.len; i++) {
          const cx = (w.cStart + i + 0.5) * cw;
          const cy = wy + wh / 2 + 0.5;
          const matchedChar = (isExact || (isPrefix && i < draft.length));
          ctx.lineWidth = 2.2;
          ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
          ctx.strokeText(w.text[i], cx, cy);
          ctx.fillStyle = isExact ? '#fef08a' : (matchedChar ? '#7dd3fc' : pal.text);
          ctx.fillText(w.text[i], cx, cy);
        }
        ctx.restore();
      }
    }

    if (engine.typingMissFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(248, 113, 113, ${engine.typingMissFlash * 2.2})`;
      ctx.lineWidth = 5;
      ctx.strokeRect(2.5, 2.5, width - 5, wordZoneH - 5);
      ctx.restore();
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

  // ==================== 2. BALL x PIT BREAKOUT BOARD ====================
  _renderPitBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect) {
    this._drawPitBackground(ctx, engine, width, height, cw, ch);
    this._drawDeadline(ctx, engine, width, toScreenY(DEADLINE_ROW));

    const armorActive = engine.effects.armor > 0;
    const pushOffY = -engine.pitPushAnim * ch * 0.45;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = engine.pitGrid[r][c];
        if (!cell) continue;
        const rect = cellRect(c, r);
        rect.y += pushOffY;
        this._drawPitBrick(ctx, cell, rect, armorActive, engine.time);
      }
    }

    if (engine.effects.shield > 0) {
      const sy = toScreenY(21.55);
      const pulse = 0.65 + 0.35 * Math.sin(engine.time * 10);
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, sy); ctx.lineTo(width, sy); ctx.stroke();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
      ctx.fillRect(0, sy, width, height - sy);
      ctx.font = '800 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText(`🛡 바닥 방벽 (${engine.effects.shieldSaves}회 남음)`, width / 2, sy - 5);
      ctx.restore();
    }

    for (const lz of engine.lasers) {
      const lx = toScreenX(lz.x), ly = toScreenY(lz.y);
      ctx.save();
      ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + ch * 0.75); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
    }

    for (const pu of engine.powerups) {
      const info = POWERUP_INFO[pu.type];
      const px = toScreenX(pu.x), py = toScreenY(pu.y);
      const pw = cw * 1.18, ph = ch * 0.62;
      ctx.save();
      ctx.translate(px, py + Math.sin(pu.phase) * 2);
      ctx.shadowColor = info.color; ctx.shadowBlur = 10;
      drawRoundedRect(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2);
      ctx.fillStyle = info.color; ctx.fill();
      ctx.shadowBlur = 0; ctx.lineWidth = 1.8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.font = `900 ${Math.max(10, Math.round(cw * 0.42))}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
      ctx.fillText(info.icon, 0, 0.5);
      ctx.restore();
    }

    for (const g of engine.gems) {
      const gx = toScreenX(g.x), gy = toScreenY(g.y);
      const r = cw * (g.value >= 2 ? 0.27 : 0.21);
      const pulse = 1 + Math.sin(g.phase) * 0.14;
      ctx.save();
      ctx.translate(gx, gy); ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.25); ctx.lineTo(r, 0); ctx.lineTo(0, r * 1.25); ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fillStyle = g.color; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.restore();
    }

    this._drawPaddle(ctx, engine, false, toScreenX, toScreenY, cw, ch);

    for (const sw of engine.shockwaves) {
      if (sw.view && sw.view !== 'pit' && sw.view !== 'both') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.beginPath(); ctx.arc(toScreenX(sw.x), toScreenY(sw.y), sw.r * cw, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(2, cw * 0.16 * sw.alpha); ctx.strokeStyle = sw.color; ctx.stroke();
      ctx.restore();
    }

    for (const arc of engine.lightningArcs) {
      this._drawLightning(ctx, toScreenX(arc.x1), toScreenY(arc.y1), toScreenX(arc.x2), toScreenY(arc.y2), arc.color, arc.alpha);
    }

    for (const b of engine.balls) this._drawBall(ctx, engine, b, toScreenX, toScreenY, cw, engine.time);

    for (const pt of engine.particles) {
      if (pt.view !== 'both' && pt.view !== 'pit') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      const sx = toScreenX(pt.x), sy = toScreenY(pt.y), sz = pt.size * cw;
      ctx.fillRect(sx - sz, sy - sz, sz * 2, sz * 2);
      ctx.restore();
    }

    if (engine.effects.blind > 0) {
      this._drawBlindFog(ctx, engine, width, height, cw, toScreenX(engine.paddle.x), toScreenY(PADDLE_Y), true);
    }

    this._drawProximityAlert(ctx, engine, width, height);
  }

  // ==================== 3. RAIDEN SHOOTER BOARD ====================
  _renderRaidenBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect) {
    // 1) Scrolling military carrier / orbital sky background
    this._drawRaidenBackground(ctx, engine, width, height, cw, ch);

    // 2) Defense Deadline Line
    this._drawDeadline(ctx, engine, width, toScreenY(DEADLINE_ROW));

    // 3) Armored Fortress Bricks + Turret Barrels
    const armorActive = engine.effects.armor > 0;
    const pushOffY = -engine.pitPushAnim * ch * 0.45;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = engine.pitGrid[r][c];
        if (!cell) continue;
        const rect = cellRect(c, r);
        rect.y += pushOffY;
        this._drawRaidenBrick(ctx, cell, rect, armorActive, engine.time);
      }
    }

    // 4) Player Shots (Red Vulcan / Blue Laser / Purple Plasma / Homing Missiles)
    for (const sh of engine.playerShots) {
      const sx = toScreenX(sh.x), sy = toScreenY(sh.y);
      ctx.save();
      if (sh.kind === 'vulcan') {
        ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 6;
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sx, sy, cw * 0.12, ch * 0.28, Math.atan2(sh.vx, -sh.vy), 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      } else if (sh.kind === 'laser') {
        ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 10;
        ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = sh.r * cw * 1.4;
        ctx.beginPath(); ctx.moveTo(sx, sy - ch * 0.4); ctx.lineTo(sx, sy + ch * 0.55); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = sh.r * cw * 0.55;
        ctx.beginPath(); ctx.moveTo(sx, sy - ch * 0.35); ctx.lineTo(sx, sy + ch * 0.48); ctx.stroke();
      } else if (sh.kind === 'plasma') {
        ctx.shadowColor = '#c084fc'; ctx.shadowBlur = 10;
        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(sx, sy - ch * 0.25);
        ctx.lineTo(sx + Math.sin(engine.time * 28 + sh.phase) * 5, sy + ch * 0.15);
        ctx.lineTo(sx - Math.sin(engine.time * 28 + sh.phase) * 4, sy + ch * 0.5);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(sx, sy - ch * 0.15, cw * 0.14, 0, Math.PI * 2); ctx.fill();
      } else if (sh.kind === 'missile') {
        ctx.translate(sx, sy);
        ctx.rotate(Math.atan2(sh.vx, -sh.vy));
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(0, -ch * 0.32);
        ctx.lineTo(cw * 0.14, ch * 0.18);
        ctx.lineTo(-cw * 0.14, ch * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(0, ch * 0.22, cw * 0.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // 5) Enemy Turret Bullets (bright pulsing red-orange orbs)
    for (const eb of engine.enemyBullets) {
      const ex = toScreenX(eb.x), ey = toScreenY(eb.y);
      ctx.save();
      ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(ex, ey, eb.r * cw, 0, Math.PI * 2);
      ctx.fillStyle = '#ff4d6d'; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#fef08a'; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, ey, eb.r * cw * 0.45, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }

    // 6) Raiden Color-Cycling Weapon Crystals (R/B/P), Missiles (M), Bombs (B)
    for (const d of engine.shooterDrops) {
      const dx = toScreenX(d.x), dy = toScreenY(d.y);
      ctx.save();
      ctx.translate(dx, dy);
      const pulse = 1 + Math.sin(d.phase * 1.5) * 0.1;
      ctx.scale(pulse, pulse);

      let col = '#ef4444', label = 'R';
      if (d.kind === 'weapon') {
        const info = RAIDEN_WEAPON_INFO[d.weapon];
        col = info.color; label = info.short;
      } else if (d.kind === 'missile') { col = '#f59e0b'; label = 'M'; }
      else if (d.kind === 'bomb') { col = '#f43f5e'; label = 'B'; }

      ctx.shadowColor = col; ctx.shadowBlur = 10;
      const sz = cw * 0.46;
      drawRoundedRect(ctx, -sz, -sz * 0.85, sz * 2, sz * 1.7, 5);
      ctx.fillStyle = col; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.font = `900 ${Math.max(11, Math.round(cw * 0.46))}px ui-monospace, monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
      ctx.fillText(label, 0, 1);
      ctx.restore();
    }

    // 7) Classic Raiden Fighter Jet!
    const f = engine.fighter;
    this._drawFighterJet(
      ctx,
      toScreenX(f.x),
      toScreenY(f.y),
      cw * 1.05,
      f.tilt,
      engine.time,
      f.invulnTimer,
      false,
      f.missileLv,
      engine.effects.paddleSlow > 0
    );

    // 8) Shockwaves & Particles
    for (const sw of engine.shockwaves) {
      if (sw.view && sw.view !== 'pit' && sw.view !== 'both') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.beginPath(); ctx.arc(toScreenX(sw.x), toScreenY(sw.y), sw.r * cw, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(3, cw * 0.22 * sw.alpha); ctx.strokeStyle = sw.color; ctx.stroke();
      ctx.restore();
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

    // 9) Mega Bomb Screen Flash
    if (engine.bombFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 235, 170, ${engine.bombFlash * 0.62})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // 10) Radar Jamming / Blind Fog (around Fighter Jet)
    if (engine.effects.blind > 0) {
      this._drawBlindFog(ctx, engine, width, height, cw, toScreenX(f.x), toScreenY(f.y), false);
    }

    this._drawProximityAlert(ctx, engine, width, height);
  }

  _drawRaidenBackground(ctx, engine, w, h, cw, ch) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0a101d');
    grad.addColorStop(0.5, '#111c2e');
    grad.addColorStop(1, '#17253b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Scrolling carrier runway strips & deck panels (classic vertical shmup motion!)
    const scroll = (engine.time * 78) % (ch * 3);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1.2;
    for (let y = -ch * 3 + scroll; y < h + ch; y += ch * 3) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      // Center runway dashes
      ctx.fillStyle = 'rgba(250, 204, 21, 0.12)';
      ctx.fillRect(w / 2 - 2, y + ch * 0.6, 4, ch * 1.1);
    }

    // Side structural trench rails
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(0, 0, cw * 0.22, h);
    ctx.fillRect(w - cw * 0.22, 0, cw * 0.22, h);

    // Passing starlight / altitude speed streaks
    ctx.fillStyle = 'rgba(186, 230, 253, 0.32)';
    for (const st of this.stars) {
      const sy = ((st.y + engine.time * st.spd) % 1) * h;
      ctx.fillRect(st.x * w, sy, st.sz, st.sz * 2.5);
    }
  }

  _drawRaidenBrick(ctx, cell, rect, armorActive, t) {
    const pal = RAIDEN_BRICK_COLORS[cell.colorId % RAIDEN_BRICK_COLORS.length];
    const pad = 1.2;
    const shakeX = cell.hitFlash > 0 ? (Math.random() - 0.5) * 3 * cell.hitFlash : 0;
    const x = rect.x + pad + shakeX, y = rect.y + pad, w = rect.w - pad * 2, h = rect.h - pad * 2;

    ctx.save();
    // Mechanical steel fortress block
    drawRoundedRect(ctx, x, y, w, h, 3);
    ctx.fillStyle = cell.hitFlash > 0.25 ? '#ffffff' : pal.fill;
    ctx.fill();

    if (cell.hitFlash <= 0.25) {
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x + 1, y + 1, w - 2, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x + 1, y + h - 2.5, w - 2, 2);
      // Corner rivets
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(x + 2.5, y + 2.5, 2, 2);
      ctx.fillRect(x + w - 4.5, y + 2.5, 2, 2);
    }

    const hasGuard = armorActive && cell.armorHit < 1;
    ctx.lineWidth = hasGuard ? 2.4 : (cell.isTurret ? 2.0 : 1.2);
    ctx.strokeStyle = cell.hitFlash > 0.25
      ? '#fef08a'
      : (hasGuard
        ? `rgba(250, 204, 21, ${0.75 + 0.25 * Math.sin(t * 8)})`
        : (cell.isTurret ? '#f87171' : pal.rim));
    ctx.stroke();

    // Mounted Turret Gun indicator on Turret Bricks!
    if (cell.isTurret && cell.hitFlash <= 0.25) {
      const charging = cell.fireCd < 0.65;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.34, w * 0.18, 0, Math.PI * 2);
      ctx.fillStyle = charging ? '#fef08a' : '#ef4444';
      ctx.fill();
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(x + w / 2 - 1.5, y + h * 0.42, 3, h * 0.24);
    }

    const fs = cell.hp >= 10
      ? Math.max(8.5, Math.round(w * 0.34))
      : Math.max(9.5, Math.round(w * 0.42));
    ctx.font = `900 ${fs}px ui-monospace, SFMono-Regular, monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = cell.hitFlash > 0.25 ? '#111827' : (hasGuard ? '#fef08a' : '#f1f5f9');
    ctx.fillText(hasGuard ? `${cell.hp}+` : `${cell.hp}`, x + w / 2, y + h * (cell.isTurret ? 0.75 : 0.56));

    if (cell.hp < cell.maxHp || (armorActive && cell.armorHit >= 1)) {
      this._drawCracks(ctx, x, y, w, h, 'rgba(0, 0, 0, 0.78)');
    }
    ctx.restore();
  }

  _drawFighterJet(ctx, cx, cy, size, tilt, t, invulnTimer, isSilhouette = false, missileLv = 0, isSlow = false) {
    if (!isSilhouette && invulnTimer > 0 && Math.floor(t * 18) % 2 === 0) return;

    ctx.save();
    ctx.translate(cx, cy);
    if (isSilhouette) {
      ctx.scale(1, -1); // upside-down in Puyo top rift!
      ctx.globalAlpha = 0.85;
    } else {
      ctx.scale(1 - Math.abs(tilt) * 0.16, 1);
    }

    const s = size * 0.52;

    // Slow debuff ring
    if (!isSilhouette && isSlow) {
      ctx.beginPath(); ctx.arc(0, 0, s * 1.45, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.28)'; ctx.fill();
    }

    // Twin pulsing blue-white afterburner flames
    const flameH = s * (0.65 + 0.35 * Math.sin(t * 36));
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.22 - 2.5, s * 0.65);
      ctx.lineTo(dir * s * 0.22 + 2.5, s * 0.65);
      ctx.lineTo(dir * s * 0.22, s * 0.65 + flameH);
      ctx.closePath();
      ctx.fillStyle = '#38bdf8'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(dir * s * 0.22 - 1.2, s * 0.65);
      ctx.lineTo(dir * s * 0.22 + 1.2, s * 0.65);
      ctx.lineTo(dir * s * 0.22, s * 0.65 + flameH * 0.6);
      ctx.closePath();
      ctx.fillStyle = '#ffffff'; ctx.fill();
    }

    // Wingtip missile pods if missileLv > 0
    if (!isSilhouette && missileLv > 0) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-s * 0.96, s * 0.05, s * 0.22, s * 0.5);
      ctx.fillRect(s * 0.74, s * 0.05, s * 0.22, s * 0.5);
    }

    // Crimson swept delta wings (Raiden Mk-II Red!)
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.45);
    ctx.lineTo(s * 1.05, s * 0.45);
    ctx.lineTo(s * 0.92, s * 0.68);
    ctx.lineTo(s * 0.28, s * 0.45);
    ctx.lineTo(-s * 0.28, s * 0.45);
    ctx.lineTo(-s * 0.92, s * 0.68);
    ctx.lineTo(-s * 1.05, s * 0.45);
    ctx.closePath();
    ctx.fillStyle = '#dc2626'; ctx.fill();
    ctx.strokeStyle = '#fecaca'; ctx.lineWidth = 1.2; ctx.stroke();

    // White fuselage nose & center spine
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.15);
    ctx.lineTo(s * 0.30, -s * 0.15);
    ctx.lineTo(s * 0.28, s * 0.72);
    ctx.lineTo(-s * 0.28, s * 0.72);
    ctx.lineTo(-s * 0.30, -s * 0.15);
    ctx.closePath();
    ctx.fillStyle = '#f8fafc'; ctx.fill();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.stroke();

    // Cyan cockpit canopy
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.25, s * 0.14, s * 0.32, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8'; ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke();

    ctx.restore();
  }

  // ==================== 4. ANIPANG MATCH-3 BOARD ====================
  _renderAnipangBoard(ctx, engine, width, height, cw, ch, toScreenX, toScreenY, cellRect) {
    // 1) Cozy pastel upper battlefield background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#2a1834');
    bgGrad.addColorStop(0.58, '#3f2247');
    bgGrad.addColorStop(0.68, '#fff1f5');
    bgGrad.addColorStop(1, '#fef3c7');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle polka dots in upper sky
    ctx.save();
    ctx.fillStyle = 'rgba(255, 228, 239, 0.08)';
    for (let r = 0; r < 14; r += 2) {
      for (let c = (r % 4 === 0 ? 0 : 1); c < COLS; c += 2) {
        ctx.beginPath();
        ctx.arc((c + 0.5) * cw, (r + 0.5) * ch, cw * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2) Deadline line (row 14)
    this._drawDeadline(ctx, engine, width, toScreenY(DEADLINE_ROW));

    // 3) Descending Complete Bricks (candy-cookie style)
    const armorActive = engine.effects.armor > 0;
    const pushOffY = -engine.pitPushAnim * ch * 0.45;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = engine.pitGrid[r][c];
        if (!cell) continue;
        const rect = cellRect(c, r);
        rect.y += pushOffY;
        this._drawAnipangBrick(ctx, cell, rect, armorActive, engine.time);
      }
    }

    this._drawAnipangPuzzleTray(ctx, engine, width, height, cw, ch, toScreenX, toScreenY);
    this._drawAnipangFx(ctx, engine, width, height, cw, ch, toScreenX, toScreenY);
    this._drawProximityAlert(ctx, engine, width, height);
  }

  // 피버 리본 + 8×5 동물 퍼즐 + 줄무늬 빔 + 별탄 (애니팡 보드 하단 공용: 벽돌전 · 타워디펜스전)
  _drawAnipangPuzzleTray(ctx, engine, width, height, cw, ch, toScreenX, toScreenY) {
    // 4) Compact Fever & Combo Ribbon right above the Anipang puzzle tray
    const ribY = 14.55 * ch;
    const ribH = ch * 0.78;
    const feverPct = Math.max(0, Math.min(1, engine.anipangFever / 100));
    ctx.save();
    drawRoundedRect(ctx, cw * 0.25, ribY, width - cw * 0.5, ribH, 8);
    ctx.fillStyle = 'rgba(45, 20, 48, 0.9)';
    ctx.fill();
    ctx.strokeStyle = engine.anipangFever >= 100 ? '#facc15' : '#f472b6';
    ctx.lineWidth = engine.anipangFever >= 100 ? 2 : 1.2;
    ctx.stroke();

    if (feverPct > 0) {
      drawRoundedRect(ctx, cw * 0.32, ribY + 2.5, (width - cw * 0.64) * feverPct, ribH - 5, 6);
      const fg = ctx.createLinearGradient(0, ribY, width, ribY);
      fg.addColorStop(0, '#ec4899');
      fg.addColorStop(0.5, '#f59e0b');
      fg.addColorStop(1, '#34d399');
      ctx.fillStyle = fg;
      ctx.fill();
    }
    ctx.font = `900 ${Math.max(9.5, Math.round(cw * 0.35))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    const ribLabel = engine.anipangFever >= 100
      ? (engine.builderSide === 'towerdefense' ? '🌟 피버 러시 READY! (클릭/버튼)' : '🌟 FEVER READY! (클릭/버튼 발사!)')
      : `🐾 FEVER ${Math.floor(engine.anipangFever)}%${engine.anipangCombo >= 2 ? ` · ${engine.anipangCombo} COMBO!` : ''}`;
    ctx.fillText(ribLabel, width / 2, ribY + ribH / 2 + 0.5);
    ctx.restore();

    // 5) Cozy Wooden-Cream Anipang 8x5 Puzzle Tray
    const bx = ANIPANG_BOARD.x * cw;
    const by = ANIPANG_BOARD.y * ch;
    const bw = ANIPANG_BOARD.w * cw;
    const bh = ANIPANG_BOARD.h * ch;
    const tw = bw / ANIPANG_BOARD.cols;
    const th = bh / ANIPANG_BOARD.rows;

    ctx.save();
    drawRoundedRect(ctx, bx - 3, by - 3, bw + 6, bh + 6, 11);
    ctx.fillStyle = '#f9a8d4';
    ctx.fill();
    drawRoundedRect(ctx, bx, by, bw, bh, 9);
    ctx.fillStyle = '#fff9f0';
    ctx.fill();

    // Soft checkerboard tray slots
    for (let r = 0; r < ANIPANG_BOARD.rows; r++) {
      for (let c = 0; c < ANIPANG_BOARD.cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#fef3e7' : '#fae8f0';
        drawRoundedRect(ctx, bx + c * tw + 1.5, by + r * th + 1.5, tw - 3, th - 3, 6);
        ctx.fill();
      }
    }
    ctx.restore();

    // 6) Draw Animal Tiles (with smooth drop fallOffset, invalid swap bounce, specials & frost!)
    const anim = engine.anipangSwapAnim;
    for (let r = 0; r < ANIPANG_BOARD.rows; r++) {
      for (let c = 0; c < ANIPANG_BOARD.cols; c++) {
        const tile = engine.anipangGrid[r]?.[c];
        if (!tile) continue;

        let ox = 0, oy = -tile.fallOffset * th;
        if (anim && anim.invalid) {
          const prog = Math.sin((anim.t / anim.dur) * Math.PI) * 0.36;
          if (r === anim.r1 && c === anim.c1) {
            ox = (anim.c2 - anim.c1) * tw * prog;
            oy += (anim.r2 - anim.r1) * th * prog;
          } else if (r === anim.r2 && c === anim.c2) {
            ox = (anim.c1 - anim.c2) * tw * prog;
            oy += (anim.r1 - anim.r2) * th * prog;
          }
        }

        const tx = bx + c * tw + ox;
        const ty = by + r * th + oy;
        const isSelected = engine.anipangSelected && engine.anipangSelected.r === r && engine.anipangSelected.c === c;
        const isCursor = engine.anipangCursor && engine.anipangCursor.r === r && engine.anipangCursor.c === c;
        this._drawAnipangTile(ctx, tile, tx, ty, tw, th, engine.time, isSelected, isCursor);
      }
    }

    // 7) Line-Pang Rainbow Beams
    for (const bm of engine.anipangBeams) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, bm.alpha);
      ctx.strokeStyle = bm.color;
      ctx.lineWidth = bm.alpha * 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (bm.kind === 'h') {
        ctx.moveTo(bx, toScreenY(bm.y));
        ctx.lineTo(bx + bw, toScreenY(bm.y));
      } else {
        ctx.moveTo(toScreenX(bm.x), 0);
        ctx.lineTo(toScreenX(bm.x), by + bh);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = bm.alpha * 4;
      ctx.stroke();
      ctx.restore();
    }

    // 8) Flying Glowing Animal Star Projectiles
    for (const sh of engine.anipangShots) {
      if (sh.delay > 0) continue;
      const sx = toScreenX(sh.x), sy = toScreenY(sh.y);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(sh.spin);
      ctx.shadowColor = sh.color;
      ctx.shadowBlur = 10;
      this._drawStarPath(ctx, 0, 0, 5, sh.r * cw * 1.15, sh.r * cw * 0.52);
      ctx.fillStyle = sh.color;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      ctx.restore();
    }
  }

  // 충격파 · 파티클 · 피버 섬광 · 먹물 장막 (애니팡 보드 공용)
  _drawAnipangFx(ctx, engine, width, height, cw, ch, toScreenX, toScreenY) {
    // 9) Shockwaves & Particles
    for (const sw of engine.shockwaves) {
      if (sw.view !== 'both' && sw.view !== 'pit') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, sw.alpha);
      ctx.beginPath();
      ctx.arc(toScreenX(sw.x), toScreenY(sw.y), sw.r * cw, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    for (const pt of engine.particles) {
      if (pt.view !== 'both' && pt.view !== 'pit') continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(toScreenX(pt.x), toScreenY(pt.y), pt.size * cw, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 10) Fever Burst Screen Flash
    if (engine.anipangFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 224, 240, ${engine.anipangFlash * 0.55})`;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // 11) Ink / Blind Fog around cursor
    if (engine.effects.blind > 0) {
      const curPos = engine.anipangCellToBoard(engine.anipangCursor.c, engine.anipangCursor.r);
      this._drawBlindFog(ctx, engine, width, height, cw, toScreenX(curPos.x), toScreenY(curPos.y), false);
    }
  }

  _drawAnipangBrick(ctx, cell, rect, armorActive, t) {
    const pal = ANIPANG_BRICK_COLORS[cell.colorId % ANIPANG_BRICK_COLORS.length];
    const pad = 1.4;
    const shakeX = cell.hitFlash > 0 ? (Math.random() - 0.5) * 3 * cell.hitFlash : 0;
    const x = rect.x + pad + shakeX, y = rect.y + pad, w = rect.w - pad * 2, h = rect.h - pad * 2;

    ctx.save();
    // Cute candy-block base
    drawRoundedRect(ctx, x, y + 1.5, w, h - 1, 6);
    ctx.fillStyle = pal.dark;
    ctx.fill();

    drawRoundedRect(ctx, x, y, w, h - 2, 6);
    ctx.fillStyle = cell.hitFlash > 0.25 ? '#ffffff' : pal.fill;
    ctx.fill();

    if (cell.hitFlash <= 0.25) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      drawRoundedRect(ctx, x + 2.5, y + 2, w - 5, h * 0.28, 4);
      ctx.fill();
    }

    const hasGuard = armorActive && cell.armorHit < 1;
    ctx.lineWidth = hasGuard ? 2.4 : 1.3;
    ctx.strokeStyle = hasGuard
      ? `rgba(250, 204, 21, ${0.75 + 0.25 * Math.sin(t * 8)})`
      : pal.rim;
    ctx.stroke();

    if (cell.hp > 1 || hasGuard) {
      const fs = Math.max(9.5, Math.round(w * 0.44));
      ctx.font = `900 ${fs}px ui-monospace, SFMono-Regular, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = hasGuard ? '#fef08a' : '#ffffff';
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 2.2;
      const txt = hasGuard ? `${cell.hp}+` : `${cell.hp}`;
      ctx.strokeText(txt, x + w / 2, y + h * 0.52);
      ctx.fillText(txt, x + w / 2, y + h * 0.52);
    }

    if (cell.hp < cell.maxHp || (armorActive && cell.armorHit >= 1)) {
      this._drawCracks(ctx, x, y, w, h, 'rgba(60, 10, 40, 0.7)');
    }
    ctx.restore();
  }

  _drawAnipangTile(ctx, tile, tx, ty, tw, th, t, isSelected, isCursor) {
    const cx = tx + tw / 2;
    const cy = ty + th / 2;
    const pad = 2.2;
    const rad = Math.min(tw, th) * 0.42;
    const pulse = isSelected ? 1.08 + Math.sin(t * 14) * 0.04 : 1.0;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    if (tile.special === 'rainbow') {
      // Spinning pastel Rainbow Star-Candy Bomb!
      const hue = (t * 140) % 360;
      ctx.shadowColor = `hsl(${hue}, 95%, 65%)`;
      ctx.shadowBlur = 10;
      const grad = ctx.createRadialGradient(-rad * 0.2, -rad * 0.2, 2, 0, 0, rad * 1.08);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, `hsl(${hue}, 95%, 72%)`);
      grad.addColorStop(0.7, `hsl(${(hue + 120) % 360}, 90%, 62%)`);
      grad.addColorStop(1, `hsl(${(hue + 240) % 360}, 85%, 52%)`);
      ctx.beginPath();
      ctx.arc(0, 0, rad * 0.96, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.rotate(t * 2.5);
      this._drawStarPath(ctx, 0, 0, 5, rad * 0.65, rad * 0.28);
      ctx.fillStyle = '#fffbeb';
      ctx.fill();
    } else {
      // Cute rounded animal block tile
      const aInfo = ANIPANG_ANIMALS[tile.animal % ANIPANG_ANIMALS.length];
      if (tile.special === 'lineH' || tile.special === 'lineV') {
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 9;
      }

      drawRoundedRect(ctx, -tw / 2 + pad, -th / 2 + pad, tw - pad * 2, th - pad * 2, 8);
      ctx.fillStyle = aInfo.bg;
      ctx.fill();
      ctx.lineWidth = tile.special ? 2.2 : 1.2;
      ctx.strokeStyle = tile.special ? '#f59e0b' : aInfo.color;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Draw hand-crafted cute vector animal face!
      this._drawAnipangAnimalFace(ctx, 0, 1, rad * 0.92, tile.animal, t + tile.seed * 6);

      // Line Pang directional lightning badges
      if (tile.special === 'lineH' || tile.special === 'lineV') {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.92)';
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.2;
        ctx.font = `900 ${Math.max(10, Math.round(tw * 0.34))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const sym = tile.special === 'lineH' ? '↔' : '↕';
        ctx.strokeText(sym, 0, rad * 0.68);
        ctx.fillText(sym, 0, rad * 0.68);
      }
    }

    // Frozen ice block overlay (Tetris debuff!)
    if (tile.frozen > 0) {
      drawRoundedRect(ctx, -tw / 2 + 1.5, -th / 2 + 1.5, tw - 3, th - 3, 7);
      ctx.fillStyle = 'rgba(147, 197, 253, 0.56)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#e0f2fe';
      ctx.stroke();
      // Diagonal ice glint
      ctx.beginPath();
      ctx.moveTo(-tw * 0.28, -th * 0.25);
      ctx.lineTo(-tw * 0.02, -th * 0.32);
      ctx.moveTo(tw * 0.08, th * 0.25);
      ctx.lineTo(tw * 0.28, th * 0.05);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Selected tile pulsing frame
    if (isSelected) {
      drawRoundedRect(ctx, -tw / 2 + 1, -th / 2 + 1, tw - 2, th - 2, 8);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ec4899';
      ctx.stroke();
    } else if (isCursor) {
      drawRoundedRect(ctx, -tw / 2 + 1.5, -th / 2 + 1.5, tw - 3, th - 3, 8);
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = 'rgba(219, 39, 119, 0.72)';
      ctx.stroke();
    }

    ctx.restore();
  }

  _drawAnipangAnimalFace(ctx, cx, cy, r, animalId, t) {
    const a = ANIPANG_ANIMALS[animalId % ANIPANG_ANIMALS.length];
    const blink = Math.sin(t * 2.2) > 0.96;

    ctx.save();
    ctx.translate(cx, cy);

    // 1) Ears / Top silhouette per animal!
    if (animalId === 0) {
      // 🐰 Bunny tall pink ears
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.42, -r * 0.78, r * 0.22, r * 0.46, dir * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = a.color; ctx.fill();
        ctx.strokeStyle = a.dark; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(dir * r * 0.42, -r * 0.76, r * 0.11, r * 0.28, dir * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = '#fff0f6'; ctx.fill();
      }
    } else if (animalId === 1) {
      // 🐥 Chick cute top tuft feather
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.85);
      ctx.lineTo(-r * 0.2, -r * 1.15);
      ctx.lineTo(r * 0.05, -r * 0.95);
      ctx.lineTo(r * 0.22, -r * 1.12);
      ctx.lineTo(r * 0.16, -r * 0.82);
      ctx.closePath();
      ctx.fillStyle = '#f59e0b'; ctx.fill();
    } else if (animalId === 2) {
      // 🐻 Bear round ears
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(dir * r * 0.62, -r * 0.56, r * 0.29, 0, Math.PI * 2);
        ctx.fillStyle = a.color; ctx.fill();
        ctx.strokeStyle = a.dark; ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath();
        ctx.arc(dir * r * 0.62, -r * 0.56, r * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = '#fde68a'; ctx.fill();
      }
    } else if (animalId === 3) {
      // 🐸 Frog bulging top eye bumps
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(dir * r * 0.48, -r * 0.58, r * 0.30, 0, Math.PI * 2);
        ctx.fillStyle = a.color; ctx.fill();
        ctx.strokeStyle = a.dark; ctx.lineWidth = 1; ctx.stroke();
      }
    } else {
      // 🐱 Cat pointy triangular ears
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(dir * r * 0.22, -r * 0.65);
        ctx.lineTo(dir * r * 0.78, -r * 0.98);
        ctx.lineTo(dir * r * 0.78, -r * 0.28);
        ctx.closePath();
        ctx.fillStyle = a.color; ctx.fill();
        ctx.strokeStyle = a.dark; ctx.lineWidth = 1; ctx.stroke();
      }
    }

    // 2) Main plump head
    ctx.beginPath();
    ctx.ellipse(0, r * 0.06, r * 0.86, r * 0.76, 0, 0, Math.PI * 2);
    ctx.fillStyle = a.color;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = a.dark;
    ctx.stroke();

    // Soft glossy forehead shine
    ctx.beginPath();
    ctx.ellipse(-r * 0.22, -r * 0.32, r * 0.28, r * 0.14, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.fill();

    // 3) Rosy cheeks
    ctx.fillStyle = 'rgba(255, 105, 145, 0.38)';
    ctx.beginPath(); ctx.ellipse(-r * 0.52, r * 0.22, r * 0.17, r * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.52, r * 0.22, r * 0.17, r * 0.11, 0, 0, Math.PI * 2); ctx.fill();

    // 4) Eyes
    const eyeY = animalId === 3 ? -r * 0.55 : -r * 0.04;
    const eyeX = animalId === 3 ? r * 0.48 : r * 0.32;
    for (const dir of [-1, 1]) {
      if (animalId === 3) {
        ctx.beginPath(); ctx.arc(dir * eyeX, eyeY, r * 0.18, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
      }
      if (blink) {
        ctx.beginPath();
        ctx.moveTo(dir * eyeX - r * 0.12, eyeY);
        ctx.lineTo(dir * eyeX + r * 0.12, eyeY);
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.6; ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(dir * eyeX, eyeY, r * 0.125, 0, Math.PI * 2);
        ctx.fillStyle = '#1e293b'; ctx.fill();
        ctx.beginPath();
        ctx.arc(dir * eyeX - r * 0.04, eyeY - r * 0.04, r * 0.045, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; ctx.fill();
      }
    }

    // 5) Mouth / Beak / Snout / Whiskers
    if (animalId === 1) {
      // Chick orange diamond beak
      ctx.beginPath();
      ctx.moveTo(0, r * 0.06);
      ctx.lineTo(r * 0.20, r * 0.20);
      ctx.lineTo(0, r * 0.34);
      ctx.lineTo(-r * 0.20, r * 0.20);
      ctx.closePath();
      ctx.fillStyle = '#f97316'; ctx.fill();
    } else if (animalId === 2) {
      // Bear cream snout + brown nose
      ctx.beginPath();
      ctx.ellipse(0, r * 0.25, r * 0.30, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#fef3c7'; ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, r * 0.18, r * 0.11, r * 0.08, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#451a03'; ctx.fill();
    } else if (animalId === 3) {
      // Frog big happy smile
      ctx.beginPath();
      ctx.arc(0, r * 0.12, r * 0.34, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = '#14532d'; ctx.lineWidth = 1.6; ctx.stroke();
    } else {
      // Bunny / Cat cute nose + 'w' mouth
      ctx.beginPath();
      ctx.arc(0, r * 0.16, r * 0.08, 0, Math.PI * 2);
      ctx.fillStyle = animalId === 0 ? '#be185d' : '#1e3a8a'; ctx.fill();
      ctx.beginPath();
      ctx.arc(-r * 0.10, r * 0.25, r * 0.10, 0, Math.PI);
      ctx.arc(r * 0.10, r * 0.25, r * 0.10, 0, Math.PI);
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.2; ctx.stroke();
      if (animalId === 4) {
        // Cat whiskers
        ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 0.9;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(dir * r * 0.45, r * 0.14); ctx.lineTo(dir * r * 0.82, r * 0.08);
          ctx.moveTo(dir * r * 0.45, r * 0.26); ctx.lineTo(dir * r * 0.82, r * 0.30);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  _drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  _drawBlindFog(ctx, engine, width, height, cw, cx, cy, showBalls) {
    const fade = Math.min(1, engine.effects.blind * 1.4);
    ctx.save();
    const fog = ctx.createRadialGradient(cx, cy, cw * 1.5, cx, cy, cw * 5.2);
    fog.addColorStop(0, `rgba(6, 4, 12, ${0.12 * fade})`);
    fog.addColorStop(0.55, `rgba(6, 4, 12, ${0.86 * fade})`);
    fog.addColorStop(1, `rgba(4, 3, 9, ${0.96 * fade})`);
    ctx.fillStyle = fog;
    ctx.fillRect(0, 0, width, height);

    if (showBalls) {
      for (const b of engine.balls) {
        ctx.beginPath();
        ctx.arc(b.x * cw, b.y * (height / ROWS), cw * 0.22, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(254, 240, 138, ${0.38 * fade})`;
        ctx.fill();
      }
    }
    ctx.font = `900 ${Math.max(12, Math.round(cw * 0.52))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(203, 213, 225, ${0.88 * fade})`;
    const label = engine.attackerSide === 'shooter'
      ? '🌑 레이더 교란'
      : (engine.attackerSide === 'anipang' ? '🌑 먹물 장막' : '🌑 암흑 장막');
    ctx.fillText(`${label} (${engine.effects.blind.toFixed(1)}s)`, width / 2, height * 0.36);
    ctx.restore();
  }

  _drawProximityAlert(ctx, engine, width, height) {
    if (engine.status !== 'playing') return;
    const stats = engine.getCompleteStats();
    const remainRows = Math.max(0, WIN_HEIGHT - stats.height);
    const pulse = 0.6 + 0.4 * Math.sin(engine.time * 10);

    if (remainRows <= 3 && remainRows > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(239, 68, 68, ${pulse * 0.7})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, width - 6, height - 6);
      ctx.fillStyle = `rgba(220, 38, 38, ${0.82 * pulse})`;
      drawRoundedRect(ctx, width * 0.14, height * 0.52, width * 0.72, 24, 8);
      ctx.fill();
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff';
      ctx.fillText(`⚠ 방어선 위기! ${remainRows}줄 남음!`, width / 2, height * 0.52 + 12);
      ctx.restore();
    } else if (stats.count <= 10 && stats.count > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(217, 119, 6, ${0.85 * pulse})`;
      drawRoundedRect(ctx, width * 0.16, height * 0.52, width * 0.68, 24, 8);
      ctx.fill();
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fffbeb';
      ctx.fillText(`🔥 승리 임박! 벽돌 ${stats.count}개 남음`, width / 2, height * 0.52 + 12);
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
      ctx.beginPath(); ctx.arc(bx, by, bb.r * w, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)'; ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(58, 134, 255, 0.035)';
    for (let c = 0; c < COLS; c += 2) ctx.fillRect(c * cw, 0, cw, h);

    // Top rift banner with clear frontline progress bar + text!
    const riftH = ch * 2.8;
    const riftGrad = ctx.createLinearGradient(0, 0, 0, riftH);
    riftGrad.addColorStop(0, 'rgba(18, 22, 34, 0.94)');
    riftGrad.addColorStop(0.72, 'rgba(30, 26, 44, 0.62)');
    riftGrad.addColorStop(1, 'rgba(30, 26, 44, 0)');
    ctx.fillStyle = riftGrad;
    ctx.fillRect(0, 0, w, riftH);

    const stats = engine.getCompleteStats();
    const pct = Math.min(1, stats.height / WIN_HEIGHT);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(8, 6, w - 16, 7);
    ctx.fillStyle = stats.height >= WIN_HEIGHT - 3 ? '#facc15' : '#38bdf8';
    ctx.fillRect(8, 6, (w - 16) * pct, 7);

    ctx.font = `800 ${Math.max(9, Math.round(w * 0.035))}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(`적 전선 ${stats.height}/${WIN_HEIGHT}줄 · 벽돌 ${stats.count}개`, w / 2, 24);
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

    const fs = Math.max(9, Math.round(w * 0.036));
    ctx.font = `800 ${fs}px system-ui, sans-serif`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('⚠ 방어선 (15줄 돌파 시 테트리스 승)', w - 6, dlY + 3);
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
    ctx.fillStyle = cell.hitFlash > 0.25 ? '#ffffff' : pal.fill; ctx.fill();

    if (cell.hitFlash <= 0.25) {
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 1, y + 1, w - 2, 2.5);
      ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fillRect(x + 1, y + h - 3, w - 2, 2.5);
    }

    const hasGuard = armorActive && cell.armorHit < 1;
    ctx.lineWidth = hasGuard ? 2.4 : (cell.hp >= 3 ? 2.4 : cell.hp === 2 ? 1.8 : 1.1);
    ctx.strokeStyle = cell.hitFlash > 0.25
      ? '#fef08a'
      : (hasGuard
        ? `rgba(250, 204, 21, ${0.75 + 0.25 * Math.sin(t * 8)})`
        : (cell.hp >= 3 ? '#f59e0b' : cell.hp === 2 ? '#cbd5e1' : pal.rim));
    ctx.stroke();

    if (hasGuard && cell.hitFlash <= 0.25) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.14)'; ctx.fill();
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
    const px = toScreenX(p.x - p.w / 2), pw = p.w * cw, ph = PADDLE_H * ch;
    const cy = isPuyo ? ch * 1.65 : toScreenY(PADDLE_Y);
    const py = cy - ph / 2;

    ctx.save();
    if (isPuyo) ctx.globalAlpha = 0.85;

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

    if (!isPuyo && engine.effects.laser > 0) {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(px + 2, py - 7, 5, 8); ctx.fillRect(px + pw - 7, py - 7, 5, 8);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(px + 3.5, py - 8, 2, 4); ctx.fillRect(px + pw - 5.5, py - 8, 2, 4);
    }

    drawRoundedRect(ctx, px, py, pw, ph, ph * 0.45);
    const pg = ctx.createLinearGradient(px, py, px, py + ph);
    if (p.hitFlash > 0.2) { pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#fde047'); }
    else if (engine.effects.paddleSlow > 0) { pg.addColorStop(0, '#c084fc'); pg.addColorStop(1, '#6b21a8'); }
    else if (engine.effects.wide > 0) { pg.addColorStop(0, '#34d399'); pg.addColorStop(1, '#047857'); }
    else if (engine.effects.shrink > 0) { pg.addColorStop(0, '#f87171'); pg.addColorStop(1, '#991b1b'); }
    else { pg.addColorStop(0, '#f59e0b'); pg.addColorStop(0.5, '#d97706'); pg.addColorStop(1, '#78350f'); }
    ctx.fillStyle = pg; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = engine.elementSlots.length >= 2 ? '#fef08a' : '#fed7aa'; ctx.stroke();

    ctx.beginPath(); ctx.arc(toScreenX(p.x), cy, ph * 0.36, 0, Math.PI * 2);
    ctx.fillStyle = engine.elementSlots.length >= 2
      ? '#fef08a' : (engine.activeImbue ? ELEMENT_INFO[engine.activeImbue].color : '#38bdf8');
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
