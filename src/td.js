// 애니팡 vs 타워디펜스 대결 엔진
// - 애니팡 진영: 동물 3매치 → 해당 동물의 "소환 건물" 생성 → 건물이 주기적으로 몬스터를 보내 타워디펜스 기지를 공격
// - 타워디펜스 진영: 시간 · 몬스터 처치로 골드를 모아 타워 건설 → 몬스터 처치로 방어 게이지 충전
// - 공통: 같은 종류·같은 레벨 건물(타워) 3개 이상을 가로/세로 일렬로 놓으면 +1 레벨 건물 하나로 합체
// 승리 조건:
// - 애니팡: 타워디펜스 기지 HP를 0으로 만들기
// - 타워디펜스: 방어 게이지(시간 + 처치)를 100%까지 채우기

import { COLS, ANIPANG_ANIMALS, GameEngine } from './engine.js';

// ==================== 공통 레벨 · 합체 규칙 ====================
export const TD_MAX_LEVEL = 4;
// 레벨별 위력 배율 (몬스터 체력 · 타워 공격력 공용). 3개 합체 시 총 위력이 약간 늘어나도록 설계
export const TD_LEVEL_POWER = [1, 2.6, 6.4, 15];

// grid[r][c]에서 (r, c)를 지나는 가로/세로 연속 run(같은 종류·같은 레벨, 3개 이상)을 모두 찾습니다.
export function findMergeRun(grid, r, c, sameFn) {
  const origin = grid[r]?.[c];
  if (!origin || origin.lv >= TD_MAX_LEVEL) return [];
  const rows = grid.length;
  const cols = grid[0].length;
  const cells = new Map();
  const scan = (dr, dc) => {
    const line = [[r, c]];
    for (const sign of [-1, 1]) {
      let nr = r + dr * sign, nc = c + dc * sign;
      while (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] && sameFn(origin, grid[nr][nc])) {
        line.push([nr, nc]);
        nr += dr * sign;
        nc += dc * sign;
      }
    }
    if (line.length >= 3) for (const [lr, lc] of line) cells.set(`${lr},${lc}`, [lr, lc]);
  };
  scan(0, 1);
  scan(1, 0);
  return [...cells.values()];
}

// ==================== 타워디펜스 전장 ====================
export const TD_FIELD_ROWS = 19;      // 0..18행: 전장 (19행 아래는 타워 선택 팔레트)
export const TD_PALETTE_Y = 19.15;    // 팔레트 상단 y
export const TD_PALETTE_H = 2.7;

// 몬스터 이동 경로 (셀 중심 좌표). 상단 포털 → 지그재그 → 좌하단 기지
export const TD_PATH = [
  { x: 1.5, y: -0.8 },
  { x: 1.5, y: 2.5 },
  { x: 8.5, y: 2.5 },
  { x: 8.5, y: 6.5 },
  { x: 1.5, y: 6.5 },
  { x: 1.5, y: 10.5 },
  { x: 8.5, y: 10.5 },
  { x: 8.5, y: 14.5 },
  { x: 4.5, y: 14.5 },
  { x: 4.5, y: 17.4 },
];
export const TD_BASE = { x: 4.5, y: 17.6, c0: 3, c1: 5, r0: 17, r1: 18 };

const TD_SEG_LENS = [];
let tdPathLen = 0;
for (let i = 1; i < TD_PATH.length; i++) {
  const len = Math.hypot(TD_PATH[i].x - TD_PATH[i - 1].x, TD_PATH[i].y - TD_PATH[i - 1].y);
  TD_SEG_LENS.push(len);
  tdPathLen += len;
}
export const TD_PATH_LEN = tdPathLen;

export function tdPathPoint(dist) {
  let d = Math.max(0, dist);
  for (let i = 0; i < TD_SEG_LENS.length; i++) {
    if (d <= TD_SEG_LENS[i] || i === TD_SEG_LENS.length - 1) {
      const t = Math.min(1, d / TD_SEG_LENS[i]);
      const a = TD_PATH[i], b = TD_PATH[i + 1];
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dir: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    d -= TD_SEG_LENS[i];
  }
  const last = TD_PATH[TD_PATH.length - 1];
  return { x: last.x, y: last.y, dir: Math.PI / 2 };
}

// 경로 · 기지가 지나는 셀은 건설 불가
const tdBlocked = new Set();
for (let i = 1; i < TD_PATH.length; i++) {
  const a = TD_PATH[i - 1], b = TD_PATH[i];
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 4);
  for (let s = 0; s <= steps; s++) {
    const x = a.x + ((b.x - a.x) * s) / steps;
    const y = a.y + ((b.y - a.y) * s) / steps;
    const r = Math.floor(y), c = Math.floor(x);
    if (r >= 0) tdBlocked.add(`${r},${c}`);
  }
}
for (let r = TD_BASE.r0; r <= TD_BASE.r1; r++) {
  for (let c = TD_BASE.c0; c <= TD_BASE.c1; c++) tdBlocked.add(`${r},${c}`);
}
export function isTdBuildable(c, r) {
  return r >= 0 && r < TD_FIELD_ROWS && c >= 0 && c < COLS && !tdBlocked.has(`${r},${c}`);
}
export function isTdPathCell(c, r) {
  return tdBlocked.has(`${r},${c}`);
}

// 경로 위 샘플 점 (봇의 사거리 커버리지 계산용)
const TD_PATH_SAMPLES = [];
for (let d = 0; d < TD_PATH_LEN; d += 0.5) TD_PATH_SAMPLES.push(tdPathPoint(d));

export const TD_TOWER_TYPES = ['archer', 'cannon', 'frost', 'tesla'];
export const TD_TOWER_INFO = {
  archer: { name: '궁수탑', icon: '🏹', color: '#22c55e', cost: 25, range: 2.6, dmg: 2.0, cd: 0.55, speed: 13, desc: '빠른 단일 공격' },
  cannon: { name: '대포탑', icon: '💣', color: '#f97316', cost: 40, range: 2.3, dmg: 3.2, cd: 1.35, speed: 8, splash: 1.0, desc: '범위 폭발' },
  frost: { name: '얼음탑', icon: '❄️', color: '#38bdf8', cost: 35, range: 2.3, dmg: 1.0, cd: 0.9, speed: 10, slow: 0.5, slowDur: 1.6, desc: '이동 둔화' },
  tesla: { name: '번개탑', icon: '⚡', color: '#a78bfa', cost: 55, range: 2.5, dmg: 2.3, cd: 1.15, chain: 3, desc: '연쇄 번개' },
};

export function tdTowerStats(type, lv) {
  const info = TD_TOWER_INFO[type];
  const p = TD_LEVEL_POWER[lv - 1];
  return {
    range: info.range + 0.32 * (lv - 1),
    dmg: info.dmg * p,
    cd: info.cd * Math.pow(0.9, lv - 1),
    speed: info.speed,
    splash: info.splash ? info.splash + 0.15 * (lv - 1) : 0,
    slow: info.slow ? Math.max(0.25, info.slow - 0.07 * (lv - 1)) : 0,
    slowDur: info.slowDur ? info.slowDur + 0.3 * (lv - 1) : 0,
    chain: info.chain ? info.chain + (lv - 1) : 0,
  };
}

// 애니팡 동물 인덱스(ANIPANG_ANIMALS 순서)별 몬스터
export const TD_MONSTER_INFO = [
  { name: '토끼 러너', short: '빠름', hp: 5, speed: 2.5, dmg: 1, bounty: 4, interval: 8.0, count: 1 },
  { name: '병아리 떼', short: '2마리씩', hp: 3, speed: 2.1, dmg: 1, bounty: 3, interval: 10.0, count: 2 },
  { name: '곰돌이 탱커', short: '고체력', hp: 16, speed: 1.2, dmg: 2, bounty: 9, interval: 14.0, count: 1 },
  { name: '개구리 점퍼', short: '둔화 면역', hp: 7, speed: 1.9, dmg: 1, bounty: 5, interval: 10.0, count: 1, slowImmune: true },
  { name: '고양이 닌자', short: '25% 회피', hp: 7, speed: 2.0, dmg: 1, bounty: 5, interval: 9.0, count: 1, evade: 0.25 },
];

// 애니팡 소환 건물 슬롯 (5열 × 3행)
export const SUMMON_COLS = 5;
export const SUMMON_ROWS = 3;
export const SUMMON_GRID = { x: 0.25, y: 4.35, w: 9.5, h: 9.6 };

export const TD_RULES = {
  baseHp: 25,
  startGold: 100,
  goldPerSec: 3.0,
  gaugePerSec: 0.22,
  gaugePerKill: 0.38,    // × 몬스터 레벨
  meteorPerSec: 0.55,
  meteorPerKill: 3.0,    // × 몬스터 레벨
  meteorDmg: 9,
  maxMonsters: 70,
  feverScale: 0.35,
  rowUnlockSec: 40,      // 소환 슬롯 2·3번째 줄이 열리는 간격(초)
  rushMax: 8,            // 피버 러시 1회 최대 출격 건물 수      // 매치로 얻는 애니팡 피버 배율
  leakFever: 3,          // 몬스터 돌파 시 애니팡 피버 (× 레벨)
  overflowFever: 3,      // 슬롯이 가득 차고 같은 동물 건물도 없을 때 얻는 피버
  chargePerLevel: 3,     // 슬롯이 가득 찼을 때 쌓는 강화 포인트 기준치 (Lv1→2: 3, Lv2→3: 6, Lv3→4: 12)
};

const sameTower = (a, b) => a.type === b.type && a.lv === b.lv;
const sameBuilding = (a, b) => a.animal === b.animal && a.lv === b.lv;

export class TowerDefenseEngine extends GameEngine {
  get builderSide() { return 'towerdefense'; }
  get attackerSide() { return 'anipang'; }

  _getStartBanner() {
    return '⚔ 전투 개시! 애니팡 기지 함락 vs 타워디펜스 방어 100%';
  }

  _getAnipangFeverScale() {
    return TD_RULES.feverScale;
  }

  reset() {
    super.reset();
    // 이 모드에는 Complete 벽돌 전선이 없습니다
    this.pitGrid = this.pitGrid.map((row) => row.map(() => null));

    this.summonGrid = Array.from({ length: SUMMON_ROWS }, () => Array(SUMMON_COLS).fill(null));
    this.summonSelected = null; // { r, c }
    this.buildingsMade = 0;
    this.buildingMerges = 0;
    this.monstersSpawned = 0;
    this.feverRush = 0;

    this.td = {
      gold: TD_RULES.startGold,
      baseHp: TD_RULES.baseHp,
      baseMaxHp: TD_RULES.baseHp,
      gauge: 0,
      meteor: 0,
      towers: Array.from({ length: TD_FIELD_ROWS }, () => Array(COLS).fill(null)),
      monsters: [],
      projectiles: [],
      arcs: [],
      selectedType: 'archer',
      cursor: { r: 9, c: 4 },
      hover: null,
      kills: 0,
      leaks: 0,
      towersBuilt: 0,
      towerMerges: 0,
      meteorsUsed: 0,
      baseFlash: 0,
      meteorFlash: 0,
      monsterSeq: 1,
      dmgScale: 1.0, // 봇 난이도 보정 (사람이 조작하면 1.0)
    };
  }

  // getCompleteStats()는 공용 HUD에서 호출되므로 벽돌 대신 몬스터 수를 돌려줍니다
  getCompleteStats() {
    return { count: this.td ? this.td.monsters.length : 0, totalHp: 0, height: 0, maxRow: -1 };
  }

  // 시간이 지나면 소환 슬롯이 한 줄씩 열립니다 (0초: 1줄, 40초: 2줄, 80초: 3줄)
  getUnlockedSummonRows() {
    return Math.min(SUMMON_ROWS, 1 + Math.floor(this.time / TD_RULES.rowUnlockSec));
  }

  countBuildings() {
    let n = 0;
    for (const row of this.summonGrid) for (const b of row) if (b) n++;
    return n;
  }

  // ==================== 애니팡 → 소환 건물 ====================
  _emitAnipangAttack(clearedList, baseStars, comboBonus = 0, isSpecialBurst = false) {
    const counts = new Array(ANIPANG_ANIMALS.length).fill(0);
    for (const item of clearedList) counts[item.tile.animal % ANIPANG_ANIMALS.length]++;
    let animal = 0;
    for (let a = 1; a < counts.length; a++) if (counts[a] > counts[animal]) animal = a;
    const n = clearedList.length;
    let lv = n >= 9 ? 3 : (n >= 5 ? 2 : 1);
    if (isSpecialBurst && lv < 2) lv = 2;
    if (comboBonus >= 3 && lv < TD_MAX_LEVEL) lv++;
    const placed = this._placeBuilding(animal, lv);
    const info = TD_MONSTER_INFO[animal];
    return placed
      ? `${ANIPANG_ANIMALS[animal].icon} Lv.${placed.lv} 소환 건물`
      : `${ANIPANG_ANIMALS[animal].icon} 슬롯 가득 · 건물 강화`;
  }

  // 같은 동물·같은 레벨 건물과 일렬이 되는 빈 칸을 우선으로 골라 배치합니다. 슬롯이 꽉 차면 즉시 몬스터를 출격시킵니다.
  _placeBuilding(animal, lv) {
    let best = null, bestScore = -Infinity;
    const openRows = this.getUnlockedSummonRows();
    for (let r = 0; r < openRows; r++) {
      for (let c = 0; c < SUMMON_COLS; c++) {
        if (this.summonGrid[r][c]) continue;
        this.summonGrid[r][c] = { animal, lv };
        const run = findMergeRun(this.summonGrid, r, c, sameBuilding);
        this.summonGrid[r][c] = null;
        let score = run.length >= 3 ? 100 + run.length : 0;
        for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const nb = this.summonGrid[r + dr]?.[c + dc];
          if (nb && sameBuilding(nb, { animal, lv })) score += 6;
        }
        score -= r * 0.3 + c * 0.05;
        if (score > bestScore) { bestScore = score; best = { r, c }; }
      }
    }
    if (!best) return this._chargeExistingBuilding(animal, lv);
    const info = TD_MONSTER_INFO[animal];
    this.summonGrid[best.r][best.c] = {
      animal,
      lv,
      timer: 0.6 + Math.random() * 0.6,
      interval: info.interval * Math.pow(0.88, lv - 1),
      flash: 1.0,
      seed: Math.random(),
    };
    this.buildingsMade++;
    const pos = this.summonSlotCenter(best.r, best.c);
    this._spawnParticles(pos.x, pos.y, ANIPANG_ANIMALS[animal].color, 8, 'pit');
    this.onEvent({ type: 'building_build' });
    this._resolveBuildingMerges(best.r, best.c);
    return this.summonGrid[best.r][best.c] || { lv };
  }

  // 슬롯이 가득 차면 같은 동물 건물(가장 낮은 레벨)에 강화 포인트를 쌓습니다. 포인트가 차면 Lv+1
  _chargeExistingBuilding(animal, lv) {
    let target = null, tr = -1, tc = -1;
    for (let r = 0; r < SUMMON_ROWS; r++) {
      for (let c = 0; c < SUMMON_COLS; c++) {
        const b = this.summonGrid[r][c];
        if (!b || b.animal !== animal || b.lv >= TD_MAX_LEVEL) continue;
        if (!target || b.lv < target.lv) { target = b; tr = r; tc = c; }
      }
    }
    if (!target) {
      this.anipangFever = Math.min(100, this.anipangFever + TD_RULES.overflowFever);
      this._spawnPopup(COLS / 2, 8.5, '슬롯 가득! 건물을 합체해 자리를 만드세요', '#f472b6', 'pit', 0.88);
      return null;
    }
    target.charge = (target.charge || 0) + lv;
    const pos = this.summonSlotCenter(tr, tc);
    target.flash = 0.8;
    const need = this.getBuildingChargeNeed(target);
    if (target.charge >= need) {
      target.charge = 0;
      target.lv++;
      target.interval = TD_MONSTER_INFO[animal].interval * Math.pow(0.88, target.lv - 1);
      this.buildingMerges++;
      this.shockwaves.push({ x: pos.x, y: pos.y, r: 0.3, maxR: 2.6, alpha: 1, color: '#facc15', view: 'pit' });
      this._spawnPopup(pos.x, pos.y - 1.0, `⬆ 강화 완료! Lv.${target.lv}`, '#facc15', 'pit', 1.05);
      this.onEvent({ type: 'building_merge', lv: target.lv });
      this._resolveBuildingMerges(tr, tc);
    } else {
      this._spawnPopup(pos.x, pos.y - 1.0, `강화 ${target.charge}/${need}`, '#f9a8d4', 'pit', 0.8);
    }
    return target;
  }

  getBuildingChargeNeed(b) {
    return TD_RULES.chargePerLevel * Math.pow(2, b.lv - 1);
  }

  _resolveBuildingMerges(r, c) {
    for (let guard = 0; guard < TD_MAX_LEVEL; guard++) {
      const run = findMergeRun(this.summonGrid, r, c, sameBuilding);
      if (run.length < 3) return;
      const origin = this.summonGrid[r][c];
      for (const [mr, mc] of run) {
        const p = this.summonSlotCenter(mr, mc);
        this._spawnParticles(p.x, p.y, '#facc15', 6, 'pit');
        this.summonGrid[mr][mc] = null;
      }
      const lv = Math.min(TD_MAX_LEVEL, origin.lv + 1);
      const info = TD_MONSTER_INFO[origin.animal];
      this.summonGrid[r][c] = {
        animal: origin.animal,
        lv,
        timer: 0.4,
        interval: info.interval * Math.pow(0.88, lv - 1),
        flash: 1.2,
        seed: Math.random(),
      };
      this.buildingMerges++;
      const pos = this.summonSlotCenter(r, c);
      this.shockwaves.push({ x: pos.x, y: pos.y, r: 0.3, maxR: 3.2, alpha: 1, color: '#facc15', view: 'pit' });
      this._spawnPopup(pos.x, pos.y - 1.0, `✨ ${run.length}개 합체! Lv.${lv}`, '#facc15', 'pit', 1.12);
      this._pushFeed(`🐾 애니팡 ${ANIPANG_ANIMALS[origin.animal].icon} 소환 건물 합체 → Lv.${lv}`, '#f472b6');
      this.onEvent({ type: 'building_merge', lv });
    }
  }

  summonSlotCenter(r, c) {
    const sw = SUMMON_GRID.w / SUMMON_COLS;
    const sh = SUMMON_GRID.h / SUMMON_ROWS;
    return { x: SUMMON_GRID.x + (c + 0.5) * sw, y: SUMMON_GRID.y + (r + 0.5) * sh };
  }

  boardToSummonSlot(bx, by) {
    const { x, y, w, h } = SUMMON_GRID;
    if (bx < x || bx >= x + w || by < y || by >= y + h) return null;
    return {
      r: Math.min(SUMMON_ROWS - 1, Math.floor(((by - y) / h) * SUMMON_ROWS)),
      c: Math.min(SUMMON_COLS - 1, Math.floor(((bx - x) / w) * SUMMON_COLS)),
    };
  }

  // 소환 건물 직접 옮기기: 하나를 고른 뒤 다른 칸을 누르면 자리를 바꿉니다 (합체 유도용)
  clickSummonSlot(r, c) {
    if (this.status !== 'playing') return false;
    if (r < 0 || r >= this.getUnlockedSummonRows() || c < 0 || c >= SUMMON_COLS) return false;
    const sel = this.summonSelected;
    if (!sel) {
      if (!this.summonGrid[r][c]) return false;
      this.summonSelected = { r, c };
      this.onEvent({ type: 'anipang_select' });
      return true;
    }
    this.summonSelected = null;
    if (sel.r === r && sel.c === c) return false;
    const a = this.summonGrid[sel.r][sel.c];
    this.summonGrid[sel.r][sel.c] = this.summonGrid[r][c];
    this.summonGrid[r][c] = a;
    this.onEvent({ type: 'building_move' });
    if (this.summonGrid[r][c]) this._resolveBuildingMerges(r, c);
    if (this.summonGrid[sel.r][sel.c]) this._resolveBuildingMerges(sel.r, sel.c);
    return true;
  }

  triggerAnipangFever() {
    if (this.status !== 'playing') return false;
    if (this.anipangFever < 100) return false;
    this.anipangFever = 0;
    this.anipangFeversUsed++;
    this.anipangFlash = 1.0;
    this.shakePit = 0.6;
    for (const row of this.anipangGrid) for (const t of row) if (t && t.frozen > 0) t.frozen = 0;

    // 피버 러시: 레벨 높은 소환 건물부터 최대 8곳이 즉시 출격 + 필드 몬스터 6초간 가속·보호막
    const buildings = [];
    for (const row of this.summonGrid) for (const b of row) if (b) buildings.push(b);
    buildings.sort((a, b) => b.lv - a.lv);
    let spawned = 0;
    for (const b of buildings.slice(0, TD_RULES.rushMax)) {
      this._spawnMonster(b.animal, b.lv, spawned * 0.15);
      b.timer = b.interval;
      b.flash = 1.0;
      spawned++;
    }
    if (spawned === 0) {
      for (let i = 0; i < 4; i++) this._spawnMonster(Math.floor(Math.random() * ANIPANG_ANIMALS.length), 1, i * 0.25);
      spawned = 4;
    }
    this.feverRush = 6.0;
    for (const m of this.td.monsters) m.shield = Math.max(m.shield, m.maxHp * 0.3);
    this._spawnPopup(COLS / 2, 9.5, `🌟 피버 러시! ${spawned}마리 출격`, '#facc15', 'pit', 1.3);
    this._pushFeed(`🐾 애니팡 🌟 피버 러시! 몬스터 ${spawned}마리 총공격`, '#f472b6');
    this.onEvent({ type: 'anipang_fever' });
    return true;
  }

  _spawnMonster(animal, lv, delay = 0) {
    if (this.td.monsters.length >= TD_RULES.maxMonsters) return;
    const info = TD_MONSTER_INFO[animal];
    const hpScale = TD_LEVEL_POWER[lv - 1] * (1 + Math.max(0, this.time - 90) / 160);
    for (let i = 0; i < info.count; i++) {
      const hp = info.hp * hpScale;
      this.td.monsters.push({
        id: this.td.monsterSeq++,
        animal,
        lv,
        hp,
        maxHp: hp,
        shield: 0,
        speed: info.speed * (1 + 0.05 * (lv - 1)),
        dist: -(delay + i * 0.45) * info.speed,
        slowTimer: 0,
        slowFactor: 1,
        hitFlash: 0,
        x: 1.5,
        y: -0.8,
        bob: Math.random() * Math.PI * 2,
      });
      this.monstersSpawned++;
    }
  }

  // ==================== 타워디펜스 조작 ====================
  selectTowerType(type) {
    if (!TD_TOWER_INFO[type]) return false;
    this.td.selectedType = type;
    this.onEvent({ type: 'tower_select' });
    return true;
  }

  cycleTowerType(dir) {
    const idx = TD_TOWER_TYPES.indexOf(this.td.selectedType);
    const next = TD_TOWER_TYPES[(idx + dir + TD_TOWER_TYPES.length) % TD_TOWER_TYPES.length];
    return this.selectTowerType(next);
  }

  moveTdCursor(dc, dr) {
    const cur = this.td.cursor;
    cur.c = Math.max(0, Math.min(COLS - 1, cur.c + dc));
    cur.r = Math.max(0, Math.min(TD_FIELD_ROWS - 1, cur.r + dr));
    return true;
  }

  tdActionAtCursor() {
    return this.tryBuildTower(this.td.cursor.c, this.td.cursor.r);
  }

  // 같은 종류·레벨 타워와 일렬이 되어 합체가 일어나는지 미리 보기
  previewTowerMerge(c, r, type = this.td.selectedType) {
    if (!isTdBuildable(c, r) || this.td.towers[r][c]) return 0;
    this.td.towers[r][c] = { type, lv: 1 };
    const run = findMergeRun(this.td.towers, r, c, sameTower);
    this.td.towers[r][c] = null;
    return run.length;
  }

  tryBuildTower(c, r, type = this.td.selectedType) {
    if (this.status !== 'playing') return false;
    const td = this.td;
    const info = TD_TOWER_INFO[type];
    if (!info) return false;
    if (!isTdBuildable(c, r)) {
      this._spawnPopup(c + 0.5, r + 0.2, '길 위에는 못 지어요', '#f87171', 'td', 0.8);
      this.onEvent({ type: 'anipang_invalid' });
      return false;
    }
    if (td.towers[r][c]) {
      const t = td.towers[r][c];
      const tInfo = TD_TOWER_INFO[t.type];
      this._spawnPopup(c + 0.5, r + 0.2, `${tInfo.icon} ${tInfo.name} Lv.${t.lv} · 처치 ${t.kills}`, tInfo.color, 'td', 0.8);
      return false;
    }
    if (td.gold < info.cost) {
      this._spawnPopup(c + 0.5, r + 0.2, `골드 부족 (${info.cost})`, '#facc15', 'td', 0.8);
      this.onEvent({ type: 'anipang_invalid' });
      return false;
    }
    td.gold -= info.cost;
    td.towers[r][c] = { type, lv: 1, cd: 0.2, kills: 0, flash: 1.0, aim: -Math.PI / 2 };
    td.towersBuilt++;
    this._spawnParticles(c + 0.5, r + 0.5, info.color, 8, 'td');
    this.onEvent({ type: 'tower_build' });
    this._resolveTowerMerges(r, c);
    return true;
  }

  _resolveTowerMerges(r, c) {
    const td = this.td;
    for (let guard = 0; guard < TD_MAX_LEVEL; guard++) {
      const run = findMergeRun(td.towers, r, c, sameTower);
      if (run.length < 3) return;
      const origin = td.towers[r][c];
      let kills = 0;
      for (const [mr, mc] of run) {
        kills += td.towers[mr][mc].kills;
        this._spawnParticles(mc + 0.5, mr + 0.5, '#facc15', 6, 'td');
        td.towers[mr][mc] = null;
      }
      const lv = Math.min(TD_MAX_LEVEL, origin.lv + 1);
      td.towers[r][c] = { type: origin.type, lv, cd: 0.3, kills, flash: 1.3, aim: origin.aim };
      td.towerMerges++;
      const info = TD_TOWER_INFO[origin.type];
      this.shockwaves.push({ x: c + 0.5, y: r + 0.5, r: 0.3, maxR: 3.0, alpha: 1, color: '#facc15', view: 'td' });
      this._spawnPopup(c + 0.5, r - 0.4, `✨ ${run.length}개 합체! ${info.icon} Lv.${lv}`, '#facc15', 'td', 1.1);
      this._pushFeed(`🏰 타워디펜스 ${info.icon} ${info.name} 합체 → Lv.${lv}`, '#38bdf8');
      this.onEvent({ type: 'tower_merge', lv });
      // Lv.3 이상 타워 완성 시 애니팡 보드에 서리 공격 (상호작용)
      if (lv >= 3) {
        this._freezeAnipangTiles(lv === 3 ? 2 : 4, 4.0);
        this._spawnPopup(COLS / 2, 14.0, `❄ 타워 Lv.${lv} 완성! 블록 빙결`, '#93c5fd', 'pit', 1.0);
      }
    }
  }

  triggerMeteor() {
    if (this.status !== 'playing') return false;
    const td = this.td;
    if (td.meteor < 100) return false;
    td.meteor = 0;
    td.meteorsUsed++;
    td.meteorFlash = 1.0;
    this.shakePit = Math.max(this.shakePit, 0.5);
    this.shakeTetris = Math.max(this.shakeTetris, 0.5);
    const dmg = TD_RULES.meteorDmg * (1 + Math.max(0, this.time - 60) / 90);
    let hits = 0;
    for (const m of [...td.monsters]) {
      if (m.dist < 0) continue;
      this._damageMonster(m, dmg, '#fb923c', null);
      m.slowTimer = Math.max(m.slowTimer, 2.0);
      m.slowFactor = Math.min(m.slowFactor, 0.5);
      hits++;
    }
    this.shockwaves.push({ x: COLS / 2, y: 9, r: 0.5, maxR: 13, alpha: 1, color: '#fb923c', view: 'td' });
    this._freezeAnipangTiles(5, 4.5);
    this._spawnPopup(COLS / 2, 8, `☄️ 메테오 스톰! (${hits}마리 강타)`, '#fb923c', 'td', 1.35);
    this._spawnPopup(COLS / 2, 13.5, '☄️ 메테오 여파! 블록 빙결', '#93c5fd', 'pit', 1.1);
    this._pushFeed(`🏰 타워디펜스 ☄️ 메테오 스톰! ${hits}마리 강타 + 블록 빙결`, '#fb923c');
    this.onEvent({ type: 'bomb_blast', destroyed: hits });
    return true;
  }

  boardToTdPalette(bx, by) {
    if (by < TD_PALETTE_Y || by > TD_PALETTE_Y + TD_PALETTE_H) return null;
    const idx = Math.floor((bx - 0.15) / 2.0);
    if (idx >= 0 && idx < TD_TOWER_TYPES.length) return TD_TOWER_TYPES[idx];
    if (bx >= 8.15) return 'meteor';
    return null;
  }

  // 마우스/터치 좌표로 들어온 타워디펜스 입력 처리
  tdPointerDown(bx, by) {
    const pal = this.boardToTdPalette(bx, by);
    if (pal === 'meteor') return this.triggerMeteor();
    if (pal) return this.selectTowerType(pal);
    const c = Math.floor(bx), r = Math.floor(by);
    if (r < 0 || r >= TD_FIELD_ROWS) return false;
    this.td.cursor = { r, c: Math.max(0, Math.min(COLS - 1, c)) };
    return this.tryBuildTower(c, r);
  }

  tdPointerMove(bx, by) {
    const c = Math.floor(bx), r = Math.floor(by);
    this.td.hover = r >= 0 && r < TD_FIELD_ROWS && c >= 0 && c < COLS ? { r, c } : null;
  }

  // ==================== 메인 업데이트 ====================
  step(dt) {
    if (this.status !== 'playing') return;
    this.time += dt;
    const speedMult = this.getSpeedMultiplier();
    this.suddenDeathLevel = this.time >= 75 ? Math.min(3, Math.floor((this.time - 75) / 30) + 1) : 0;
    for (const k of Object.keys(this.effects)) {
      if (k !== 'shieldSaves' && this.effects[k] > 0) this.effects[k] = Math.max(0, this.effects[k] - dt);
    }
    this.shakeTetris = Math.max(0, this.shakeTetris - dt * 2.2);
    this.shakePit = Math.max(0, this.shakePit - dt * 2.2);
    this.feverRush = Math.max(0, this.feverRush - dt);

    this._stepAnipang(dt, speedMult);
    this._stepSummoners(dt, speedMult);
    this._stepTowerDefense(dt, speedMult);
    if (this.status !== 'playing') return;

    if (this.td.baseHp <= 0) {
      this._endGame('anipang', '몬스터 군단이 타워디펜스 기지를 함락했습니다!');
      return;
    }
    if (this.td.gauge >= 100) {
      this._endGame('towerdefense', '방어 게이지 100% 달성! 기지를 끝까지 지켜냈습니다!');
      return;
    }
    this._stepFx(dt);
  }

  _stepSummoners(dt, speedMult) {
    for (let r = 0; r < SUMMON_ROWS; r++) {
      for (let c = 0; c < SUMMON_COLS; c++) {
        const b = this.summonGrid[r][c];
        if (!b) continue;
        b.flash = Math.max(0, b.flash - dt * 2.5);
        b.timer -= dt * speedMult;
        if (b.timer <= 0) {
          b.timer += b.interval;
          b.flash = 0.6;
          this._spawnMonster(b.animal, b.lv, 0);
        }
      }
    }
  }

  _stepTowerDefense(dt, speedMult) {
    const td = this.td;
    td.gold += TD_RULES.goldPerSec * dt;
    td.gauge = Math.min(100, td.gauge + TD_RULES.gaugePerSec * dt);
    td.meteor = Math.min(100, td.meteor + TD_RULES.meteorPerSec * dt);
    td.baseFlash = Math.max(0, td.baseFlash - dt * 2.5);
    td.meteorFlash = Math.max(0, td.meteorFlash - dt * 2.2);

    // 1) 몬스터 이동 & 기지 도달
    const rush = this.feverRush > 0 ? 1.45 : 1.0;
    for (let i = td.monsters.length - 1; i >= 0; i--) {
      const m = td.monsters[i];
      m.hitFlash = Math.max(0, m.hitFlash - dt * 5);
      m.bob += dt * 9;
      if (m.slowTimer > 0) {
        m.slowTimer -= dt;
        if (m.slowTimer <= 0) m.slowFactor = 1;
      }
      const slow = TD_MONSTER_INFO[m.animal].slowImmune ? 1 : m.slowFactor;
      m.dist += m.speed * slow * rush * dt;
      const p = tdPathPoint(m.dist);
      m.x = p.x;
      m.y = p.y;
      if (m.dist >= TD_PATH_LEN) {
        const dmg = TD_MONSTER_INFO[m.animal].dmg + (m.lv - 1);
        td.baseHp = Math.max(0, td.baseHp - dmg);
        td.leaks++;
        td.baseFlash = 1.0;
        this.shakeTetris = Math.max(this.shakeTetris, 0.25);
        this.anipangFever = Math.min(100, this.anipangFever + TD_RULES.leakFever * m.lv);
        this._spawnPopup(TD_BASE.x, TD_BASE.y - 1.2, `💥 기지 피해 -${dmg}`, '#ef4444', 'td', 1.05);
        this._pushFeed(`🐾 ${ANIPANG_ANIMALS[m.animal].icon} 몬스터 돌파! 기지 HP -${dmg}`, '#f472b6');
        this.onEvent({ type: 'base_hit', dmg });
        td.monsters.splice(i, 1);
      }
    }

    // 2) 타워 공격
    for (let r = 0; r < TD_FIELD_ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const t = td.towers[r][c];
        if (!t) continue;
        t.flash = Math.max(0, (t.flash || 0) - dt * 3);
        t.cd -= dt;
        if (t.cd > 0) continue;
        const st = tdTowerStats(t.type, t.lv);
        st.dmg *= td.dmgScale;
        const tx = c + 0.5, ty = r + 0.5;
        // 사거리 안에서 기지에 가장 가까운(가장 멀리 온) 몬스터를 노립니다
        let target = null;
        for (const m of td.monsters) {
          if (m.dist < 0 || m.hp <= 0) continue;
          if (Math.hypot(m.x - tx, m.y - ty) > st.range) continue;
          if (!target || m.dist > target.dist) target = m;
        }
        if (!target) { t.cd = 0.05; continue; }
        t.cd = st.cd;
        t.aim = Math.atan2(target.y - ty, target.x - tx);
        this._fireTower(t, st, tx, ty, target);
      }
    }

    // 3) 투사체
    for (let i = td.projectiles.length - 1; i >= 0; i--) {
      const pr = td.projectiles[i];
      const tgt = pr.target;
      if (tgt && tgt.hp > 0 && td.monsters.includes(tgt)) { pr.tx = tgt.x; pr.ty = tgt.y; }
      const dx = pr.tx - pr.x, dy = pr.ty - pr.y;
      const d = Math.hypot(dx, dy);
      const stepLen = pr.speed * dt;
      if (d <= stepLen + 0.12) {
        this._projectileImpact(pr);
        td.projectiles.splice(i, 1);
        continue;
      }
      pr.x += (dx / d) * stepLen;
      pr.y += (dy / d) * stepLen;
      pr.life -= dt;
      if (pr.life <= 0) td.projectiles.splice(i, 1);
    }

    for (let i = td.arcs.length - 1; i >= 0; i--) {
      td.arcs[i].alpha -= dt * 4;
      if (td.arcs[i].alpha <= 0) td.arcs.splice(i, 1);
    }
  }

  _fireTower(t, st, tx, ty, target) {
    const info = TD_TOWER_INFO[t.type];
    if (t.type === 'tesla') {
      const hit = new Set();
      let cur = target, px = tx, py = ty;
      for (let j = 0; j < st.chain && cur; j++) {
        hit.add(cur);
        this.td.arcs.push({ x1: px, y1: py, x2: cur.x, y2: cur.y, alpha: 1, color: info.color });
        this._damageMonster(cur, st.dmg * (j === 0 ? 1 : 0.75), info.color, t);
        px = cur.x; py = cur.y;
        let next = null, nd = 1.7;
        for (const m of this.td.monsters) {
          if (hit.has(m) || m.dist < 0 || m.hp <= 0) continue;
          const dd = Math.hypot(m.x - px, m.y - py);
          if (dd < nd) { nd = dd; next = m; }
        }
        cur = next;
      }
      this.onEvent({ type: 'tower_zap' });
      return;
    }
    this.td.projectiles.push({
      kind: t.type,
      x: tx,
      y: ty,
      tx: target.x,
      ty: target.y,
      target,
      speed: st.speed,
      dmg: st.dmg,
      splash: st.splash,
      slow: st.slow,
      slowDur: st.slowDur,
      color: info.color,
      owner: t,
      life: 2.5,
    });
    if (t.type === 'archer') this.onEvent({ type: 'tower_shot' });
  }

  _projectileImpact(pr) {
    if (pr.kind === 'cannon') {
      this.shockwaves.push({ x: pr.tx, y: pr.ty, r: 0.2, maxR: pr.splash, alpha: 0.85, color: pr.color, view: 'td' });
      for (const m of [...this.td.monsters]) {
        if (m.dist < 0) continue;
        const d = Math.hypot(m.x - pr.tx, m.y - pr.ty);
        if (d <= pr.splash) this._damageMonster(m, pr.dmg * (d < 0.35 ? 1 : 0.7), pr.color, pr.owner, true);
      }
      this.onEvent({ type: 'tower_boom' });
      return;
    }
    const m = pr.target;
    if (!m || m.hp <= 0 || !this.td.monsters.includes(m)) return;
    if (pr.kind === 'frost' && !TD_MONSTER_INFO[m.animal].slowImmune) {
      m.slowTimer = Math.max(m.slowTimer, pr.slowDur);
      m.slowFactor = Math.min(m.slowFactor, pr.slow);
    }
    this._damageMonster(m, pr.dmg, pr.color, pr.owner);
  }

  _damageMonster(m, dmg, color, owner, noEvade = false) {
    if (m.hp <= 0) return;
    const info = TD_MONSTER_INFO[m.animal];
    if (!noEvade && info.evade && owner && Math.random() < info.evade) {
      this._spawnPopup(m.x, m.y - 0.5, 'MISS', '#e2e8f0', 'td', 0.7);
      return;
    }
    let left = dmg;
    if (m.shield > 0) {
      const absorbed = Math.min(m.shield, left);
      m.shield -= absorbed;
      left -= absorbed;
    }
    m.hp -= left;
    m.hitFlash = 1;
    this._spawnParticles(m.x, m.y, color, 2, 'td');
    if (m.hp > 0) return;
    const td = this.td;
    const idx = td.monsters.indexOf(m);
    if (idx >= 0) td.monsters.splice(idx, 1);
    const bounty = info.bounty * m.lv;
    td.gold += bounty;
    td.kills++;
    td.gauge = Math.min(100, td.gauge + TD_RULES.gaugePerKill * m.lv);
    td.meteor = Math.min(100, td.meteor + TD_RULES.meteorPerKill * m.lv);
    if (owner) owner.kills = (owner.kills || 0) + 1;
    this._spawnParticles(m.x, m.y, ANIPANG_ANIMALS[m.animal].color, 7, 'td');
    this._spawnPopup(m.x, m.y - 0.4, `+${bounty}G`, '#facc15', 'td', 0.72);
    this.onEvent({ type: 'monster_kill', lv: m.lv });
  }
}

// ==================== 타워디펜스 봇 ====================
const TD_BOT_DIFF = {
  easy: { interval: 2.6, noise: 0.6, mergeBias: 0.2, meteorMin: 7, dmgScale: 0.6 },
  normal: { interval: 0.9, noise: 0.15, mergeBias: 1.0, meteorMin: 4, dmgScale: 0.75 },
  hard: { interval: 0.4, noise: 0.0, mergeBias: 1.4, meteorMin: 3, dmgScale: 1.05 },
};
const TD_BOT_MIX = { archer: 0.38, cannon: 0.24, frost: 0.16, tesla: 0.22 };

export class TowerDefenseBot {
  constructor(difficulty = 'normal') { this.setDifficulty(difficulty); this.reset(); }
  setDifficulty(diff) { this.cfg = TD_BOT_DIFF[diff] || TD_BOT_DIFF.normal; }
  reset() { this.timer = 1.2; this.planType = null; }

  update(engine, dt) {
    if (engine.status !== 'playing' || engine.builderSide !== 'towerdefense') return;
    const td = engine.td;
    td.dmgScale = this.cfg.dmgScale;
    const active = td.monsters.filter((m) => m.dist >= 0).length;
    if (td.meteor >= 100 && (active >= this.cfg.meteorMin || td.baseHp <= 8)) engine.triggerMeteor();

    this.timer -= dt;
    if (this.timer > 0) return;
    this.timer = this.cfg.interval * (0.8 + Math.random() * 0.4);

    if (!this.planType) this.planType = this._chooseType(td);
    const cost = TD_TOWER_INFO[this.planType].cost;
    if (td.gold < cost) {
      // 위급할 때는 싼 궁수탑이라도 짓습니다
      if (active >= 6 && td.gold >= TD_TOWER_INFO.archer.cost) this.planType = 'archer';
      else return;
    }
    const spot = this._chooseSpot(engine, this.planType);
    if (spot && engine.tryBuildTower(spot.c, spot.r, this.planType)) this.planType = null;
  }

  _chooseType(td) {
    const counts = { archer: 0, cannon: 0, frost: 0, tesla: 0 };
    let total = 0;
    for (const row of td.towers) for (const t of row) if (t) { counts[t.type] += Math.pow(3, t.lv - 1); total += Math.pow(3, t.lv - 1); }
    if (total < 2) return 'archer';
    let best = 'archer', bestGap = -Infinity;
    for (const type of TD_TOWER_TYPES) {
      const gap = TD_BOT_MIX[type] - counts[type] / Math.max(1, total) + (Math.random() - 0.5) * 0.12;
      if (gap > bestGap) { bestGap = gap; best = type; }
    }
    return best;
  }

  _chooseSpot(engine, type) {
    const td = engine.td;
    const range = TD_TOWER_INFO[type].range;
    const cands = [];
    for (let r = 0; r < TD_FIELD_ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!isTdBuildable(c, r) || td.towers[r][c]) continue;
        let cover = 0;
        for (const p of TD_PATH_SAMPLES) {
          if (p.y < 0) continue;
          if (Math.hypot(p.x - (c + 0.5), p.y - (r + 0.5)) <= range) cover++;
        }
        if (cover === 0) continue;
        const run = engine.previewTowerMerge(c, r, type);
        let score = cover;
        if (run >= 3) score += 40 * this.cfg.mergeBias;
        for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const nb = td.towers[r + dr]?.[c + dc];
          if (nb && nb.type === type && nb.lv === 1) score += 5 * this.cfg.mergeBias;
        }
        score += (Math.random() - 0.5) * 30 * this.cfg.noise;
        cands.push({ r, c, score });
      }
    }
    cands.sort((a, b) => b.score - a.score);
    return cands[0] || null;
  }
}
