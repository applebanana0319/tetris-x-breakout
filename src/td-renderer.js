// 애니팡 vs 타워디펜스 화면 렌더러
// - 'td'         : 타워디펜스 전장 (경로 · 타워 · 몬스터 · 하단 타워 팔레트)
// - 'anipang_td' : 애니팡 소환 보드 (상단 전황 · 소환 건물 5×3 · 하단 동물 퍼즐)
// DualRenderer(renderer.js)의 애니팡 그리기 함수를 재사용합니다.

import { COLS, ANIPANG_ANIMALS } from './engine.js';
import {
  TD_PATH,
  TD_PATH_LEN,
  TD_BASE,
  TD_FIELD_ROWS,
  TD_PALETTE_Y,
  TD_PALETTE_H,
  TD_TOWER_TYPES,
  TD_TOWER_INFO,
  TD_MONSTER_INFO,
  TD_MAX_LEVEL,
  SUMMON_COLS,
  SUMMON_ROWS,
  SUMMON_GRID,
  TD_RULES,
  isTdBuildable,
  tdTowerStats,
} from './td.js';

function tdRoundRect(ctx, x, y, w, h, r) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function tdText(ctx, text, x, y, size, color, align = 'center', stroke = 'rgba(0,0,0,0.55)') {
  ctx.font = `900 ${Math.max(8, Math.round(size))}px system-ui, -apple-system, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.lineWidth = Math.max(2, size * 0.2);
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function tdBar(ctx, x, y, w, h, pct, color, bg = 'rgba(15, 23, 42, 0.75)') {
  tdRoundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  const p = Math.max(0, Math.min(1, pct));
  if (p > 0) {
    tdRoundRect(ctx, x + 1, y + 1, Math.max(h - 2, (w - 2) * p), h - 2, (h - 2) / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

function tdStars(ctx, cx, cy, lv, size) {
  const txt = '★'.repeat(lv);
  tdText(ctx, txt, cx, cy, size, lv >= TD_MAX_LEVEL ? '#f472b6' : '#facc15', 'center', 'rgba(30,20,0,0.75)');
}

// ==================== 타워디펜스 전장 ====================
export function renderTowerDefenseView(r, ctx, engine, width, height, cw, ch, toScreenX, toScreenY) {
  const td = engine.td;
  const t = engine.time;
  const fieldH = TD_FIELD_ROWS * ch;

  // 1) 잔디 배경 + 격자
  const bg = ctx.createLinearGradient(0, 0, 0, fieldH);
  bg.addColorStop(0, '#1d3b2a');
  bg.addColorStop(1, '#2f5d3c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  for (let rr = 0; rr < TD_FIELD_ROWS; rr++) {
    for (let c = 0; c < COLS; c++) {
      if ((rr + c) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.025)';
        ctx.fillRect(c * cw, rr * ch, cw, ch);
      }
      if (isTdBuildable(c, rr) && !td.towers[rr][c]) {
        ctx.fillStyle = 'rgba(187, 247, 208, 0.10)';
        ctx.beginPath();
        ctx.arc((c + 0.5) * cw, (rr + 0.5) * ch, cw * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 2) 몬스터 길
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  TD_PATH.forEach((p, i) => (i === 0 ? ctx.moveTo(toScreenX(p.x), toScreenY(p.y)) : ctx.lineTo(toScreenX(p.x), toScreenY(p.y))));
  ctx.strokeStyle = '#7c5b34';
  ctx.lineWidth = cw * 0.98;
  ctx.stroke();
  ctx.strokeStyle = '#d6b37a';
  ctx.lineWidth = cw * 0.8;
  ctx.stroke();
  ctx.setLineDash([cw * 0.25, cw * 0.35]);
  ctx.lineDashOffset = -t * cw * 1.2;
  ctx.strokeStyle = 'rgba(120, 82, 40, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // 3) 포털 (몬스터 입구)
  const portal = TD_PATH[0];
  ctx.save();
  const px = toScreenX(portal.x), py = toScreenY(0.35);
  const pg = ctx.createRadialGradient(px, py, 2, px, py, cw * 0.75);
  pg.addColorStop(0, '#f5d0fe');
  pg.addColorStop(0.5, '#a855f7');
  pg.addColorStop(1, 'rgba(88, 28, 135, 0)');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(px, py, cw * 0.75, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 208, 254, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(px, py, cw * (0.35 + 0.08 * Math.sin(t * 5)), t * 3, t * 3 + Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();

  // 4) 기지 (성)
  drawCastle(ctx, engine, cw, ch);

  // 5) 타워
  const hov = td.hover || td.cursor;
  for (let rr = 0; rr < TD_FIELD_ROWS; rr++) {
    for (let c = 0; c < COLS; c++) {
      const tw = td.towers[rr][c];
      if (tw) drawTower(r, ctx, tw, c, rr, cw, ch, t);
    }
  }

  // 6) 선택 칸 · 건설 미리보기 · 사거리
  if (hov && engine.status === 'playing') {
    const { r: hr, c: hc } = hov;
    const existing = td.towers[hr]?.[hc];
    const buildable = isTdBuildable(hc, hr);
    const type = existing ? existing.type : td.selectedType;
    const lv = existing ? existing.lv : 1;
    const st = tdTowerStats(type, lv);
    ctx.save();
    if (buildable || existing) {
      ctx.beginPath();
      ctx.arc((hc + 0.5) * cw, (hr + 0.5) * ch, st.range * cw, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const affordable = td.gold >= TD_TOWER_INFO[td.selectedType].cost;
    ctx.strokeStyle = !buildable && !existing ? '#f87171' : (existing ? '#e2e8f0' : (affordable ? '#facc15' : '#fb923c'));
    ctx.lineWidth = 2;
    tdRoundRect(ctx, hc * cw + 1.5, hr * ch + 1.5, cw - 3, ch - 3, 5);
    ctx.stroke();
    if (buildable && !existing) {
      ctx.globalAlpha = 0.55;
      drawTower(r, ctx, { type: td.selectedType, lv: 1, flash: 0, aim: -Math.PI / 2 }, hc, hr, cw, ch, t);
      ctx.globalAlpha = 1;
      const run = engine.previewTowerMerge(hc, hr);
      if (run >= 3) tdText(ctx, `합체! ×${run}`, (hc + 0.5) * cw, (hr - 0.25) * ch, cw * 0.36, '#facc15');
    }
    ctx.restore();
  }

  // 7) 몬스터
  const monsters = td.monsters.filter((m) => m.dist >= 0).sort((a, b) => a.y - b.y);
  for (const m of monsters) drawMonster(r, ctx, m, cw, ch, t, engine.feverRush > 0);

  // 8) 투사체 · 번개
  for (const pr of td.projectiles) {
    const sx = toScreenX(pr.x), sy = toScreenY(pr.y);
    ctx.save();
    if (pr.kind === 'archer') {
      const ang = Math.atan2(pr.ty - pr.y, pr.tx - pr.x);
      ctx.translate(sx, sy);
      ctx.rotate(ang);
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.22, 0);
      ctx.lineTo(cw * 0.12, 0);
      ctx.stroke();
      ctx.fillStyle = '#e5e7eb';
      ctx.beginPath();
      ctx.moveTo(cw * 0.2, 0);
      ctx.lineTo(cw * 0.08, -3);
      ctx.lineTo(cw * 0.08, 3);
      ctx.fill();
    } else {
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = 8;
      ctx.fillStyle = pr.kind === 'cannon' ? '#1f2937' : '#bae6fd';
      ctx.beginPath();
      ctx.arc(sx, sy, cw * (pr.kind === 'cannon' ? 0.15 : 0.12), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const a of td.arcs) r._drawLightning(ctx, toScreenX(a.x1), toScreenY(a.y1), toScreenX(a.x2), toScreenY(a.y2), a.color, a.alpha);

  // 9) 충격파 · 파티클
  drawFxForView(ctx, engine, 'td', cw, toScreenX, toScreenY);

  // 10) 상단 자원 표시
  ctx.save();
  tdRoundRect(ctx, width - cw * 5.6, ch * 0.12, cw * 5.45, ch * 0.78, 7);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fill();
  tdText(ctx, `💰 ${Math.floor(td.gold)}`, width - cw * 4.55, ch * 0.52, cw * 0.4, '#facc15');
  tdText(ctx, `🛡 ${Math.floor(td.gauge)}%`, width - cw * 1.6, ch * 0.52, cw * 0.4, '#7dd3fc');
  ctx.restore();

  // 11) 하단 타워 팔레트
  drawPalette(ctx, engine, width, cw, ch);

  // 12) 메테오 섬광 · 위기 경고
  if (td.meteorFlash > 0) {
    ctx.fillStyle = `rgba(251, 146, 60, ${td.meteorFlash * 0.35})`;
    ctx.fillRect(0, 0, width, height);
  }
  if (engine.status === 'playing') {
    const pulse = 0.6 + 0.4 * Math.sin(t * 10);
    let msg = null, col = null;
    if (td.baseHp <= 6) { msg = `⚠ 기지 위기! HP ${td.baseHp}`; col = `rgba(220, 38, 38, ${0.85 * pulse})`; }
    else if (td.gauge >= 85) { msg = `🛡 승리 임박! 방어 ${Math.floor(td.gauge)}%`; col = `rgba(2, 132, 199, ${0.85 * pulse})`; }
    if (msg) {
      ctx.save();
      tdRoundRect(ctx, width * 0.16, height * 0.47, width * 0.68, 24, 8);
      ctx.fillStyle = col;
      ctx.fill();
      tdText(ctx, msg, width / 2, height * 0.47 + 12, 11, '#ffffff', 'center', null);
      ctx.restore();
    }
  }
}

function drawCastle(ctx, engine, cw, ch) {
  const td = engine.td;
  const x = TD_BASE.c0 * cw + cw * 0.15;
  const y = TD_BASE.r0 * ch + ch * 0.05;
  const w = (TD_BASE.c1 - TD_BASE.c0 + 1) * cw - cw * 0.3;
  const h = (TD_BASE.r1 - TD_BASE.r0 + 1) * ch - ch * 0.15;
  ctx.save();
  const hit = td.baseFlash;
  ctx.fillStyle = hit > 0 ? `rgb(${120 + hit * 120}, 80, 80)` : '#64748b';
  ctx.fillRect(x, y + h * 0.3, w, h * 0.7);
  // 성벽 톱니
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(x + (w / 5) * i + 1, y + h * 0.18, w / 5 - 4, h * 0.14);
  }
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + w * 0.38, y + h * 0.55, w * 0.24, h * 0.45);
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y - h * 0.12);
  ctx.lineTo(x + w * 0.5 + cw * 0.45, y + h * 0.0);
  ctx.lineTo(x + w * 0.5, y + h * 0.1);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y - h * 0.15);
  ctx.lineTo(x + w * 0.5, y + h * 0.2);
  ctx.stroke();
  tdBar(ctx, x - cw * 0.1, y - ch * 0.05 - 6, w + cw * 0.2, 7, td.baseHp / td.baseMaxHp, td.baseHp <= 6 ? '#ef4444' : '#22c55e');
  tdText(ctx, `❤ ${td.baseHp}`, x + w / 2, y + h * 0.72, cw * 0.36, '#ffffff');
  ctx.restore();
}

function drawTower(r, ctx, tw, c, rr, cw, ch, t) {
  const info = TD_TOWER_INFO[tw.type];
  const cx = (c + 0.5) * cw, cy = (rr + 0.5) * ch;
  const s = Math.min(cw, ch);
  ctx.save();
  if (tw.flash > 0) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 12 * Math.min(1, tw.flash);
  }
  tdRoundRect(ctx, cx - s * 0.42, cy - s * 0.42, s * 0.84, s * 0.84, s * 0.2);
  ctx.fillStyle = '#1e293b';
  ctx.fill();
  ctx.lineWidth = tw.lv >= 3 ? 2.4 : 1.6;
  ctx.strokeStyle = info.color;
  ctx.stroke();
  ctx.shadowBlur = 0;
  // 포신 방향 표시
  ctx.strokeStyle = info.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(tw.aim || 0) * s * 0.4, cy + Math.sin(tw.aim || 0) * s * 0.4);
  ctx.stroke();
  ctx.font = `${Math.round(s * 0.46)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(info.icon, cx, cy - s * 0.02);
  tdStars(ctx, cx, cy + s * 0.33, tw.lv, s * 0.22);
  ctx.restore();
}

function drawMonster(r, ctx, m, cw, ch, t, rush) {
  const sx = m.x * cw;
  const sy = m.y * ch + Math.sin(m.bob) * 1.5;
  const rad = cw * (0.27 + 0.05 * (m.lv - 1));
  ctx.save();
  if (rush) {
    ctx.shadowColor = '#f472b6';
    ctx.shadowBlur = 10;
  }
  if (m.shield > 0) {
    ctx.beginPath();
    ctx.arc(sx, sy, rad * 1.3, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  r._drawAnipangAnimalFace(ctx, sx, sy, rad, m.animal, t + m.id);
  ctx.shadowBlur = 0;
  if (m.slowTimer > 0 && !TD_MONSTER_INFO[m.animal].slowImmune) {
    ctx.beginPath();
    ctx.arc(sx, sy, rad * 1.05, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(147, 197, 253, 0.38)';
    ctx.fill();
  }
  if (m.hitFlash > 0) {
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${m.hitFlash * 0.45})`;
    ctx.fill();
  }
  tdBar(ctx, sx - rad, sy - rad - 6, rad * 2, 4, m.hp / m.maxHp, m.hp / m.maxHp > 0.5 ? '#4ade80' : '#f87171');
  if (m.lv > 1) tdText(ctx, `${m.lv}`, sx + rad * 0.9, sy + rad * 0.75, cw * 0.28, '#facc15');
  ctx.restore();
}

function drawPalette(ctx, engine, width, cw, ch) {
  const td = engine.td;
  const y = TD_PALETTE_Y * ch;
  const h = TD_PALETTE_H * ch;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 15, 28, 0.92)';
  ctx.fillRect(0, y - ch * 0.12, width, h + ch * 0.4);
  TD_TOWER_TYPES.forEach((type, i) => {
    const info = TD_TOWER_INFO[type];
    const bx = (0.15 + i * 2.0) * cw;
    const bw = 1.9 * cw;
    const sel = td.selectedType === type;
    const ok = td.gold >= info.cost;
    tdRoundRect(ctx, bx, y, bw, h * 0.92, 8);
    ctx.fillStyle = sel ? 'rgba(250, 204, 21, 0.16)' : 'rgba(30, 41, 59, 0.9)';
    ctx.fill();
    ctx.lineWidth = sel ? 2.2 : 1;
    ctx.strokeStyle = sel ? '#facc15' : info.color;
    ctx.stroke();
    ctx.globalAlpha = ok ? 1 : 0.45;
    ctx.font = `${Math.round(cw * 0.62)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(info.icon, bx + bw / 2, y + h * 0.27);
    tdText(ctx, info.name, bx + bw / 2, y + h * 0.56, cw * 0.3, '#e2e8f0', 'center', null);
    tdText(ctx, `${info.cost}G`, bx + bw / 2, y + h * 0.78, cw * 0.3, ok ? '#facc15' : '#f87171', 'center', null);
    ctx.globalAlpha = 1;
    tdText(ctx, `${i + 1}`, bx + cw * 0.22, y + h * 0.13, cw * 0.24, '#94a3b8', 'center', null);
  });
  // 메테오 버튼
  const mx = 8.15 * cw, mw = width - mx - cw * 0.12;
  const ready = td.meteor >= 100;
  tdRoundRect(ctx, mx, y, mw, h * 0.92, 8);
  ctx.fillStyle = ready ? 'rgba(251, 146, 60, 0.3)' : 'rgba(30, 41, 59, 0.9)';
  ctx.fill();
  ctx.lineWidth = ready ? 2.2 : 1;
  ctx.strokeStyle = ready ? '#fb923c' : '#64748b';
  ctx.stroke();
  const fillH = (h * 0.92 - 4) * (td.meteor / 100);
  ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
  ctx.fillRect(mx + 2, y + h * 0.92 - 2 - fillH, mw - 4, fillH);
  ctx.font = `${Math.round(cw * 0.55)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('☄️', mx + mw / 2, y + h * 0.3);
  tdText(ctx, ready ? 'GO!' : `${Math.floor(td.meteor)}%`, mx + mw / 2, y + h * 0.68, cw * 0.3, ready ? '#fde68a' : '#cbd5e1', 'center', null);
  ctx.restore();
}

function drawFxForView(ctx, engine, view, cw, toScreenX, toScreenY) {
  for (const sw of engine.shockwaves) {
    if (sw.view !== view) continue;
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
    if (pt.view !== view) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(toScreenX(pt.x), toScreenY(pt.y), pt.size * cw, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ==================== 애니팡 소환 보드 ====================
export function renderSummonView(r, ctx, engine, width, height, cw, ch, toScreenX, toScreenY) {
  const td = engine.td;
  const t = engine.time;

  // 1) 배경
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#2a1834');
  bg.addColorStop(0.6, '#3f2247');
  bg.addColorStop(0.68, '#fff1f5');
  bg.addColorStop(1, '#fef3c7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2) 상단 전황 패널: 적 기지 HP · 방어 게이지 · 진격 중인 몬스터
  ctx.save();
  tdRoundRect(ctx, cw * 0.2, ch * 0.2, width - cw * 0.4, ch * 3.85, 10);
  ctx.fillStyle = 'rgba(24, 12, 30, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(244, 114, 182, 0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  tdText(ctx, '🏰 적 기지 HP', cw * 0.55, ch * 0.75, cw * 0.32, '#fecaca', 'left', null);
  tdText(ctx, `${td.baseHp} / ${td.baseMaxHp}`, width - cw * 0.55, ch * 0.75, cw * 0.32, '#fecaca', 'right', null);
  tdBar(ctx, cw * 0.5, ch * 1.02, width - cw * 1.0, ch * 0.32, td.baseHp / td.baseMaxHp, '#ef4444');

  tdText(ctx, '🛡 적 방어 게이지 (100%면 패배)', cw * 0.55, ch * 1.7, cw * 0.3, '#bae6fd', 'left', null);
  tdText(ctx, `${Math.floor(td.gauge)}%`, width - cw * 0.55, ch * 1.7, cw * 0.32, td.gauge >= 85 ? '#f87171' : '#bae6fd', 'right', null);
  tdBar(ctx, cw * 0.5, ch * 1.95, width - cw * 1.0, ch * 0.26, td.gauge / 100, td.gauge >= 85 ? '#f97316' : '#38bdf8');

  // 진격 레인: 몬스터가 경로를 얼마나 왔는지 점으로 표시
  const laneX = cw * 0.6, laneW = width - cw * 1.9, laneY = ch * 2.85;
  tdRoundRect(ctx, laneX, laneY - ch * 0.22, laneW, ch * 0.44, ch * 0.22);
  ctx.fillStyle = 'rgba(214, 179, 122, 0.35)';
  ctx.fill();
  ctx.font = `${Math.round(cw * 0.45)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🏰', laneX + laneW + cw * 0.5, laneY);
  for (const m of td.monsters) {
    if (m.dist < 0) continue;
    const p = Math.min(1, m.dist / TD_PATH_LEN);
    ctx.beginPath();
    ctx.arc(laneX + laneW * p, laneY, cw * (0.1 + 0.03 * m.lv), 0, Math.PI * 2);
    ctx.fillStyle = ANIPANG_ANIMALS[m.animal].color;
    ctx.fill();
  }
  const marching = td.monsters.filter((m) => m.dist >= 0).length;
  tdText(ctx, `진격 중 ${marching}마리 · 처치당함 ${td.kills} · 돌파 ${td.leaks}`, width / 2, ch * 3.62, cw * 0.28, '#f5d0fe', 'center', null);
  ctx.restore();

  // 3) 소환 건물 슬롯
  const { x: gx, y: gy, w: gw, h: gh } = SUMMON_GRID;
  const sw = (gw / SUMMON_COLS) * cw;
  const sh = (gh / SUMMON_ROWS) * ch;
  const openRows = engine.getUnlockedSummonRows();
  for (let rr = 0; rr < SUMMON_ROWS; rr++) {
    for (let c = 0; c < SUMMON_COLS; c++) {
      const x = gx * cw + c * sw + 3;
      const y = gy * ch + rr * sh + 3;
      const w = sw - 6, h = sh - 6;
      const b = engine.summonGrid[rr][c];
      const locked = rr >= openRows;
      const sel = engine.summonSelected && engine.summonSelected.r === rr && engine.summonSelected.c === c;
      ctx.save();
      tdRoundRect(ctx, x, y, w, h, 9);
      if (locked) {
        ctx.fillStyle = 'rgba(15, 10, 20, 0.6)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (c === 2) {
          const left = Math.max(0, Math.ceil(rr * TD_RULES.rowUnlockSec - t));
          tdText(ctx, `🔒 ${left}초 후 개방`, x + w / 2, y + h / 2, cw * 0.3, '#94a3b8', 'center', null);
        }
        ctx.restore();
        continue;
      }
      if (!b) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        ctx.fill();
        ctx.strokeStyle = sel ? '#ec4899' : 'rgba(244, 114, 182, 0.35)';
        ctx.lineWidth = sel ? 2.5 : 1;
        ctx.stroke();
        ctx.restore();
        continue;
      }
      const a = ANIPANG_ANIMALS[b.animal];
      if (b.flash > 0) {
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 14 * Math.min(1, b.flash);
      }
      ctx.fillStyle = a.bg;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = sel ? 3 : (b.lv >= 3 ? 2.4 : 1.6);
      ctx.strokeStyle = sel ? '#ec4899' : a.dark;
      ctx.stroke();
      // 지붕
      ctx.fillStyle = a.color;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.12, y + h * 0.3);
      ctx.lineTo(x + w * 0.5, y + h * 0.08);
      ctx.lineTo(x + w * 0.88, y + h * 0.3);
      ctx.closePath();
      ctx.fill();
      r._drawAnipangAnimalFace(ctx, x + w / 2, y + h * 0.5, Math.min(w, h) * 0.26, b.animal, t + b.seed * 5);
      tdStars(ctx, x + w / 2, y + h * 0.75, b.lv, cw * 0.28);
      // 출격 타이머
      const prog = 1 - Math.max(0, b.timer) / b.interval;
      tdBar(ctx, x + w * 0.12, y + h * 0.86, w * 0.76, 5, prog, a.dark, 'rgba(0,0,0,0.2)');
      if (b.charge > 0) {
        tdText(ctx, `+${b.charge}/${engine.getBuildingChargeNeed(b)}`, x + w - 4, y + 9, cw * 0.24, a.dark, 'right', 'rgba(255,255,255,0.8)');
      }
      ctx.restore();
    }
  }

  // 4) 퍼즐 · 피버 리본 · 이펙트 (기존 애니팡 그리기 재사용)
  r._drawAnipangPuzzleTray(ctx, engine, width, height, cw, ch, toScreenX, toScreenY);
  r._drawAnipangFx(ctx, engine, width, height, cw, ch, toScreenX, toScreenY);

  if (engine.status === 'playing') {
    const pulse = 0.6 + 0.4 * Math.sin(t * 10);
    let msg = null, col = null;
    if (td.gauge >= 85) { msg = `⚠ 적 방어 ${Math.floor(td.gauge)}%! 총공격!`; col = `rgba(220, 38, 38, ${0.85 * pulse})`; }
    else if (td.baseHp <= 6) { msg = `🔥 승리 임박! 기지 HP ${td.baseHp}`; col = `rgba(217, 119, 6, ${0.85 * pulse})`; }
    if (msg) {
      ctx.save();
      tdRoundRect(ctx, width * 0.16, ch * 9.0, width * 0.68, 24, 8);
      ctx.fillStyle = col;
      ctx.fill();
      tdText(ctx, msg, width / 2, ch * 9.0 + 12, 11, '#ffffff', 'center', null);
      ctx.restore();
    }
  }
}
