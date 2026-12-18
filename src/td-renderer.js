// 애니팡 vs 타워디펜스 화면 렌더러
// - 'td'         : 타워디펜스 전장 (경로 · 타워 · 몬스터 · 하단 타워 팔레트)
// - 'anipang_td' : 애니팡 소환 보드 (상단 전황 · 소환 건물 5×3 · 하단 동물 퍼즐)
// DualRenderer(renderer.js)의 애니팡 그리기 함수를 재사용합니다.

import { COLS, ANIPANG_ANIMALS } from './engine.js';
import {
  TD_PATH,
  TD_PATH_LEN,
  tdPathPoint,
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
// 타워 종류별 색 팔레트 (밝은 면 · 기본 · 어두운 면)
const TD_TOWER_SKIN = {
  archer: { light: '#bbf7d0', main: '#22c55e', dark: '#15803d' },
  cannon: { light: '#fed7aa', main: '#f97316', dark: '#c2410c' },
  frost: { light: '#e0f2fe', main: '#38bdf8', dark: '#0369a1' },
  tesla: { light: '#ede9fe', main: '#a78bfa', dark: '#6d28d9' },
};
// 레벨별 받침 테두리 색 (Lv.1 돌 · Lv.2 은 · Lv.3 금 · Lv.4 핑크 다이아)
const TD_LEVEL_RIM = ['#64748b', '#e2e8f0', '#facc15', '#f472b6'];

// 좌표 기반 고정 난수 (배경 장식이 프레임마다 흔들리지 않도록)
function tdHash(a, b, salt = 0) {
  let h = (a * 374761393 + b * 668265263 + salt * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function tdMix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (sh) => Math.round(((pa >> sh) & 255) * (1 - k) + ((pb >> sh) & 255) * k);
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

function tdStarPath(ctx, cx, cy, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function tdCoin(ctx, cx, cy, rad) {
  const g = ctx.createRadialGradient(cx - rad * 0.35, cy - rad * 0.35, rad * 0.1, cx, cy, rad);
  g.addColorStop(0, '#fef9c3');
  g.addColorStop(0.55, '#facc15');
  g.addColorStop(1, '#ca8a04');
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1, rad * 0.18);
  ctx.strokeStyle = '#a16207';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, rad * 0.55, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(161, 98, 7, 0.7)';
  ctx.lineWidth = Math.max(0.8, rad * 0.12);
  ctx.stroke();
}

function tdShieldPath(ctx, cx, cy, s) {
  ctx.beginPath();
  ctx.moveTo(cx, cy - s);
  ctx.quadraticCurveTo(cx + s * 0.95, cy - s * 0.75, cx + s * 0.85, cy - s * 0.15);
  ctx.quadraticCurveTo(cx + s * 0.7, cy + s * 0.7, cx, cy + s);
  ctx.quadraticCurveTo(cx - s * 0.7, cy + s * 0.7, cx - s * 0.85, cy - s * 0.15);
  ctx.quadraticCurveTo(cx - s * 0.95, cy - s * 0.75, cx, cy - s);
  ctx.closePath();
}

// 정적인 전장 배경(잔디 · 장식 · 길)은 한 번만 그려 캐시합니다
const tdBgCache = { key: '', canvas: null };

function tdTracePath(ctx, cw, ch, dx = 0, dy = 0) {
  ctx.beginPath();
  TD_PATH.forEach((p, i) => {
    const x = p.x * cw + dx, y = p.y * ch + dy;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
}

function paintTdBackground(g, width, height, cw, ch) {
  const fieldH = TD_FIELD_ROWS * ch;

  // 잔디
  const grass = g.createLinearGradient(0, 0, 0, fieldH);
  grass.addColorStop(0, '#4f9d55');
  grass.addColorStop(1, '#3b8546');
  g.fillStyle = grass;
  g.fillRect(0, 0, width, height);
  for (let rr = 0; rr < TD_FIELD_ROWS; rr++) {
    for (let c = 0; c < COLS; c++) {
      if ((rr + c) % 2 === 0) {
        g.fillStyle = 'rgba(255, 255, 255, 0.045)';
        g.fillRect(c * cw, rr * ch, cw, ch);
      }
      if (!isTdBuildable(c, rr)) continue;
      // 잔디 포기
      const tufts = 1 + Math.floor(tdHash(c, rr, 1) * 3);
      for (let k = 0; k < tufts; k++) {
        const tx = c * cw + cw * (0.15 + 0.7 * tdHash(c, rr, 10 + k));
        const ty = rr * ch + ch * (0.2 + 0.7 * tdHash(c, rr, 20 + k));
        g.strokeStyle = k % 2 ? 'rgba(187, 247, 208, 0.28)' : 'rgba(20, 83, 45, 0.38)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(tx - 2, ty - 2.5);
        g.lineTo(tx, ty + 1);
        g.lineTo(tx + 2, ty - 2.5);
        g.stroke();
      }
      // 꽃 · 돌멩이
      const deco = tdHash(c, rr, 3);
      if (deco < 0.09) {
        const fx = c * cw + cw * (0.25 + 0.5 * tdHash(c, rr, 4));
        const fy = rr * ch + ch * (0.25 + 0.5 * tdHash(c, rr, 5));
        const petal = ['#fef9c3', '#fbcfe8', '#ffffff', '#ddd6fe'][Math.floor(tdHash(c, rr, 6) * 4)];
        g.fillStyle = petal;
        for (let k = 0; k < 5; k++) {
          const a = (k * Math.PI * 2) / 5;
          g.beginPath();
          g.arc(fx + Math.cos(a) * 1.8, fy + Math.sin(a) * 1.8, 1.4, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#f59e0b';
        g.beginPath();
        g.arc(fx, fy, 1.1, 0, Math.PI * 2);
        g.fill();
      } else if (deco < 0.13) {
        const sx = c * cw + cw * (0.3 + 0.4 * tdHash(c, rr, 7));
        const sy = rr * ch + ch * (0.35 + 0.4 * tdHash(c, rr, 8));
        g.fillStyle = 'rgba(15, 23, 42, 0.22)';
        g.beginPath();
        g.ellipse(sx + 0.8, sy + 1.6, 3.6, 1.8, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#a8a29e';
        g.beginPath();
        g.ellipse(sx, sy, 3.4, 2.4, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.beginPath();
        g.ellipse(sx - 1, sy - 0.9, 1.4, 0.8, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // 흙길: 그림자 → 테두리 → 흙 → 가운데 밝은 면
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  tdTracePath(g, cw, ch, 0, ch * 0.1);
  g.strokeStyle = 'rgba(20, 50, 25, 0.35)';
  g.lineWidth = cw * 1.02;
  g.stroke();
  tdTracePath(g, cw, ch);
  g.strokeStyle = '#8a6438';
  g.lineWidth = cw * 0.96;
  g.stroke();
  g.strokeStyle = '#d9b47a';
  g.lineWidth = cw * 0.8;
  g.stroke();
  g.strokeStyle = '#e6c891';
  g.lineWidth = cw * 0.42;
  g.stroke();
  g.restore();

  // 길 위 자갈
  for (let d = 0.2, i = 0; d < TD_PATH_LEN; d += 0.42, i++) {
    const p = tdPathPoint(d);
    if (p.y < 0) continue;
    const side = (tdHash(i, 7, 9) - 0.5) * 0.6;
    const nx = -Math.sin(p.dir), ny = Math.cos(p.dir);
    const x = (p.x + nx * side) * cw, y = (p.y + ny * side) * ch;
    const rad = 0.9 + tdHash(i, 3, 2) * 1.2;
    g.fillStyle = tdHash(i, 5, 1) < 0.5 ? 'rgba(146, 104, 58, 0.55)' : 'rgba(255, 247, 220, 0.5)';
    g.beginPath();
    g.ellipse(x, y, rad * 1.3, rad, p.dir, 0, Math.PI * 2);
    g.fill();
  }

  // 가장자리 비네트
  const vg = g.createRadialGradient(width / 2, fieldH / 2, Math.min(width, fieldH) * 0.35, width / 2, fieldH / 2, fieldH * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(6, 30, 14, 0.38)');
  g.fillStyle = vg;
  g.fillRect(0, 0, width, fieldH);
}

function getTdBackground(width, height, cw, ch) {
  const key = `${width}x${height}`;
  if (tdBgCache.key !== key || !tdBgCache.canvas) {
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(width);
    cv.height = Math.ceil(height);
    paintTdBackground(cv.getContext('2d'), width, height, cw, ch);
    tdBgCache.key = key;
    tdBgCache.canvas = cv;
  }
  return tdBgCache.canvas;
}

export function renderTowerDefenseView(r, ctx, engine, width, height, cw, ch, toScreenX, toScreenY) {
  const td = engine.td;
  const t = engine.time;

  // 1) 잔디 · 길 (캐시)
  ctx.drawImage(getTdBackground(width, height, cw, ch), 0, 0);

  // 2) 진행 방향 화살표 (길 위를 흐르는 표시)
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 82, 40, 0.42)';
  ctx.lineWidth = Math.max(1.5, cw * 0.06);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const spacing = 1.25;
  for (let d = ((t * 0.9) % spacing) + 0.6; d < TD_PATH_LEN - 0.6; d += spacing) {
    const p = tdPathPoint(d);
    if (p.y < 0.4) continue;
    ctx.save();
    ctx.translate(p.x * cw, p.y * ch);
    ctx.rotate(p.dir);
    ctx.beginPath();
    ctx.moveTo(-cw * 0.08, -cw * 0.13);
    ctx.lineTo(cw * 0.06, 0);
    ctx.lineTo(-cw * 0.08, cw * 0.13);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // 3) 포털 (몬스터 입구)
  drawPortal(ctx, toScreenX(TD_PATH[0].x), toScreenY(0.45), cw, t);

  // 4) 기지 (성)
  drawCastle(ctx, engine, cw, ch, t);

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
    const skin = TD_TOWER_SKIN[type];
    const cx = (hc + 0.5) * cw, cy = (hr + 0.5) * ch;
    ctx.save();
    if (buildable || existing) {
      ctx.beginPath();
      ctx.arc(cx, cy, st.range * cw, 0, Math.PI * 2);
      const rg = ctx.createRadialGradient(cx, cy, st.range * cw * 0.2, cx, cy, st.range * cw);
      rg.addColorStop(0, 'rgba(255,255,255,0.02)');
      rg.addColorStop(1, `${skin.light}40`);
      ctx.fillStyle = rg;
      ctx.fill();
      ctx.strokeStyle = `${skin.light}cc`;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -t * 12;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const affordable = td.gold >= TD_TOWER_INFO[td.selectedType].cost;
    const col = !buildable && !existing ? '#f87171' : (existing ? '#f8fafc' : (affordable ? '#facc15' : '#fb923c'));
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    tdRoundRect(ctx, hc * cw + 1.5, hr * ch + 1.5, cw - 3, ch - 3, 6);
    ctx.stroke();
    ctx.fillStyle = `${col}22`;
    ctx.fill();
    if (buildable && !existing) {
      ctx.globalAlpha = 0.6;
      drawTowerAt(ctx, td.selectedType, 1, cx, cy, Math.min(cw, ch), -Math.PI / 2, t, 0);
      ctx.globalAlpha = 1;
      const run = engine.previewTowerMerge(hc, hr);
      if (run >= 3) drawTag(ctx, `합체! ×${run}`, cx, (hr - 0.3) * ch, cw * 0.32, '#facc15', '#422006');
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
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.45, 0);
      ctx.lineTo(-cw * 0.15, 0);
      ctx.stroke();
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.22, 0);
      ctx.lineTo(cw * 0.12, 0);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(cw * 0.22, 0);
      ctx.lineTo(cw * 0.08, -3);
      ctx.lineTo(cw * 0.08, 3);
      ctx.fill();
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-cw * 0.24, -2, cw * 0.07, 4);
    } else if (pr.kind === 'cannon') {
      const rad = cw * 0.15;
      ctx.shadowColor = '#fb923c';
      ctx.shadowBlur = 10;
      const g = ctx.createRadialGradient(sx - rad * 0.35, sy - rad * 0.35, 1, sx, sy, rad);
      g.addColorStop(0, '#94a3b8');
      g.addColorStop(1, '#0f172a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const rad = cw * 0.12;
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = 10;
      ctx.translate(sx, sy);
      ctx.rotate(t * 8);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(0, -rad * 1.3);
      ctx.lineTo(rad * 0.8, 0);
      ctx.lineTo(0, rad * 1.3);
      ctx.lineTo(-rad * 0.8, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }
  for (const a of td.arcs) r._drawLightning(ctx, toScreenX(a.x1), toScreenY(a.y1), toScreenX(a.x2), toScreenY(a.y2), a.color, a.alpha);

  // 9) 충격파 · 파티클
  drawFxForView(ctx, engine, 'td', cw, toScreenX, toScreenY);

  // 10) 상단 자원 표시 (골드 · 방어 게이지)
  drawTopHud(ctx, td, width, cw, ch, t);

  // 11) 하단 타워 팔레트
  drawPalette(ctx, engine, width, height, cw, ch, t);

  // 12) 메테오 섬광 · 위기 경고
  if (td.meteorFlash > 0) {
    ctx.fillStyle = `rgba(251, 146, 60, ${td.meteorFlash * 0.35})`;
    ctx.fillRect(0, 0, width, height);
  }
  if (engine.status === 'playing') {
    let msg = null, from = null, to = null;
    if (td.baseHp <= 6) { msg = `⚠ 기지 위기! HP ${td.baseHp}`; from = '#ef4444'; to = '#b91c1c'; }
    else if (td.gauge >= 85) { msg = `🛡 승리 임박! 방어 ${Math.floor(td.gauge)}%`; from = '#0ea5e9'; to = '#0369a1'; }
    if (msg) drawAlertBanner(ctx, msg, width / 2, height * 0.47, width * 0.7, from, to, t);
  }
}

// 위기/승리 임박 배너 (가운데 둥근 리본)
function drawAlertBanner(ctx, msg, cx, cy, w, from, to, t) {
  const pulse = 0.82 + 0.18 * Math.sin(t * 9);
  const h = 26;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  tdRoundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  g.addColorStop(0, from);
  g.addColorStop(1, to);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.stroke();
  tdText(ctx, msg, cx, cy + 0.5, 11.5, '#ffffff', 'center', 'rgba(0,0,0,0.25)');
  ctx.restore();
}

// 작은 말풍선형 태그
function drawTag(ctx, text, cx, cy, size, bg, fg) {
  ctx.save();
  ctx.font = `900 ${Math.round(size)}px system-ui, -apple-system, sans-serif`;
  const w = ctx.measureText(text).width + size * 1.1;
  const h = size * 1.55;
  tdRoundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.stroke();
  tdText(ctx, text, cx, cy + 0.5, size, fg, 'center', null);
  ctx.restore();
}

function drawPortal(ctx, px, py, cw, t) {
  const R = cw * 0.66;
  ctx.save();
  // 바깥 빛무리
  const glow = ctx.createRadialGradient(px, py, R * 0.4, px, py, R * 1.7);
  glow.addColorStop(0, 'rgba(192, 132, 252, 0.55)');
  glow.addColorStop(1, 'rgba(126, 34, 206, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(px, py, R * 1.7, 0, Math.PI * 2);
  ctx.fill();
  // 돌 고리
  ctx.beginPath();
  ctx.arc(px, py, R, 0, Math.PI * 2);
  ctx.fillStyle = '#475569';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(a) * R * 0.78, py + Math.sin(a) * R * 0.78);
    ctx.lineTo(px + Math.cos(a) * R, py + Math.sin(a) * R);
    ctx.stroke();
  }
  // 소용돌이
  const vg = ctx.createRadialGradient(px, py, 1, px, py, R * 0.78);
  vg.addColorStop(0, '#fdf4ff');
  vg.addColorStop(0.35, '#d946ef');
  vg.addColorStop(1, '#3b0764');
  ctx.beginPath();
  ctx.arc(px, py, R * 0.76, 0, Math.PI * 2);
  ctx.fillStyle = vg;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.lineWidth = 1.6;
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = `rgba(250, 232, 255, ${0.65 - k * 0.15})`;
    ctx.beginPath();
    const base = -t * 4 + (k * Math.PI * 2) / 3;
    for (let s = 0; s <= 16; s++) {
      const f = s / 16;
      const a = base + f * Math.PI * 1.6;
      const rad = R * 0.75 * (1 - f * 0.85);
      const x = px + Math.cos(a) * rad, y = py + Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

function drawCastle(ctx, engine, cw, ch, t) {
  const td = engine.td;
  const x = TD_BASE.c0 * cw + cw * 0.05;
  const w = (TD_BASE.c1 - TD_BASE.c0 + 1) * cw - cw * 0.1;
  const bottom = (TD_BASE.r1 + 1) * ch - ch * 0.08;
  const top = TD_BASE.r0 * ch + ch * 0.15;
  const h = bottom - top;
  const hit = Math.max(0, td.baseFlash || 0);
  const cxm = x + w / 2;
  ctx.save();

  // 그림자
  ctx.fillStyle = 'rgba(10, 30, 15, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cxm, bottom + 1, w * 0.55, ch * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  // 피격 시 성 전체가 붉게 물듭니다
  const k = Math.min(0.75, hit * 0.75);
  const tint = (hex) => tdMix(hex, '#ef4444', k);
  const stone = (x0, x1) => {
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, tint('#e2e8f0'));
    g.addColorStop(1, tint('#94a3b8'));
    return g;
  };

  // 가운데 성벽
  const wallX = x + w * 0.2, wallW = w * 0.6, wallTop = top + h * 0.38;
  ctx.fillStyle = stone(wallX, wallX + wallW);
  ctx.fillRect(wallX, wallTop, wallW, bottom - wallTop);
  for (let i = 0; i < 4; i++) {
    const bw = wallW / 7;
    ctx.fillRect(wallX + bw * (i * 2), wallTop - h * 0.1, bw, h * 0.1 + 1);
  }
  // 벽돌 줄눈
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
  ctx.lineWidth = 1;
  for (let yy = wallTop + h * 0.16; yy < bottom - 2; yy += h * 0.16) {
    ctx.beginPath();
    ctx.moveTo(wallX + 1, yy);
    ctx.lineTo(wallX + wallW - 1, yy);
    ctx.stroke();
  }

  // 양쪽 탑
  const towerW = w * 0.26;
  for (const tx of [x, x + w - towerW]) {
    const tTop = top + h * 0.22;
    ctx.fillStyle = stone(tx, tx + towerW);
    ctx.fillRect(tx, tTop, towerW, bottom - tTop);
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(tx + 0.5, tTop + 0.5, towerW - 1, bottom - tTop - 1);
    // 창문
    ctx.fillStyle = '#1e293b';
    tdRoundRect(ctx, tx + towerW * 0.38, tTop + h * 0.18, towerW * 0.24, h * 0.16, towerW * 0.12);
    ctx.fill();
    // 고깔 지붕
    ctx.beginPath();
    ctx.moveTo(tx - towerW * 0.14, tTop + 1);
    ctx.lineTo(tx + towerW / 2, top - h * 0.12);
    ctx.lineTo(tx + towerW * 1.14, tTop + 1);
    ctx.closePath();
    const rg = ctx.createLinearGradient(tx, 0, tx + towerW, 0);
    rg.addColorStop(0, tint('#4ade80'));
    rg.addColorStop(0.5, tint('#16a34a'));
    rg.addColorStop(1, tint('#14532d'));
    ctx.fillStyle = rg;
    ctx.fill();
    ctx.strokeStyle = '#14532d';
    ctx.stroke();
  }

  // 성문
  const gw = wallW * 0.42, gh = (bottom - wallTop) * 0.62;
  const gx = cxm - gw / 2, gy = bottom - gh;
  ctx.beginPath();
  ctx.moveTo(gx, bottom);
  ctx.lineTo(gx, gy + gw / 2);
  ctx.arc(cxm, gy + gw / 2, gw / 2, Math.PI, 0);
  ctx.lineTo(gx + gw, bottom);
  ctx.closePath();
  ctx.fillStyle = '#7c4a1e';
  ctx.fill();
  ctx.strokeStyle = '#3f2a14';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(63, 42, 20, 0.7)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(gx + (gw * i) / 3, gy + 3);
    ctx.lineTo(gx + (gw * i) / 3, bottom);
    ctx.stroke();
  }

  // 깃발
  const poleTop = wallTop - h * 0.55, poleX = cxm;
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(poleX, wallTop - h * 0.1);
  ctx.lineTo(poleX, poleTop);
  ctx.stroke();
  const fw = cw * 0.55, fh = ch * 0.3;
  ctx.beginPath();
  ctx.moveTo(poleX, poleTop);
  for (let s = 0; s <= 6; s++) {
    const f = s / 6;
    ctx.lineTo(poleX + fw * f, poleTop + Math.sin(t * 6 - f * 3) * 1.6 * f);
  }
  for (let s = 6; s >= 0; s--) {
    const f = s / 6;
    ctx.lineTo(poleX + fw * f, poleTop + fh * (1 - f * 0.2) + Math.sin(t * 6 - f * 3) * 1.6 * f);
  }
  ctx.closePath();
  ctx.fillStyle = '#facc15';
  ctx.fill();
  ctx.strokeStyle = '#a16207';
  ctx.lineWidth = 1;
  ctx.stroke();

  // HP 바 (하트 + 숫자)
  const pct = td.baseHp / td.baseMaxHp;
  const bw = w + cw * 0.3, bh = 11;
  const bx = cxm - bw / 2, by = top - h * 0.12 - bh - 6;
  tdRoundRect(ctx, bx, by, bw, bh, bh / 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.stroke();
  if (pct > 0) {
    tdRoundRect(ctx, bx + 2, by + 2, Math.max(bh - 4, (bw - 4) * pct), bh - 4, (bh - 4) / 2);
    const hg = ctx.createLinearGradient(0, by, 0, by + bh);
    if (td.baseHp <= 6) { hg.addColorStop(0, '#fca5a5'); hg.addColorStop(1, '#dc2626'); }
    else { hg.addColorStop(0, '#86efac'); hg.addColorStop(1, '#16a34a'); }
    ctx.fillStyle = hg;
    ctx.fill();
  }
  tdText(ctx, `❤ ${td.baseHp}`, cxm, by + bh / 2 + 0.5, 8.5, '#ffffff', 'center', 'rgba(0,0,0,0.6)');
  ctx.restore();
}

// 타워 한 채 그리기 (전장 · 미리보기 · 팔레트 공용)
function drawTowerAt(ctx, type, lv, cx, cy, s, aim, t, flash) {
  const skin = TD_TOWER_SKIN[type];
  const R = s * 0.4;
  ctx.save();

  // 그림자
  ctx.fillStyle = 'rgba(10, 30, 15, 0.32)';
  ctx.beginPath();
  ctx.ellipse(cx + s * 0.03, cy + R * 0.82, R * 0.95, R * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lv.4 오라
  if (lv >= TD_MAX_LEVEL) {
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.lineDashOffset = -t * 10;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (flash > 0) {
    ctx.shadowColor = '#facc15';
    ctx.shadowBlur = 14 * Math.min(1, flash);
  }
  // 돌 받침
  const sg = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
  sg.addColorStop(0, '#f1f5f9');
  sg.addColorStop(1, '#64748b');
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = lv >= 2 ? Math.max(1.6, s * 0.075) : 1;
  ctx.strokeStyle = TD_LEVEL_RIM[lv - 1] || TD_LEVEL_RIM[0];
  ctx.stroke();
  if (lv < 2) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.7)';
    ctx.stroke();
  }

  // 색 원판
  const ig = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R * 0.74);
  ig.addColorStop(0, skin.light);
  ig.addColorStop(0.6, skin.main);
  ig.addColorStop(1, skin.dark);
  ctx.beginPath();
  ctx.arc(cx, cy, R * 0.74, 0, Math.PI * 2);
  ctx.fillStyle = ig;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.4)';
  ctx.stroke();

  // 포탑
  ctx.translate(cx, cy);
  if (type === 'archer') {
    ctx.rotate(aim);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = Math.max(1.6, s * 0.075);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-s * 0.02, 0, s * 0.21, -1.15, 1.15);
    ctx.stroke();
    const ex = -s * 0.02 + Math.cos(1.15) * s * 0.21, ey = Math.sin(1.15) * s * 0.21;
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(ex, -ey);
    ctx.lineTo(-s * 0.08, 0);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, 0);
    ctx.lineTo(s * 0.26, 0);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.22, -s * 0.06);
    ctx.lineTo(s * 0.22, s * 0.06);
    ctx.fill();
  } else if (type === 'cannon') {
    ctx.rotate(aim);
    ctx.fillStyle = '#1f2937';
    tdRoundRect(ctx, 0, -s * 0.085, s * 0.36, s * 0.17, s * 0.04);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(s * 0.04, -s * 0.07, s * 0.28, s * 0.04);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(s * 0.31, -s * 0.105, s * 0.07, s * 0.21);
    const bg = ctx.createRadialGradient(-s * 0.05, -s * 0.05, 1, 0, 0, s * 0.17);
    bg.addColorStop(0, '#64748b');
    bg.addColorStop(1, '#111827');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'frost') {
    ctx.rotate(t * 0.8);
    const cr = s * 0.2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * cr, y = Math.sin(a) * cr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = '#f0f9ff';
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = Math.max(1, s * 0.045);
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.moveTo(Math.cos(a) * cr * 0.85, Math.sin(a) * cr * 0.85);
      ctx.lineTo(-Math.cos(a) * cr * 0.85, -Math.sin(a) * cr * 0.85);
    }
    ctx.stroke();
  } else if (type === 'tesla') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    ctx.strokeStyle = '#4c1d95';
    ctx.lineWidth = Math.max(1, s * 0.045);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, s * (0.12 + i * 0.045), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.shadowColor = '#c4b5fd';
    ctx.shadowBlur = 6 + pulse * 8;
    const og = ctx.createRadialGradient(-s * 0.03, -s * 0.03, 0.5, 0, 0, s * 0.13);
    og.addColorStop(0, '#ffffff');
    og.addColorStop(0.5, '#ddd6fe');
    og.addColorStop(1, '#7c3aed');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f5f3ff';
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * s * 0.25, Math.sin(a) * s * 0.25, s * 0.025 + pulse * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 레벨 별 배지
  if (lv >= 1) drawStarBadge(ctx, cx, cy + R * 0.98, lv, s);
}

function drawStarBadge(ctx, cx, cy, lv, s) {
  const sr = s * 0.075;
  const gap = sr * 2.2;
  const w = gap * lv + sr * 1.2;
  const h = sr * 2.6;
  ctx.save();
  tdRoundRect(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fill();
  const col = lv >= TD_MAX_LEVEL ? '#f472b6' : '#facc15';
  ctx.fillStyle = col;
  for (let i = 0; i < lv; i++) {
    const sx = cx - (gap * (lv - 1)) / 2 + i * gap;
    tdStarPath(ctx, sx, cy + 0.2, sr * 1.05, sr * 0.45);
    ctx.fill();
  }
  ctx.restore();
}

function drawTower(r, ctx, tw, c, rr, cw, ch, t) {
  drawTowerAt(ctx, tw.type, tw.lv, (c + 0.5) * cw, (rr + 0.5) * ch, Math.min(cw, ch), tw.aim ?? -Math.PI / 2, t, tw.flash || 0);
}

function drawMonster(r, ctx, m, cw, ch, t, rush) {
  const sx = m.x * cw;
  const groundY = m.y * ch;
  const sy = groundY + Math.sin(m.bob) * 1.5;
  const rad = cw * (0.27 + 0.05 * (m.lv - 1));
  ctx.save();
  // 그림자
  ctx.fillStyle = 'rgba(40, 25, 10, 0.3)';
  ctx.beginPath();
  ctx.ellipse(sx, groundY + rad * 0.85, rad * 0.8, rad * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
  if (rush) {
    ctx.shadowColor = '#f472b6';
    ctx.shadowBlur = 10;
  }
  if (m.shield > 0) {
    ctx.beginPath();
    ctx.arc(sx, sy, rad * 1.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  r._drawAnipangAnimalFace(ctx, sx, sy, rad, m.animal, t + m.id);
  ctx.shadowBlur = 0;
  if (m.slowTimer > 0 && !TD_MONSTER_INFO[m.animal].slowImmune) {
    ctx.beginPath();
    ctx.arc(sx, sy, rad * 1.05, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(147, 197, 253, 0.38)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (m.hitFlash > 0) {
    ctx.beginPath();
    ctx.arc(sx, sy, rad, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${m.hitFlash * 0.45})`;
    ctx.fill();
  }
  // HP 바
  const pct = m.hp / m.maxHp;
  const bw = rad * 2, bx = sx - rad, by = sy - rad - 7;
  tdRoundRect(ctx, bx - 1, by - 1, bw + 2, 6, 3);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fill();
  if (pct > 0) {
    tdRoundRect(ctx, bx, by, Math.max(4, bw * Math.min(1, pct)), 4, 2);
    ctx.fillStyle = pct > 0.5 ? '#4ade80' : (pct > 0.25 ? '#facc15' : '#f87171');
    ctx.fill();
  }
  if (m.lv > 1) {
    const lx = sx + rad * 0.85, ly = sy + rad * 0.7, lr = cw * 0.15;
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fillStyle = '#7f1d1d';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#fde68a';
    ctx.stroke();
    tdText(ctx, `${m.lv}`, lx, ly + 0.5, lr * 1.35, '#fde68a', 'center', null);
  }
  ctx.restore();
}

function drawTopHud(ctx, td, width, cw, ch, t) {
  const y = ch * 0.14, h = ch * 0.72;
  const fs = Math.max(10, cw * 0.38);
  ctx.save();
  const chip = (x, w) => {
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    tdRoundRect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.stroke();
  };
  // 방어 게이지 칩
  const dw = cw * 3.1, dx = width - dw - cw * 0.15;
  chip(dx, dw);
  const sc = dx + h * 0.55;
  tdShieldPath(ctx, sc, y + h / 2, h * 0.32);
  ctx.fillStyle = '#38bdf8';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#e0f2fe';
  ctx.stroke();
  const barX = sc + h * 0.5, barW = dw - (barX - dx) - cw * 1.2;
  const g = Math.max(0, Math.min(100, td.gauge));
  tdBar(ctx, barX, y + h / 2 - 3, barW, 6, g / 100, g >= 85 ? '#f97316' : '#38bdf8', 'rgba(255,255,255,0.12)');
  tdText(ctx, `${Math.floor(g)}%`, dx + dw - h * 0.38, y + h / 2 + 0.5, fs * 0.9, '#bae6fd', 'right', null);
  // 골드 칩
  const gw = cw * 2.25, gx = dx - gw - cw * 0.15;
  chip(gx, gw);
  tdCoin(ctx, gx + h * 0.52, y + h / 2, h * 0.3);
  tdText(ctx, `${Math.floor(td.gold)}`, gx + gw - h * 0.4, y + h / 2 + 0.5, fs, '#fde68a', 'right', null);
  ctx.restore();
}

function drawPalette(ctx, engine, width, height, cw, ch, t) {
  const td = engine.td;
  const top = TD_FIELD_ROWS * ch;
  const y = TD_PALETTE_Y * ch;
  const h = TD_PALETTE_H * ch;
  const bh = h * 0.92;
  ctx.save();
  // 패널
  const sh = ctx.createLinearGradient(0, top - 10, 0, top);
  sh.addColorStop(0, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = sh;
  ctx.fillRect(0, top - 10, width, 10);
  const pg = ctx.createLinearGradient(0, top, 0, height);
  pg.addColorStop(0, '#1e293b');
  pg.addColorStop(1, '#0b1220');
  ctx.fillStyle = pg;
  ctx.fillRect(0, top, width, height - top);
  ctx.fillStyle = 'rgba(134, 239, 172, 0.45)';
  ctx.fillRect(0, top, width, 1.5);

  TD_TOWER_TYPES.forEach((type, i) => {
    const info = TD_TOWER_INFO[type];
    const skin = TD_TOWER_SKIN[type];
    const bx = (0.15 + i * 2.0) * cw;
    const bw = 1.9 * cw;
    const sel = td.selectedType === type;
    const ok = td.gold >= info.cost;
    ctx.save();
    if (sel) {
      ctx.shadowColor = 'rgba(250, 204, 21, 0.55)';
      ctx.shadowBlur = 10;
    }
    tdRoundRect(ctx, bx, y, bw, bh, 9);
    const cg = ctx.createLinearGradient(0, y, 0, y + bh);
    if (sel) { cg.addColorStop(0, '#3b3413'); cg.addColorStop(1, '#1c1a0b'); }
    else { cg.addColorStop(0, '#273449'); cg.addColorStop(1, '#151d2c'); }
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = sel ? 2.2 : 1;
    ctx.strokeStyle = sel ? '#facc15' : 'rgba(148, 163, 184, 0.28)';
    ctx.stroke();
    // 상단 색 띠
    ctx.save();
    tdRoundRect(ctx, bx, y, bw, bh, 9);
    ctx.clip();
    ctx.fillStyle = skin.main;
    ctx.fillRect(bx, y, bw, 3);
    ctx.restore();

    ctx.globalAlpha = ok ? 1 : 0.42;
    drawTowerAt(ctx, type, 1, bx + bw / 2, y + bh * 0.34, cw * 0.98, -Math.PI / 2, t, 0);
    ctx.globalAlpha = ok ? 1 : 0.6;
    tdText(ctx, info.name, bx + bw / 2, y + bh * 0.67, Math.max(9, cw * 0.31), '#f1f5f9', 'center', null);
    ctx.globalAlpha = 1;
    // 가격
    const cy = y + bh * 0.86;
    ctx.font = `900 ${Math.round(Math.max(9, cw * 0.3))}px system-ui, -apple-system, sans-serif`;
    const tw = ctx.measureText(`${info.cost}`).width;
    const pw = tw + cw * 0.55;
    tdRoundRect(ctx, bx + bw / 2 - pw / 2, cy - 6.5, pw, 13, 6.5);
    ctx.fillStyle = ok ? 'rgba(250, 204, 21, 0.14)' : 'rgba(248, 113, 113, 0.16)';
    ctx.fill();
    tdCoin(ctx, bx + bw / 2 - pw / 2 + 6.5, cy, 4);
    tdText(ctx, `${info.cost}`, bx + bw / 2 + pw / 2 - 4, cy + 0.5, Math.max(9, cw * 0.3), ok ? '#fde68a' : '#fca5a5', 'right', null);
    // 단축키
    tdRoundRect(ctx, bx + 3, y + 5, 12, 12, 4);
    ctx.fillStyle = sel ? '#facc15' : 'rgba(0, 0, 0, 0.45)';
    ctx.fill();
    tdText(ctx, `${i + 1}`, bx + 9, y + 11.5, 8.5, sel ? '#422006' : '#cbd5e1', 'center', null);
    ctx.restore();
  });

  // 메테오 버튼: 원형 충전 링
  const mx = 8.15 * cw, mw = width - mx - cw * 0.12;
  const ready = td.meteor >= 100;
  const pct = Math.max(0, Math.min(1, td.meteor / 100));
  const pulse = 0.5 + 0.5 * Math.sin(t * 8);
  ctx.save();
  if (ready) {
    ctx.shadowColor = `rgba(251, 146, 60, ${0.5 + 0.4 * pulse})`;
    ctx.shadowBlur = 12;
  }
  tdRoundRect(ctx, mx, y, mw, bh, 9);
  const mg = ctx.createLinearGradient(0, y, 0, y + bh);
  if (ready) { mg.addColorStop(0, '#fb923c'); mg.addColorStop(1, '#dc2626'); }
  else { mg.addColorStop(0, '#2a2233'); mg.addColorStop(1, '#17121d'); }
  ctx.fillStyle = mg;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = ready ? 2 : 1;
  ctx.strokeStyle = ready ? '#fde68a' : 'rgba(251, 146, 60, 0.4)';
  ctx.stroke();
  const rcx = mx + mw / 2, rcy = y + bh * 0.4, rr = Math.min(mw * 0.36, bh * 0.27);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(rcx, rcy, rr, 0, Math.PI * 2);
  ctx.strokeStyle = ready ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.1)';
  ctx.stroke();
  if (pct > 0) {
    ctx.beginPath();
    ctx.arc(rcx, rcy, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pct);
    ctx.strokeStyle = ready ? '#fef9c3' : '#fb923c';
    ctx.stroke();
  }
  ctx.font = `${Math.round(rr * 1.05)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = ready ? 1 : 0.55 + 0.45 * pct;
  ctx.fillText('☄️', rcx, rcy + 1);
  ctx.globalAlpha = 1;
  tdText(ctx, ready ? 'GO!' : `${Math.floor(td.meteor)}%`, rcx, y + bh * 0.84, Math.max(9, cw * 0.32), ready ? '#ffffff' : '#fdba74', 'center', ready ? 'rgba(124, 45, 18, 0.6)' : null);
  ctx.restore();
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
