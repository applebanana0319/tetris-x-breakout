// Main Controller for 뿌셔뿌셔 vs 쌓아쌓아 — (테트리스 | 타자게임) vs (벽돌깨기 | 비행슈팅 | 애니팡) — 1P & 2P Local Versus

import {
  COLS,
  ROWS,
  WIN_HEIGHT,
  ELEMENT_INFO,
  RAIDEN_WEAPON_INFO,
  getFusionRecipe,
  GameEngine,
} from './engine.js';
import { DualRenderer } from './renderer.js';
import { TetrisBot, TypingBot, BreakoutBot, ShooterBot, AnipangBot } from './bots.js';
import { TowerDefenseEngine, TowerDefenseBot, TD_TOWER_TYPES, TD_TOWER_INFO } from './td.js';
import { AudioSynth } from './audio.js';

const DIFF_LABELS = { easy: '쉬움', normal: '보통', hard: '어려움' };

const dom = {
  arenaLayout: document.getElementById('arenaLayout'),
  leftCabinet: document.getElementById('leftCabinet'),
  rightCabinet: document.getElementById('rightCabinet'),
  leftCanvas: document.getElementById('leftCanvas'),
  rightCanvas: document.getElementById('rightCanvas'),
  leftFactionTitle: document.getElementById('leftFactionTitle'),
  leftRoleBadge: document.getElementById('leftRoleBadge'),
  leftGoalStrip: document.getElementById('leftGoalStrip'),
  rightFactionTitle: document.getElementById('rightFactionTitle'),
  rightGoalStrip: document.getElementById('rightGoalStrip'),
  leftControlsHint: document.getElementById('leftControlsHint'),
  rightControlsHint: document.getElementById('rightControlsHint'),
  rightBotStats: document.getElementById('rightBotStats'),
  botRoleBadge: document.getElementById('botRoleBadge'),
  botStatLeft: document.getElementById('botStatLeft'),
  botStatRight: document.getElementById('botStatRight'),

  typingInputWrap: document.getElementById('typingInputWrap'),
  typingInput: document.getElementById('typingInput'),
  typingSubmitBtn: document.getElementById('typingSubmitBtn'),

  brandBuilder: document.getElementById('brandBuilder'),
  brandOpponent: document.getElementById('brandOpponent'),
  modalBuilderTitle: document.getElementById('modalBuilderTitle'),
  modalOpponentTitle: document.getElementById('modalOpponentTitle'),
  winSummaryBuilder: document.getElementById('winSummaryBuilder'),
  tugLeftLabel: document.getElementById('tugLeftLabel'),
  tugRightLabel: document.getElementById('tugRightLabel'),
  timerDisplay: document.getElementById('timerDisplay'),
  sdBadge: document.getElementById('sdBadge'),
  frontHeightText: document.getElementById('frontHeightText'),
  tugBarFill: document.getElementById('tugBarFill'),
  tugMarker: document.getElementById('tugMarker'),
  bricksCountVal: document.getElementById('bricksCountVal'),
  secondaryCountVal: document.getElementById('secondaryCountVal'),
  secondaryCountLbl: document.getElementById('secondaryCountLbl'),
  activeEffectsBar: document.getElementById('activeEffectsBar'),
  actionFeed: document.getElementById('actionFeed'),

  tetrisTacticalCard: document.getElementById('tetrisTacticalCard'),
  typingTacticalCard: document.getElementById('typingTacticalCard'),
  pitTacticalCard: document.getElementById('pitTacticalCard'),
  shooterTacticalCard: document.getElementById('shooterTacticalCard'),
  anipangTacticalCard: document.getElementById('anipangTacticalCard'),

  linesTotalText: document.getElementById('linesTotalText'),
  chainDisplay: document.getElementById('chainDisplay'),
  holdCanvas: document.getElementById('holdCanvas'),
  nextCanvases: [
    document.getElementById('nextCanvas0'),
    document.getElementById('nextCanvas1'),
    document.getElementById('nextCanvas2'),
  ],

  typingLinesText: document.getElementById('typingLinesText'),
  typingWordsVal: document.getElementById('typingWordsVal'),
  typingCpmVal: document.getElementById('typingCpmVal'),
  typingChainDisplay: document.getElementById('typingChainDisplay'),

  xpText: document.getElementById('xpText'),
  xpFill: document.getElementById('xpFill'),
  elemSlot0: document.getElementById('elemSlot0'),
  elemSlot1: document.getElementById('elemSlot1'),
  fusionBtn: document.getElementById('fusionBtn'),

  bombCountText: document.getElementById('bombCountText'),
  shooterWeaponName: document.getElementById('shooterWeaponName'),
  shooterWeaponLv: document.getElementById('shooterWeaponLv'),
  shooterMissileLv: document.getElementById('shooterMissileLv'),
  bombBtn: document.getElementById('bombBtn'),

  anipangFeverText: document.getElementById('anipangFeverText'),
  anipangFeverFill: document.getElementById('anipangFeverFill'),
  anipangComboVal: document.getElementById('anipangComboVal'),
  feverBtn: document.getElementById('feverBtn'),

  btnPause: document.getElementById('btnPause'),
  btnMute: document.getElementById('btnMute'),
  btnRestart: document.getElementById('btnRestart'),
  btnMenu: document.getElementById('btnMenu'),

  titleOverlay: document.getElementById('titleOverlay'),
  pauseOverlay: document.getElementById('pauseOverlay'),
  resultOverlay: document.getElementById('resultOverlay'),

  myFactionGrid: document.getElementById('myFactionGrid'),
  oppFactionGrid: document.getElementById('oppFactionGrid'),
  oppNote: document.getElementById('oppNote'),
  winSummaryAttacker: document.getElementById('winSummaryAttacker'),
  tugTitle: document.getElementById('tugTitle'),
  bricksCountLbl: document.getElementById('bricksCountLbl'),
  resLinesLbl: document.getElementById('resLinesLbl'),
  resBrokenLbl: document.getElementById('resBrokenLbl'),
  anipangGimmickHint: document.getElementById('anipangGimmickHint'),
  tdTacticalCard: document.getElementById('tdTacticalCard'),
  tdGoldText: document.getElementById('tdGoldText'),
  tdTowerBtns: document.getElementById('tdTowerBtns'),
  tdKillsVal: document.getElementById('tdKillsVal'),
  meteorBtn: document.getElementById('meteorBtn'),
  btnAuto: document.getElementById('btnAuto'),
  btnSpeed: document.getElementById('btnSpeed'),
  spectateBadge: document.getElementById('spectateBadge'),
  tabMode1P: document.getElementById('tabMode1P'),
  tabMode2P: document.getElementById('tabMode2P'),
  onePOptions: document.getElementById('onePOptions'),
  twoPOptions: document.getElementById('twoPOptions'),
  twoPBuilderHint: document.getElementById('twoPBuilderHint'),
  twoPAttackerHint: document.getElementById('twoPAttackerHint'),

  pickTetris: document.getElementById('pickTetris'),
  pickAttacker: document.getElementById('pickAttacker'),
  builderCardTitle: document.getElementById('builderCardTitle'),
  builderCardTag: document.getElementById('builderCardTag'),
  builderCardDesc: document.getElementById('builderCardDesc'),
  builderCardPerks: document.getElementById('builderCardPerks'),
  attackerCardTitle: document.getElementById('attackerCardTitle'),
  attackerCardTag: document.getElementById('attackerCardTag'),
  attackerCardDesc: document.getElementById('attackerCardDesc'),
  attackerCardPerks: document.getElementById('attackerCardPerks'),

  diffBtns: [...document.querySelectorAll('.diff-btn')],
  btnStartGame: document.getElementById('btnStartGame'),

  btnResume: document.getElementById('btnResume'),
  btnPauseMenu: document.getElementById('btnPauseMenu'),

  resultHeading: document.getElementById('resultHeading'),
  resultReason: document.getElementById('resultReason'),
  resTime: document.getElementById('resTime'),
  resLines: document.getElementById('resLines'),
  resBroken: document.getElementById('resBroken'),
  resSpecial: document.getElementById('resSpecial'),
  resSpecialLbl: document.getElementById('resSpecialLbl'),
  btnPlayAgain: document.getElementById('btnPlayAgain'),
  btnSwitchSide: document.getElementById('btnSwitchSide'),
};

const leftCtx = dom.leftCanvas.getContext('2d');
const rightCtx = dom.rightCanvas.getContext('2d');
const holdCtx = dom.holdCanvas.getContext('2d');
const nextCtxs = dom.nextCanvases.map((c) => c.getContext('2d'));

const renderer = new DualRenderer();
const audio = new AudioSynth();

// 진영 선택 화면의 테트리스 대표 이미지: 게임 속 L 블록(주황)과 같은 색의 ㄴ자 블록
const TETRIS_L_ICON =
  '<svg class="fp-svg" viewBox="0 0 22 32" aria-hidden="true">' +
  [[1, 1], [1, 11], [1, 21], [11, 21]]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="9.4" height="9.4" rx="2.2" fill="#ff7f11" stroke="#c2410c" stroke-width="1.2"/>` +
      `<rect x="${x + 2}" y="${y + 1.8}" width="5.4" height="2" rx="1" fill="#fed7aa" opacity="0.85"/>`)
    .join('') +
  '</svg>';

// ===== 진영 선택 모델 (① 내 진영 → ② 상대 진영 → ③ 봇/2P) =====
// role: 'builder' = 좌측(2P 기준) 쌓기/방어 진영, 'attacker' = 우측 파괴/공격 진영
const FACTIONS = {
  tetris: { icon: '🟢', name: '테트리스', role: 'builder', tag: '쌓기', iconHtml: TETRIS_L_ICON },
  typing: { icon: '⌨️', name: '타자게임', role: 'builder', tag: '타자 쌓기' },
  towerdefense: { icon: '🏰', name: '타워디펜스', role: 'builder', tag: '방어 · 건설' },
  breakout: { icon: '🔥', name: '벽돌깨기', role: 'attacker', tag: '파괴' },
  shooter: { icon: '✈️', name: '비행슈팅', role: 'attacker', tag: '파괴 · 슈팅' },
  anipang: { icon: '🐾', name: '애니팡', role: 'attacker', tag: '매치3' },
};
// 선택 화면 표시 순서 (상대 진영 목록도 이 순서를 따릅니다)
const FACTION_ORDER = ['anipang', 'towerdefense', 'breakout', 'shooter', 'typing', 'tetris'];
const FACTION_COLORS = {
  tetris: '#38bdf8', typing: '#34d399', towerdefense: '#22c55e',
  breakout: '#f59e0b', shooter: '#ef4444', anipang: '#f472b6',
};
// 진영별로 맞붙을 수 있는 상대 (대칭)
const VALID_OPPONENTS = {
  anipang: ['towerdefense', 'tetris'],
  towerdefense: ['anipang'],
  breakout: ['tetris'],
  shooter: ['typing', 'tetris'],
  typing: ['shooter'],
  tetris: ['anipang', 'breakout', 'shooter'],
};
const MATCHUP_BY_PAIR = {
  'breakout+tetris': 'breakout',
  'shooter+tetris': 'shooter',
  'anipang+tetris': 'anipang',
  'shooter+typing': 'typing_shooter',
  'anipang+towerdefense': 'anipang_td',
};

function matchupForPair(a, b) {
  return MATCHUP_BY_PAIR[[a, b].sort().join('+')] || 'breakout';
}

let myFaction = 'tetris';
let oppFaction = 'breakout';
let matchup = 'breakout'; // 'breakout' | 'shooter' | 'anipang' | 'typing_shooter' | 'anipang_td'
let playMode = '1p';      // '1p' (상대 = 봇) | '2p' (상대 = 사람)
let selectedSide = 'tetris'; // 'tetris' (내가 빌더 진영) | 'attacker' (내가 공격 진영)
let selectedDiff = 'normal';

// 선택한 진영 조합에서 기존 내부 상태(matchup, selectedSide)를 계산합니다
function applyFactionSelection() {
  if (!VALID_OPPONENTS[myFaction].includes(oppFaction)) oppFaction = VALID_OPPONENTS[myFaction][0];
  matchup = matchupForPair(myFaction, oppFaction);
  selectedSide = FACTIONS[myFaction].role === 'builder' ? 'tetris' : 'attacker';
}

function createEngine(opts) {
  return opts.matchup === 'anipang_td' ? new TowerDefenseEngine(opts) : new GameEngine(opts);
}
let engine = null;
const tetrisBot = new TetrisBot(selectedDiff);
const typingBot = new TypingBot(selectedDiff);
const breakoutBot = new BreakoutBot(selectedDiff);
const shooterBot = new ShooterBot(selectedDiff);
const anipangBot = new AnipangBot(selectedDiff);
const tdBot = new TowerDefenseBot(selectedDiff);
let inMenu = true;
// 자동 플레이: 플레이 중 사람 쪽을 봇에게 넘겨 진행 상황 그대로 봇 vs 봇 관전
let autoPlay = false;
let spectateSpeed = 1; // 관전 배속 (1 / 2 / 3)
const SPECTATE_SPEEDS = [1, 2, 3];

// Input state
const keys = {};
let dasDir = 0;
let dasTimer = 0;
let arrTimer = 0;
let softDropTimer = 0;
let pointerTarget = null; // { x, y }
let anipangDragStart = null; // { r, c, bx, by, swapped }
let isImeComposing = false;
let pendingTypingSubmit = false;

function formatTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

function getBuilderSide() {
  if (matchup === 'typing_shooter') return 'typing';
  if (matchup === 'anipang_td') return 'towerdefense';
  return 'tetris';
}

function getAttackerSide() {
  if (matchup === 'typing_shooter') return 'shooter';
  if (matchup === 'anipang_td') return 'anipang';
  return matchup;
}

function isTdMatch() {
  return matchup === 'anipang_td';
}

function getBuilderLabel() {
  return FACTIONS[getBuilderSide()].name;
}

function getBuilderBadge() {
  const f = FACTIONS[getBuilderSide()];
  return `${f.icon} ${f.name}`;
}

function getBuilderThemeClass() {
  const b = getBuilderSide();
  if (b === 'typing') return 'theme-typing';
  if (b === 'towerdefense') return 'theme-td';
  return 'theme-puyo';
}

function getBuilderAccentColor() {
  return FACTION_COLORS[getBuilderSide()];
}

// 2P에서 좌측(빌더) 보드가 1P(나)인지 — 내가 공격 진영을 고르면 우측 보드가 1P가 됩니다
function getSideLabels() {
  const meLeft = selectedSide === 'tetris';
  return { left: meLeft ? '1P' : '2P', right: meLeft ? '2P' : '1P' };
}

function getAttackerLabel() {
  const atk = getAttackerSide();
  if (atk === 'shooter') return '비행슈팅';
  if (atk === 'anipang') return '애니팡';
  return '벽돌깨기';
}

function getAttackerBadge() {
  const atk = getAttackerSide();
  if (atk === 'shooter') return '✈️ 비행슈팅';
  if (atk === 'anipang') return '🐾 애니팡';
  return '🔥 벽돌깨기';
}

function getAttackerThemeClass() {
  const atk = getAttackerSide();
  if (atk === 'shooter') return 'theme-shooter';
  if (atk === 'anipang') return 'theme-anipang';
  return 'theme-pit';
}

function getAttackerAccentColor() {
  const atk = getAttackerSide();
  if (atk === 'shooter') return '#ef4444';
  if (atk === 'anipang') return '#f472b6';
  return '#f59e0b';
}

function isHumanTypingPlayer() {
  return !autoPlay && getBuilderSide() === 'typing' && (playMode === '2p' || selectedSide === 'tetris');
}

// side: 'builder' | 'attacker' — 이 진영을 지금 봇이 조작하는지
function isBotControlled(side) {
  if (autoPlay) return true;
  if (playMode === '2p') return false;
  return side === 'builder' ? selectedSide !== 'tetris' : selectedSide !== 'attacker';
}

function updateBuilderBot(dt) {
  const bldSide = getBuilderSide();
  if (bldSide === 'typing') typingBot.update(engine, dt);
  else if (bldSide === 'towerdefense') tdBot.update(engine, dt);
  else tetrisBot.update(engine, dt);
}

function updateAttackerBot(dt) {
  const atkSide = getAttackerSide();
  if (atkSide === 'shooter') shooterBot.update(engine, dt);
  else if (atkSide === 'anipang') anipangBot.update(engine, dt);
  else breakoutBot.update(engine, dt);
}

function resetBotsFor(side) {
  if (side === 'builder') { tetrisBot.reset(); typingBot.reset(); tdBot.reset(); }
  else { breakoutBot.reset(); shooterBot.reset(); anipangBot.reset(); }
}

// 자동 플레이 켜기/끄기 — 게임 상태는 그대로 두고 조작 주체만 바뀝니다
function setAutoPlay(on) {
  if (inMenu || !engine || engine.status === 'ended' || autoPlay === on) return;
  const humanSides = playMode === '2p' ? ['builder', 'attacker'] : [selectedSide === 'tetris' ? 'builder' : 'attacker'];
  autoPlay = on;
  // 사람이 누르고 있던 입력 정리 (봇과 입력이 겹치지 않게)
  for (const k of Object.keys(keys)) keys[k] = false;
  dasDir = 0;
  pointerTarget = null;
  anipangDragStart = null;
  engine.anipangSelected = null;
  if (engine.td) engine.td.hover = null;
  if (on) {
    humanSides.forEach(resetBotsFor);
    if (getBuilderSide() === 'typing') {
      dom.typingInput.value = '';
      engine.typingDraft = '';
      dom.typingInput.blur();
    }
    engine._pushFeed('🤖 자동 플레이 ON — 봇 vs 봇 관전 시작!', '#a78bfa');
  } else {
    spectateSpeed = 1;
    // 봇 난이도 보정을 사람 기준(1.0)으로 되돌림
    if (humanSides.includes('attacker') && getAttackerSide() === 'shooter') engine.fireRateScale = 1.0;
    if (humanSides.includes('builder') && engine.td) engine.td.dmgScale = 1.0;
    engine._pushFeed('🎮 자동 플레이 OFF — 다시 직접 조작!', '#4ade80');
    if (isHumanTypingPlayer()) setTimeout(() => { dom.typingInput.focus(); }, 20);
  }
  applyCabinetThemes();
  syncAutoPlayUi();
}

function toggleAutoPlay() {
  audio.unlock();
  setAutoPlay(!autoPlay);
}

function syncAutoPlayUi() {
  const active = !inMenu && autoPlay;
  dom.btnAuto.classList.toggle('on', active);
  dom.btnAuto.textContent = active ? '🎮 직접 조작 (O)' : '🤖 자동 플레이 (O)';
  dom.btnSpeed.style.display = active ? 'inline-block' : 'none';
  dom.btnSpeed.textContent = `⏩ ${spectateSpeed}배속`;
  dom.spectateBadge.style.display = active ? 'block' : 'none';
  dom.spectateBadge.textContent = spectateSpeed > 1 ? `👀 봇 vs 봇 관전 중 · ${spectateSpeed}배속` : '👀 봇 vs 봇 관전 중';
  dom.typingInput.disabled = active;
  dom.typingInput.placeholder = active ? '🤖 자동 플레이 중...' : '단어 입력 후 Enter / Space';
}

function applyCabinetThemes() {
  const is2P = playMode === '2p';
  const bldSide = getBuilderSide();
  const atkSide = getAttackerSide();
  const isTyping = bldSide === 'typing';
  const isShooter = atkSide === 'shooter';
  const isAnipang = atkSide === 'anipang';
  const leftIsBuilder = is2P ? true : selectedSide === 'tetris';

  const bldTheme = getBuilderThemeClass();
  const bldBadge = getBuilderBadge();
  const bldName = getBuilderLabel();
  const bldColor = getBuilderAccentColor();

  const attTheme = getAttackerThemeClass();
  const attBadge = getAttackerBadge();
  const attName = getAttackerLabel();
  const attColor = getAttackerAccentColor();

  document.title = '뿌셔뿌셔 vs 쌓아쌓아';
  dom.brandBuilder.textContent = bldName;
  dom.brandBuilder.style.color = bldColor;
  dom.brandOpponent.textContent = attName;
  dom.brandOpponent.style.color = attColor;
  dom.modalBuilderTitle.textContent = bldName;
  dom.modalBuilderTitle.style.color = bldColor;
  dom.modalOpponentTitle.textContent = attName;
  dom.modalOpponentTitle.style.color = attColor;
  const isTd = isTdMatch();
  dom.tugLeftLabel.textContent = isTd
    ? '🐾 기지 HP 0 (애니팡 승)'
    : (isShooter ? '✈️ 0개 (비행슈팅 승)' : (isAnipang ? '🐾 0개 (애니팡 승)' : '🔥 0개 (벽돌깨기 승)'));
  dom.tugRightLabel.textContent = isTd
    ? '🏰 방어 100% (타워디펜스 승)'
    : (isTyping ? '⌨️ 15줄 (타자게임 승)' : '🟢 15줄 (테트리스 승)');
  dom.tugTitle.textContent = isTd ? '방어 게이지' : '승리 전선 게이지';
  dom.bricksCountLbl.textContent = isTd ? '타워디펜스 기지 HP' : '남은 Complete 벽돌';
  dom.secondaryCountLbl.textContent = isTd
    ? '소환 건물'
    : (isShooter ? '보유 폭탄' : (isAnipang ? '피버 게이지' : '활성 마법 공'));
  dom.anipangGimmickHint.innerHTML = isTd
    ? '• 3매치 → 그 동물의 소환 건물 생성 · 같은 건물 3개 일렬 → +1 합체<br />• 건물을 클릭해 자리를 바꿀 수 있어요 · 피버 = 총공격 러시!'
    : '• 하단 8×5 동물 3매치 → 별탄 연쇄로 다회타격 벽돌 격파!<br />• 4매치: ✨줄무늬 팡 · 5/L/T매치: 🌈무지개 팡!';

  dom.arenaLayout.classList.toggle('mode-2p', is2P);
  dom.leftCabinet.className = `board-cabinet ${leftIsBuilder ? bldTheme : attTheme}`;
  dom.rightCabinet.className = `board-cabinet ${leftIsBuilder ? attTheme : bldTheme}`;

  dom.leftFactionTitle.textContent = leftIsBuilder ? bldBadge : attBadge;
  dom.rightFactionTitle.textContent = leftIsBuilder ? attBadge : bldBadge;

  const builderGoal = isTd ? '🎯 목표: 타워로 막아내며 방어 게이지 100%!' : '🎯 목표: 줄 완성으로 상대 보드 15줄 돌파!';
  const attackerGoal = isTd ? '🎯 목표: 몬스터를 소환해 적 기지 HP 0으로!' : '🎯 목표: 내려오는 벽돌을 0개로 전멸!';
  dom.leftGoalStrip.textContent = leftIsBuilder ? builderGoal : attackerGoal;
  dom.rightGoalStrip.textContent = leftIsBuilder ? attackerGoal : builderGoal;

  const showTypingBar = !inMenu && isTyping && leftIsBuilder;
  dom.typingInputWrap.style.display = showTypingBar ? 'flex' : 'none';

  if (is2P) {
    const labels = getSideLabels();
    dom.leftRoleBadge.textContent = autoPlay ? `🤖 ${labels.left} AUTO` : `${labels.left} (플레이어)`;
    dom.leftRoleBadge.className = autoPlay ? 'role-badge auto' : 'role-badge you';
    dom.botRoleBadge.textContent = autoPlay ? `🤖 ${labels.right} AUTO` : `${labels.right} (플레이어)`;
    dom.botRoleBadge.className = autoPlay ? 'role-badge auto' : 'role-badge you';

    dom.tetrisTacticalCard.style.display = bldSide === 'tetris' ? 'block' : 'none';
    dom.tdTacticalCard.style.display = isTd ? 'block' : 'none';
    dom.typingTacticalCard.style.display = isTyping ? 'block' : 'none';
    dom.pitTacticalCard.style.display = atkSide === 'breakout' ? 'block' : 'none';
    dom.shooterTacticalCard.style.display = isShooter ? 'block' : 'none';
    dom.anipangTacticalCard.style.display = isAnipang ? 'block' : 'none';

    dom.rightBotStats.style.display = 'none';
    dom.rightControlsHint.style.display = 'flex';
    if (isTd) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">WASD</span> 칸 이동 <span class="key-chip">Space</span> 건설 <span class="key-chip">1~4 / Q E</span> 타워 선택 ' +
        '<span class="key-chip">F / 좌Shift</span> ☄️ 메테오 · 마우스 클릭도 OK';
    } else {
      dom.leftControlsHint.innerHTML = isTyping
        ? '<span class="key-chip">단어 입력</span> <span class="key-chip">Enter / Space</span> 블록 투하 · 입력마다 5줄 리셋!'
        : '<span class="key-chip">A D</span> 이동 <span class="key-chip">W/E/Q</span> 회전 ' +
          '<span class="key-chip">S</span> 드롭 <span class="key-chip">Space</span> 하드드롭 <span class="key-chip">C</span> 홀드';
    }
    if (isShooter) {
      // 타자게임 2P에서는 Enter가 1P 단어 입력에 쓰이므로 폭탄은 우Shift / 클릭만 안내
      const bombKeys = isTyping ? '우Shift / 클릭' : 'Enter / 우Shift / 클릭';
      dom.rightControlsHint.innerHTML =
        `<span class="key-chip">↑↓←→</span> 또는 <span class="key-chip">마우스</span> 비행 · <span class="key-chip">${bombKeys}</span> 💣 폭탄!`;
    } else if (isAnipang) {
      dom.rightControlsHint.innerHTML =
        '<span class="key-chip">마우스 드래그/클릭</span> 또는 <span class="key-chip">↑↓←→ + Enter</span> 매치 · <span class="key-chip">우Shift</span> 🌟 피버!' +
        (isTd ? ' · 건물 클릭 = 자리 바꾸기' : '');
    } else {
      dom.rightControlsHint.innerHTML =
        '<span class="key-chip">← →</span> 또는 <span class="key-chip">마우스</span> 이동 · <span class="key-chip">↑ / Enter / 클릭</span> 퓨전!';
    }
  } else {
    dom.leftRoleBadge.textContent = autoPlay ? `🤖 YOU → AUTO · ${DIFF_LABELS[selectedDiff]}` : 'YOU (플레이어)';
    dom.leftRoleBadge.className = autoPlay ? 'role-badge auto' : 'role-badge you';
    dom.botRoleBadge.textContent = `BOT · ${DIFF_LABELS[selectedDiff]}`;
    dom.botRoleBadge.className = 'role-badge bot';

    dom.tetrisTacticalCard.style.display = leftIsBuilder && bldSide === 'tetris' ? 'block' : 'none';
    dom.tdTacticalCard.style.display = leftIsBuilder && isTd ? 'block' : 'none';
    dom.typingTacticalCard.style.display = leftIsBuilder && isTyping ? 'block' : 'none';
    dom.pitTacticalCard.style.display = !leftIsBuilder && atkSide === 'breakout' ? 'block' : 'none';
    dom.shooterTacticalCard.style.display = !leftIsBuilder && isShooter ? 'block' : 'none';
    dom.anipangTacticalCard.style.display = !leftIsBuilder && isAnipang ? 'block' : 'none';

    dom.rightBotStats.style.display = 'flex';
    dom.rightControlsHint.style.display = 'none';

    if (leftIsBuilder && isTd) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">클릭</span> 타워 건설 · <span class="key-chip">1~4 / Q E</span> 타워 선택 · ' +
        '<span class="key-chip">WASD/↑↓←→ + Space</span> · <span class="key-chip">Shift / F</span> ☄️ 메테오';
    } else if (leftIsBuilder) {
      dom.leftControlsHint.innerHTML = isTyping
        ? '<span class="key-chip">입력창</span> 상단 단어 입력 후 <span class="key-chip">Enter / Space</span> · 매 입력마다 5줄 리셋!'
        : '<span class="key-chip">←→</span> 이동 <span class="key-chip">↑/X/Z</span> 회전 ' +
          '<span class="key-chip">↓</span> 드롭 <span class="key-chip">Space</span> 하드드롭 <span class="key-chip">C</span> 홀드';
    } else if (isShooter) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">WASD / ↑↓←→</span> 또는 <span class="key-chip">마우스</span> 자유 비행 · ' +
        '<span class="key-chip">Space / 클릭</span> 💣 메가 폭탄!';
    } else if (isAnipang) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">드래그 / 클릭</span> 동물 3매치 · <span class="key-chip">WASD / ↑↓←→ + Space</span> · ' +
        '<span class="key-chip">Shift / F</span> 🌟 피버!' + (isTd ? ' · 건물 클릭 = 자리 바꾸기' : '');
    } else {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">마우스</span> 또는 <span class="key-chip">←→ / A D</span> 고속 패들 · ' +
        '<span class="key-chip">Space / 클릭</span> 퓨전 발사!';
    }
  }

  if (autoPlay && !inMenu) {
    const spectateHint = '👀 <b>봇 vs 봇 관전 중</b> · <span class="key-chip">O</span> 또는 <span class="key-chip">🎮 다시 조작하기</span>로 복귀';
    dom.leftControlsHint.innerHTML = spectateHint;
    if (is2P) dom.rightControlsHint.innerHTML = spectateHint;
  }
}

function startNewMatch() {
  audio.unlock();
  inMenu = false;
  autoPlay = false;
  spectateSpeed = 1;
  syncAutoPlayUi();
  dom.titleOverlay.classList.add('hidden');
  dom.pauseOverlay.classList.add('hidden');
  dom.resultOverlay.classList.add('hidden');

  applyCabinetThemes();

  tetrisBot.setDifficulty(selectedDiff);
  typingBot.setDifficulty(selectedDiff);
  breakoutBot.setDifficulty(selectedDiff);
  shooterBot.setDifficulty(selectedDiff);
  anipangBot.setDifficulty(selectedDiff);
  tdBot.setDifficulty(selectedDiff);
  tdBot.reset();
  tetrisBot.reset();
  typingBot.reset();
  breakoutBot.reset();
  shooterBot.reset();
  anipangBot.reset();

  pointerTarget = null;
  anipangDragStart = null;
  dasDir = 0;
  isImeComposing = false;
  pendingTypingSubmit = false;
  dom.typingInput.value = '';
  dom.typingInput.classList.remove('miss');
  lastHoldRendered = null;
  lastNextKey = '';
  lastFxKey = '';
  lastFeedKey = '';

  const realBuilderSide = getBuilderSide();
  const realPlayerSide = selectedSide === 'tetris' ? realBuilderSide : getAttackerSide();
  const audioSide = playMode === '2p' ? 'both' : realPlayerSide;
  engine = createEngine({
    mode: playMode,
    matchup,
    playerSide: realPlayerSide,
    difficulty: selectedDiff,
    onEvent: (ev) => {
      audio.handleEvent(ev, audioSide);
      if (ev.type === 'game_over') showResultModal(ev.winner, ev.reason);
    },
  });
  // Ensure human shooter runs at full 1.0 fire rate!
  if (playMode === '2p' || selectedSide !== 'tetris') {
    engine.fireRateScale = 1.0;
  }
  if (isHumanTypingPlayer()) {
    setTimeout(() => { dom.typingInput.focus(); }, 40);
  } else if (document.activeElement === dom.typingInput) {
    dom.typingInput.blur();
  }
  buildTdTowerButtons();
}

// 타워디펜스 HUD의 타워 선택 버튼 (1~4)
function buildTdTowerButtons() {
  dom.tdTowerBtns.innerHTML = '';
  TD_TOWER_TYPES.forEach((type, i) => {
    const info = TD_TOWER_INFO[type];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'td-tower-btn';
    btn.dataset.type = type;
    btn.title = `${info.name}: ${info.desc}`;
    btn.style.setProperty('--tc', info.color);
    btn.innerHTML =
      `<span class="tb-key">${i + 1}</span><span class="tb-icon">${info.icon}</span>` +
      `<span class="tb-name">${info.name}</span><span class="tb-cost">${info.cost}G</span>`;
    btn.addEventListener('click', () => {
      if (!autoPlay && engine && engine.status === 'playing' && engine.td && isHumanTdPlayer()) engine.selectTowerType(type);
    });
    dom.tdTowerBtns.appendChild(btn);
  });
}

function isHumanTdPlayer() {
  return isTdMatch() && (playMode === '2p' || selectedSide === 'tetris');
}

function showResultModal(winner, reason) {
  const bldSide = getBuilderSide();
  const bldBadge = getBuilderBadge();
  const bldColor = getBuilderAccentColor();
  const atkSide = getAttackerSide();
  const attBadge = getAttackerBadge();
  const attColor = getAttackerAccentColor();
  if (playMode === '2p') {
    const labels = getSideLabels();
    dom.resultHeading.textContent = winner === bldSide ? `${labels.left} ${bldBadge} 승리!` : `${labels.right} ${attBadge} 승리!`;
    dom.resultHeading.style.color = winner === bldSide ? bldColor : attColor;
    dom.btnSwitchSide.textContent = '⚙ 메뉴로';
  } else {
    const realSide = selectedSide === 'tetris' ? bldSide : atkSide;
    const won = winner === realSide;
    dom.resultHeading.textContent = won ? '🏆 VICTORY!' : '💀 DEFEAT...';
    dom.resultHeading.style.color = won ? '#facc15' : '#f87171';
    dom.btnSwitchSide.textContent = '⇄ 진영 바꾸기';
  }
  dom.resultReason.textContent = autoPlay ? `${reason} (🤖 자동 플레이로 관전한 경기)` : reason;
  dom.resTime.textContent = formatTime(engine.time);
  dom.resLines.textContent = `${engine.tetrisLinesTotal}줄`;
  dom.resBroken.textContent = `${engine.bricksBrokenTotal}개`;
  dom.resLinesLbl.textContent = '완성 줄';
  dom.resBrokenLbl.textContent = '파괴 벽돌';
  if (isTdMatch()) {
    dom.resLines.textContent = `${engine.td.kills}마리`;
    dom.resLinesLbl.textContent = '몬스터 처치';
    dom.resBroken.textContent = `${engine.buildingsMade}개`;
    dom.resBrokenLbl.textContent = '소환 건물';
    dom.resSpecial.textContent = `${engine.td.towerMerges + engine.buildingMerges}회`;
    dom.resSpecialLbl.textContent = '합체 (타워+건물)';
  } else if (atkSide === 'shooter') {
    dom.resSpecial.textContent = `${engine.bombsUsed}회`;
    dom.resSpecialLbl.textContent = '폭탄 투하';
  } else if (atkSide === 'anipang') {
    dom.resSpecial.textContent = `${engine.anipangFeversUsed}회`;
    dom.resSpecialLbl.textContent = '피버 발동';
  } else {
    dom.resSpecial.textContent = `${engine.fusionsUsed}회`;
    dom.resSpecialLbl.textContent = '퓨전 발동';
  }
  dom.resultOverlay.classList.remove('hidden');
}

function togglePause() {
  if (inMenu || !engine || engine.status === 'ended') return;
  if (engine.status === 'playing') { engine.status = 'paused'; dom.pauseOverlay.classList.remove('hidden'); }
  else if (engine.status === 'paused') {
    engine.status = 'playing';
    dom.pauseOverlay.classList.add('hidden');
    if (isHumanTypingPlayer()) setTimeout(() => { dom.typingInput.focus(); }, 20);
  }
}

function openTitleMenu() {
  inMenu = true;
  autoPlay = false;
  spectateSpeed = 1;
  syncAutoPlayUi();
  if (engine && engine.status === 'playing') engine.status = 'paused';
  dom.pauseOverlay.classList.add('hidden');
  dom.resultOverlay.classList.add('hidden');
  dom.titleOverlay.classList.remove('hidden');
  dom.typingInputWrap.style.display = 'none';
  resetPreviewEngine();
}

function updateTitleSelectionUI() {
  const is2P = playMode === '2p';
  const bldSide = getBuilderSide();
  const atkSide = getAttackerSide();
  const isTyping = bldSide === 'typing';
  const isShooter = atkSide === 'shooter';
  const isAnipang = atkSide === 'anipang';

  renderFactionPickers();
  const labels = getSideLabels();
  dom.tabMode1P.classList.toggle('selected', !is2P);
  dom.tabMode2P.classList.toggle('selected', is2P);
  dom.onePOptions.style.display = is2P ? 'none' : 'block';
  dom.twoPOptions.style.display = is2P ? 'block' : 'none';

  // Update Builder Faction Card (테트리스 / 타자게임 / 타워디펜스)
  const isTd = isTdMatch();
  const builderCardTheme = isTd ? 'td-card' : (isTyping ? 'typing-card' : 'puyo-card');
  dom.pickTetris.className = `faction-card ${builderCardTheme}${selectedSide === 'tetris' ? ' selected' : ''}`;
  dom.winSummaryAttacker.innerHTML = isTd
    ? '🐾 <b>애니팡 승</b>: 몬스터를 소환해 <b>타워디펜스 기지 HP를 0</b>으로 만들기'
    : '⚔ <b>뿌셔뿌셔(파괴 진영) 승</b>: 내려오는 벽돌을 <b>0개</b>로 전멸시키기';
  if (isTd) {
    dom.builderCardTitle.textContent = '🏰 타워디펜스';
    dom.builderCardTag.textContent = '방어 · 건설 · 합체';
    dom.builderCardDesc.innerHTML = '시간과 몬스터 처치로 <b>골드</b>를 모아 길목에 <b>타워</b>를 지어 기지를 지키세요!';
    dom.builderCardPerks.innerHTML =
      '<li><b>4종 타워</b>: 🏹궁수 · 💣대포(범위) · ❄️얼음(둔화) · ⚡번개(연쇄)</li>' +
      '<li><b>같은 타워 3개 일렬 → +1 합체</b> (최대 Lv.4)</li>' +
      '<li><b>☄️ 메테오</b>: 전체 강타 + 상대 퍼즐 블록 빙결!</li>';
    dom.winSummaryBuilder.innerHTML =
      '🏰 <b>타워디펜스 승</b>: 몬스터를 막아내며 <b>방어 게이지 100%</b> 채우기 (시간 + 처치)';
    dom.twoPBuilderHint.innerHTML =
      `<b>🏰 ${labels.left} 타워디펜스 (좌측 보드)</b>: <b>WASD</b> 칸 이동 · <b>Space</b> 건설 · <b>1~4 / Q E</b> 타워 선택 · <b>F / 좌Shift</b> ☄️ 메테오 · 좌측 보드 마우스 클릭`;
  } else if (isTyping) {
    dom.builderCardTitle.textContent = '⌨️ 타자게임';
    dom.builderCardTag.textContent = '타자 · 공백 채우기';
    dom.builderCardDesc.innerHTML = '상단 5줄 <b>2~4어절 한글 단어</b>를 입력해 아래 빈칸을 메워 줄을 완성하면 <b>상대 보드에 벽돌이 추가</b>됩니다!';
    dom.builderCardPerks.innerHTML =
      '<li>단어의 블록 개수·위치대로 낙하해 <b>아래 빈칸을 채움</b></li>' +
      '<li><b>입력할 때마다 상단 5줄 단어 전체 리셋</b> (연속 암기 너프)</li>' +
      '<li>1~4줄 완성 시 비행슈팅(1배 체력)에 디버프 &amp; 벽돌 투하!</li>';
    dom.winSummaryBuilder.innerHTML =
      '⌨️ <b>쌓아쌓아(타자게임) 승</b>: 단어를 입력해 줄을 완성하고 상대 벽돌 전선을 <b>15줄(붉은 선)</b>까지 밀기';
    dom.twoPBuilderHint.innerHTML =
      `<b>⌨️ ${labels.left} 타자게임 (좌측 보드)</b>: <b>입력창에 상단 단어 타이핑</b> 후 <b>Enter / Space</b> (입력마다 5줄 리셋)`;
  } else {
    dom.builderCardTitle.textContent = '🟢 테트리스';
    dom.builderCardTag.textContent = '쌓기 · 전선 압박';
    dom.builderCardDesc.innerHTML = '블록(<b>2칸 블록 포함</b>)으로 줄을 완성할 때마다 <b>상대 보드에 벽돌 줄이 추가</b>됩니다!';
    dom.builderCardPerks.innerHTML =
      '<li><b>5종 시간제한 디버프</b>: 철벽(2타)·감속·암흑·축소</li>' +
      '<li>4줄 완성 시 강화 철갑 줄 + 강력한 특수 공격</li>' +
      '<li>연속 완성(CHAIN) 시 적 보드 구멍 자동 수복</li>';
    dom.winSummaryBuilder.innerHTML =
      '🟢 <b>쌓아쌓아(테트리스) 승</b>: 줄을 완성해 상대 벽돌 전선을 <b>15줄(붉은 선)</b>까지 밀기';
    dom.twoPBuilderHint.innerHTML =
      `<b>🟢 ${labels.left} 테트리스 (좌측 보드)</b>: <b>A / D</b> 이동 · <b>W / E</b> 시계회전 · <b>Q</b> 반시계 · <b>S</b> 드롭 · <b>Space</b> 하드드롭 · <b>좌Shift / C</b> 홀드`;
  }

  // Update Attacker Faction Card dynamically for Breakout / Raiden Shooter / Anipang
  const cardTheme = isShooter ? 'shooter-card' : (isAnipang ? 'anipang-card' : 'pit-card');
  dom.pickAttacker.className = `faction-card ${cardTheme}${selectedSide === 'attacker' ? ' selected' : ''}`;
  if (isShooter) {
    dom.attackerCardTitle.textContent = '✈️ 비행슈팅';
    dom.attackerCardTag.textContent = isTyping ? '라이덴 · 1배속/1배 체력' : '라이덴 · 1배속/4배 체력';
    dom.attackerCardDesc.innerHTML = isTyping
      ? '전투기로 <b>1배속</b> 탄막을 쏴 균형 요새(<b>1배 체력</b>) <b>Complete 벽돌을 0개</b>로 격파하면 승리!'
      : '전투기로 <b>1배속</b> 탄막을 쏴 강화 요새(<b>4배 체력</b>) <b>Complete 벽돌을 0개</b>로 격파하면 승리!';
    dom.attackerCardPerks.innerHTML =
      '<li><b>색이 바뀌는 무기 크리스탈</b>: 🔴발칸 · 🔵레이저 · 🟣유도 플라즈마</li>' +
      '<li><b>🚀 호밍 미사일</b> 장착 &amp; 적 포대 탄막 회피 전투</li>' +
      '<li><b>💣 메가 폭탄</b>: 전 화면 적 탄막 소거 + 광역 폭격!</li>';
    dom.twoPAttackerHint.innerHTML =
      `<b>✈️ ${labels.right} 비행슈팅 (우측 보드)</b>: <b>↑↓←→</b> 또는 <b>우측 보드 마우스</b> 4방향 비행 · <b>${isTyping ? '우Shift / 클릭' : 'Enter / 우Shift / 클릭'}</b> 💣 메가 폭탄!`;
  } else if (isAnipang && isTd) {
    dom.attackerCardTitle.textContent = '🐾 애니팡';
    dom.attackerCardTag.textContent = '매치3 · 몬스터 소환';
    dom.attackerCardDesc.innerHTML = '동물을 3매치하면 그 동물의 <b>소환 건물</b>이 생겨 <b>몬스터</b>가 적 기지로 쳐들어갑니다!';
    dom.attackerCardPerks.innerHTML =
      '<li><b>5종 몬스터</b>: 🐰빠름 · 🐥떼 · 🐻탱커 · 🐸둔화 면역 · 🐱회피</li>' +
      '<li><b>같은 건물 3개 일렬 → +1 합체</b> · 클릭으로 건물 자리 바꾸기</li>' +
      '<li><b>🌟 피버 러시</b>: 건물 즉시 출격 + 몬스터 가속·보호막!</li>';
    dom.twoPAttackerHint.innerHTML =
      `<b>🐾 ${labels.right} 애니팡 (우측 보드)</b>: <b>우측 보드 마우스 드래그/클릭</b> 또는 <b>↑↓←→ + Enter</b> 스왑 · <b>우Shift</b> 🌟 피버 러시 · 건물 클릭 = 자리 바꾸기`;
  } else if (isAnipang) {
    dom.attackerCardTitle.textContent = '🐾 애니팡';
    dom.attackerCardTag.textContent = '매치3 · 다회타격 별탄';
    dom.attackerCardDesc.innerHTML = '하단 동물 블록 3매치로 별탄을 쏴 <b>여러 번 맞춰야 부서지는 벽돌을 0개</b>로 격파하면 승리!';
    dom.attackerCardPerks.innerHTML =
      '<li><b>드래그/클릭 3매치</b>: 🐰토끼·🐥병아리·🐻곰·🐸개구리·🐱고양이</li>' +
      '<li><b>4매치 ✨줄무늬 팡</b> · <b>5/L/T매치 🌈무지개 팡</b> 연쇄 폭발!</li>' +
      '<li><b>🌟 피버 버스트</b>: 빙결 해제 + 무지개 별 20연타!</li>';
    dom.twoPAttackerHint.innerHTML =
      `<b>🐾 ${labels.right} 애니팡 (우측 보드)</b>: <b>우측 보드 마우스 드래그/클릭</b> 또는 <b>↑↓←→ + Enter</b> 스왑 · <b>우Shift</b> 🌟 피버!`;
  } else {
    dom.attackerCardTitle.textContent = '🔥 벽돌깨기';
    dom.attackerCardTag.textContent = '파괴 · 구멍 침투';
    dom.attackerCardDesc.innerHTML = '고속 패들과 마법 공으로 구멍에 침투해 <b>Complete 벽돌을 0개</b>로 만들면 승리!';
    dom.attackerCardPerks.innerHTML =
      '<li><b>6종 드롭 아이템</b>: 막대확장·멀티볼·가속·관통·방벽·레이저</li>' +
      '<li>XP 보석 수집 → 화염/번개/분열/유령 속성</li>' +
      '<li>2속성 합체 <b>10종 FUSION 슈퍼볼</b> 발사</li>';
    dom.twoPAttackerHint.innerHTML =
      `<b>🔥 ${labels.right} 벽돌깨기 (우측 보드)</b>: <b>← / →</b> 또는 <b>우측 보드 마우스</b> 이동 · <b>↑ / Enter / 우Shift / 클릭</b> 퓨전 발사!`;
  }

  dom.btnStartGame.classList.toggle('pit-mode', !is2P && selectedSide === 'attacker');
  dom.diffBtns.forEach((b) => b.classList.toggle('selected', b.dataset.diff === selectedDiff));
  applyCabinetThemes();
}

// ① 내 진영 / ② 상대 진영 선택 버튼 (상대 목록에는 맞붙을 수 있는 진영만 표시)
function makeFactionPick(id, selected, onPick) {
  const f = FACTIONS[id];
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `faction-pick${selected ? ' selected' : ''}`;
  btn.setAttribute('role', 'radio');
  btn.setAttribute('aria-checked', selected ? 'true' : 'false');
  btn.style.setProperty('--fp-color', FACTION_COLORS[id]);
  btn.innerHTML = `<span class="fp-icon">${f.iconHtml || f.icon}</span><span class="fp-name">${f.name}</span><span class="fp-role">${f.tag}</span>`;
  btn.addEventListener('click', onPick);
  return btn;
}

// 한글 마지막 글자의 받침 여부 (조사 '와/과' 선택용)
function hasBatchim(word) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code <= 11171 && code % 28 !== 0;
}

function renderFactionPickers() {
  dom.myFactionGrid.innerHTML = '';
  for (const id of FACTION_ORDER) {
    dom.myFactionGrid.appendChild(makeFactionPick(id, id === myFaction, () => selectMyFaction(id)));
  }
  dom.oppFactionGrid.innerHTML = '';
  const opps = VALID_OPPONENTS[myFaction];
  for (const id of opps) {
    dom.oppFactionGrid.appendChild(makeFactionPick(id, id === oppFaction, () => selectOppFaction(id)));
  }
  const myName = FACTIONS[myFaction].name;
  dom.oppNote.textContent = `${FACTIONS[myFaction].icon} ${myName}${hasBatchim(myName) ? '과' : '와'} 맞붙을 수 있는 진영 ${opps.length}개`;
}

function selectMyFaction(id) {
  const prevMatchup = matchup;
  myFaction = id;
  applyFactionSelection();
  updateTitleSelectionUI();
  if (matchup !== prevMatchup) resetPreviewEngine();
}

function selectOppFaction(id) {
  const prevMatchup = matchup;
  oppFaction = id;
  applyFactionSelection();
  updateTitleSelectionUI();
  if (matchup !== prevMatchup) resetPreviewEngine();
}

dom.tabMode1P.addEventListener('click', () => { playMode = '1p'; updateTitleSelectionUI(); });
dom.tabMode2P.addEventListener('click', () => { playMode = '2p'; updateTitleSelectionUI(); });
dom.diffBtns.forEach((btn) => btn.addEventListener('click', () => { selectedDiff = btn.dataset.diff; updateTitleSelectionUI(); }));

dom.btnStartGame.addEventListener('click', startNewMatch);
dom.btnPause.addEventListener('click', togglePause);
dom.btnResume.addEventListener('click', togglePause);
dom.btnPauseMenu.addEventListener('click', openTitleMenu);
dom.btnMenu.addEventListener('click', openTitleMenu);
dom.btnRestart.addEventListener('click', () => { if (!inMenu) startNewMatch(); });
dom.btnPlayAgain.addEventListener('click', startNewMatch);
dom.btnSwitchSide.addEventListener('click', () => {
  if (playMode === '2p') openTitleMenu();
  else {
    [myFaction, oppFaction] = [oppFaction, myFaction];
    applyFactionSelection();
    updateTitleSelectionUI();
    startNewMatch();
  }
});
dom.btnMute.addEventListener('click', () => {
  audio.setMuted(!audio.muted);
  dom.btnMute.textContent = audio.muted ? '🔇 음소거' : '🔊 소리';
});
dom.fusionBtn.addEventListener('click', () => {
  audio.unlock();
  if (!autoPlay && engine && engine.status === 'playing' && getAttackerSide() === 'breakout' && (playMode === '2p' || selectedSide === 'attacker')) {
    engine.triggerFusion();
  }
});
dom.bombBtn.addEventListener('click', () => {
  audio.unlock();
  if (!autoPlay && engine && engine.status === 'playing' && getAttackerSide() === 'shooter' && (playMode === '2p' || selectedSide === 'attacker')) {
    engine.triggerBomb();
  }
});
dom.feverBtn.addEventListener('click', () => {
  audio.unlock();
  if (!autoPlay && engine && engine.status === 'playing' && getAttackerSide() === 'anipang' && (playMode === '2p' || selectedSide === 'attacker')) {
    engine.triggerAnipangFever();
  }
});

dom.btnAuto.addEventListener('click', toggleAutoPlay);
dom.btnSpeed.addEventListener('click', () => {
  if (!autoPlay) return;
  spectateSpeed = SPECTATE_SPEEDS[(SPECTATE_SPEEDS.indexOf(spectateSpeed) + 1) % SPECTATE_SPEEDS.length];
  syncAutoPlayUi();
});

dom.meteorBtn.addEventListener('click', () => {
  audio.unlock();
  if (!autoPlay && engine && engine.status === 'playing' && isHumanTdPlayer()) engine.triggerMeteor();
});

// --- Typing Input (한글 IME 조합 안전 처리) ---
function doSubmitTyping() {
  pendingTypingSubmit = false;
  if (autoPlay || inMenu || !engine || engine.status !== 'playing' || engine.builderSide !== 'typing') return;
  const val = dom.typingInput.value.trim();
  if (!val) {
    dom.typingInput.value = '';
    engine.typingDraft = '';
    return;
  }
  const ok = engine.submitTypingWord(val);
  if (!ok) {
    dom.typingInput.classList.remove('miss');
    void dom.typingInput.offsetWidth;
    dom.typingInput.classList.add('miss');
  } else {
    dom.typingInput.classList.remove('miss');
  }
  dom.typingInput.value = '';
  engine.typingDraft = '';
}

dom.typingInput.addEventListener('compositionstart', () => {
  isImeComposing = true;
});

dom.typingInput.addEventListener('compositionend', () => {
  isImeComposing = false;
  if (engine && engine.builderSide === 'typing') {
    engine.typingDraft = dom.typingInput.value.trim();
  }
  if (pendingTypingSubmit) doSubmitTyping();
});

dom.typingInput.addEventListener('input', () => {
  if (engine && engine.builderSide === 'typing') {
    engine.typingDraft = dom.typingInput.value.trim();
  }
  dom.typingInput.classList.remove('miss');
});

dom.typingInput.addEventListener('keydown', (e) => {
  audio.unlock();
  if (e.code === 'Escape') {
    e.preventDefault();
    dom.typingInput.blur();
    togglePause();
    return;
  }
  // 2인용일 때 우측 비행슈팅 키 조작(방향키 + 우Shift)을 가로채지 않고 그대로 전달
  if (playMode === '2p' && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftRight'].includes(e.code)) {
    e.preventDefault();
    const firstPress = !keys[e.code];
    keys[e.code] = true;
    if (e.code === 'ShiftRight' && firstPress && engine && engine.status === 'playing') {
      engine.triggerBomb();
    } else if (e.code !== 'ShiftRight') {
      pointerTarget = null;
    }
    return;
  }
  if (e.key === 'Enter' || e.code === 'Enter' || e.code === 'Space' || e.key === ' ') {
    e.preventDefault();
    if (e.isComposing || isImeComposing) {
      pendingTypingSubmit = true;
      setTimeout(() => { if (pendingTypingSubmit) doSubmitTyping(); }, 25);
    } else {
      doSubmitTyping();
    }
  }
});

dom.typingSubmitBtn.addEventListener('click', () => {
  audio.unlock();
  doSubmitTyping();
  dom.typingInput.focus();
});

// --- Keyboard & Pointer Inputs ---
window.addEventListener('keydown', (e) => {
  if (document.activeElement === dom.typingInput) {
    // 숨겨진 입력창에 포커스가 남아 있으면 키 입력을 막지 않도록 해제
    if (dom.typingInputWrap.style.display === 'none') dom.typingInput.blur();
    else return;
  }
  audio.unlock();
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) e.preventDefault();
  if (e.code === 'KeyP' || e.code === 'Escape') { togglePause(); return; }
  if (e.code === 'KeyM') { audio.setMuted(!audio.muted); dom.btnMute.textContent = audio.muted ? '🔇 음소거' : '🔊 소리'; return; }
  if (e.code === 'KeyR' && !inMenu) { startNewMatch(); return; }
  if (e.code === 'KeyO' && !inMenu) { toggleAutoPlay(); return; }
  if (inMenu || !engine || engine.status !== 'playing' || autoPlay) return;

  const firstPress = !keys[e.code];
  keys[e.code] = true;
  if (!firstPress) return;

  const bldSide = getBuilderSide();
  const atkSide = getAttackerSide();

  if (playMode === '2p') {
    // 좌측 Builder (Tetris / TowerDefense; Typing uses input box)
    if (bldSide === 'towerdefense') {
      handleTdKey(e.code, true);
    } else if (bldSide === 'tetris') {
      if (e.code === 'KeyA') { engine.movePiece(-1); dasDir = -1; dasTimer = 0.14; arrTimer = 0; }
      else if (e.code === 'KeyD') { engine.movePiece(1); dasDir = 1; dasTimer = 0.14; arrTimer = 0; }
      else if (e.code === 'KeyW' || e.code === 'KeyE') engine.rotatePiece(1);
      else if (e.code === 'KeyQ') engine.rotatePiece(-1);
      else if (e.code === 'KeyS') { engine.softDropStep(); softDropTimer = 0.045; }
      else if (e.code === 'Space') engine.hardDrop();
      else if (e.code === 'KeyC' || e.code === 'ShiftLeft') engine.holdActivePiece();
    }

    // 2P Attacker controls (Breakout / Shooter / Anipang)
    if (atkSide === 'breakout') {
      if (e.code === 'ArrowUp' || e.code === 'Enter' || e.code === 'ShiftRight') engine.triggerFusion();
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') pointerTarget = null;
    } else if (atkSide === 'shooter') {
      if (e.code === 'Enter' || e.code === 'ShiftRight') engine.triggerBomb();
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) pointerTarget = null;
    } else {
      if (e.code === 'ArrowLeft') engine.moveAnipangCursor(-1, 0);
      else if (e.code === 'ArrowRight') engine.moveAnipangCursor(1, 0);
      else if (e.code === 'ArrowUp') engine.moveAnipangCursor(0, -1);
      else if (e.code === 'ArrowDown') engine.moveAnipangCursor(0, 1);
      else if (e.code === 'Enter') engine.pressAnipangAction();
      else if (e.code === 'ShiftRight') engine.triggerAnipangFever();
    }
  } else if (selectedSide === 'tetris') {
    if (bldSide === 'towerdefense') {
      handleTdKey(e.code, false);
    } else if (bldSide === 'tetris') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { engine.movePiece(-1); dasDir = -1; dasTimer = 0.14; arrTimer = 0; }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { engine.movePiece(1); dasDir = 1; dasTimer = 0.14; arrTimer = 0; }
      else if (e.code === 'ArrowUp' || e.code === 'KeyX' || e.code === 'KeyW') engine.rotatePiece(1);
      else if (e.code === 'KeyZ' || e.code === 'KeyQ') engine.rotatePiece(-1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { engine.softDropStep(); softDropTimer = 0.045; }
      else if (e.code === 'Space') engine.hardDrop();
      else if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') engine.holdActivePiece();
    }
  } else {
    // 1P Attacker (Breakout / Raiden Shooter / Anipang)
    if (atkSide === 'breakout') {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp') engine.triggerFusion();
    } else if (atkSide === 'shooter') {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyX') engine.triggerBomb();
    } else {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') engine.moveAnipangCursor(-1, 0);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') engine.moveAnipangCursor(1, 0);
      else if (e.code === 'ArrowUp' || e.code === 'KeyW') engine.moveAnipangCursor(0, -1);
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') engine.moveAnipangCursor(0, 1);
      else if (e.code === 'Space' || e.code === 'Enter') engine.pressAnipangAction();
      else if (e.code === 'KeyF' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') engine.triggerAnipangFever();
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)) {
      pointerTarget = null;
    }
  }
});

// 타워디펜스 키 입력: 2P(왼손)에서는 WASD만, 1P에서는 방향키도 사용
function handleTdKey(code, leftHandOnly) {
  if (!engine.td) return;
  if (code === 'KeyA' || (!leftHandOnly && code === 'ArrowLeft')) engine.moveTdCursor(-1, 0);
  else if (code === 'KeyD' || (!leftHandOnly && code === 'ArrowRight')) engine.moveTdCursor(1, 0);
  else if (code === 'KeyW' || (!leftHandOnly && code === 'ArrowUp')) engine.moveTdCursor(0, -1);
  else if (code === 'KeyS' || (!leftHandOnly && code === 'ArrowDown')) engine.moveTdCursor(0, 1);
  else if (code === 'Space' || (!leftHandOnly && code === 'Enter')) engine.tdActionAtCursor();
  else if (code === 'KeyQ') engine.cycleTowerType(-1);
  else if (code === 'KeyE') engine.cycleTowerType(1);
  else if (/^Digit[1-4]$/.test(code)) engine.selectTowerType(TD_TOWER_TYPES[Number(code.slice(5)) - 1]);
  else if (code === 'KeyF' || code === 'ShiftLeft' || (!leftHandOnly && code === 'ShiftRight')) engine.triggerMeteor();
  else return;
  // 키보드를 쓰기 시작하면 마우스 호버 미리보기는 숨김
  engine.td.hover = null;
}

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (playMode === '2p') {
    if (e.code === 'KeyA' && dasDir === -1) { dasDir = keys['KeyD'] ? 1 : 0; dasTimer = 0.14; }
    if (e.code === 'KeyD' && dasDir === 1) { dasDir = keys['KeyA'] ? -1 : 0; dasTimer = 0.14; }
  } else {
    if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && dasDir === -1) { dasDir = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0; dasTimer = 0.14; }
    if ((e.code === 'ArrowRight' || e.code === 'KeyD') && dasDir === 1) { dasDir = (keys['ArrowLeft'] || keys['KeyA']) ? -1 : 0; dasTimer = 0.14; }
  }
});

function isPlayerAttackerCanvas(cv) {
  return (playMode === '1p' && selectedSide === 'attacker' && cv === dom.leftCanvas) ||
    (playMode === '2p' && cv === dom.rightCanvas);
}

function getBoardCoords(canvasEl, clientX, clientY) {
  const rect = canvasEl.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(COLS, ((clientX - rect.left) / rect.width) * COLS)),
    y: Math.max(0, Math.min(ROWS, ((clientY - rect.top) / rect.height) * ROWS)),
  };
}

function isPlayerTdCanvas(cv) {
  return isHumanTdPlayer() && cv === dom.leftCanvas;
}

function handlePointerMove(canvasEl, clientX, clientY) {
  if (inMenu || !engine || engine.status !== 'playing' || autoPlay) return;
  if (isPlayerTdCanvas(canvasEl)) {
    const pt = getBoardCoords(canvasEl, clientX, clientY);
    engine.tdPointerMove(pt.x, pt.y);
    return;
  }
  if (!isPlayerAttackerCanvas(canvasEl)) return;
  const pt = getBoardCoords(canvasEl, clientX, clientY);
  if (getAttackerSide() === 'anipang') {
    if (anipangDragStart && !anipangDragStart.swapped) {
      const dx = pt.x - anipangDragStart.bx;
      const dy = pt.y - anipangDragStart.by;
      if (Math.hypot(dx, dy) >= 0.48) {
        const dc = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
        const dr = Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0;
        anipangDragStart.swapped = true;
        engine.anipangSelected = null;
        engine.tryAnipangSwap(anipangDragStart.r, anipangDragStart.c, anipangDragStart.r + dr, anipangDragStart.c + dc);
      }
    }
    return;
  }
  pointerTarget = pt;
}

function handlePointerDown(canvasEl, clientX, clientY) {
  audio.unlock();
  if (!inMenu && engine && engine.status === 'playing' && canvasEl === dom.leftCanvas && isHumanTypingPlayer()) {
    setTimeout(() => { dom.typingInput.focus(); }, 10);
  }
  if (inMenu || !engine || engine.status !== 'playing' || autoPlay) return;
  if (isPlayerTdCanvas(canvasEl)) {
    const pt = getBoardCoords(canvasEl, clientX, clientY);
    engine.tdPointerDown(pt.x, pt.y);
    return;
  }
  if (!isPlayerAttackerCanvas(canvasEl)) return;
  const pt = getBoardCoords(canvasEl, clientX, clientY);
  const atkSide = getAttackerSide();
  if (atkSide === 'anipang') {
    // Clicking the Fever Ribbon (y = 14.3 .. 15.5) fires Fever Burst when ready!
    if (pt.y >= 14.3 && pt.y < 15.5 && engine.anipangFever >= 100) {
      engine.triggerAnipangFever();
      return;
    }
    // 타워디펜스 대전: 상단 소환 건물 슬롯 클릭 = 선택 / 자리 바꾸기
    if (isTdMatch()) {
      const slot = engine.boardToSummonSlot(pt.x, pt.y);
      if (slot) { engine.clickSummonSlot(slot.r, slot.c); return; }
    }
    const cell = engine.boardToAnipangCell(pt.x, pt.y);
    if (cell) {
      anipangDragStart = { r: cell.r, c: cell.c, bx: pt.x, by: pt.y, swapped: false };
      engine.selectOrSwapAnipang(cell.c, cell.r);
    }
    return;
  }
  pointerTarget = pt;
  if (atkSide === 'shooter') engine.triggerBomb();
  else engine.triggerFusion();
}

// Pointer Events로 마우스·터치·펜 입력을 통합 처리
// (touchstart + 호환 mousedown이 함께 들어와 탭 한 번이 두 번 처리되던 문제 방지)
window.addEventListener('pointerup', () => { anipangDragStart = null; });
window.addEventListener('pointercancel', () => { anipangDragStart = null; });

[dom.leftCanvas, dom.rightCanvas].forEach((cv) => {
  cv.addEventListener('pointermove', (e) => handlePointerMove(cv, e.clientX, e.clientY));
  cv.addEventListener('pointerleave', () => { if (engine && engine.td) engine.td.hover = null; });
  cv.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType !== 'mouse') {
      // 터치 드래그가 캔버스 밖으로 나가도 pointermove를 계속 받도록 캡처
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* noop */ }
    }
    handlePointerDown(cv, e.clientX, e.clientY);
  });
});

function handleContinuousInput(dt) {
  if (!engine || engine.status !== 'playing') return;

  const bldSide = getBuilderSide();
  const atkSide = getAttackerSide();

  // Tetris continuous input (타자게임일 때는 입력창만 사용)
  if (bldSide === 'tetris' && (playMode === '2p' || selectedSide === 'tetris')) {
    if (dasDir !== 0) {
      dasTimer -= dt;
      if (dasTimer <= 0) {
        arrTimer -= dt;
        if (arrTimer <= 0) { engine.movePiece(dasDir); arrTimer = 0.036; }
      }
    }
    const softHeld = playMode === '2p' ? keys['KeyS'] : (keys['ArrowDown'] || keys['KeyS']);
    if (softHeld) {
      softDropTimer -= dt;
      if (softDropTimer <= 0) { engine.softDropStep(); softDropTimer = 0.04; }
    }
  }

  // Attacker continuous input (Breakout paddle OR Raiden 4-way fighter)
  if (playMode === '2p' || selectedSide === 'attacker') {
    if (atkSide === 'breakout') {
      let dir = 0;
      if (playMode === '2p') {
        if (keys['ArrowLeft']) dir -= 1;
        if (keys['ArrowRight']) dir += 1;
      } else {
        if (keys['ArrowLeft'] || keys['KeyA']) dir -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) dir += 1;
      }
      if (dir !== 0) { pointerTarget = null; engine.movePaddleByDir(dir, dt, 26.0); }
      else if (pointerTarget !== null) engine.setPaddleTargetX(pointerTarget.x, dt, 55.0);
    } else if (atkSide === 'shooter') {
      let dx = 0, dy = 0;
      if (playMode === '2p') {
        if (keys['ArrowLeft']) dx -= 1;
        if (keys['ArrowRight']) dx += 1;
        if (keys['ArrowUp']) dy -= 1;
        if (keys['ArrowDown']) dy += 1;
      } else {
        if (keys['ArrowLeft'] || keys['KeyA']) dx -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) dx += 1;
        if (keys['ArrowUp'] || keys['KeyW']) dy -= 1;
        if (keys['ArrowDown'] || keys['KeyS']) dy += 1;
      }
      if (dx !== 0 || dy !== 0) { pointerTarget = null; engine.moveFighterByDir(dx, dy, dt, 15.5); }
      else if (pointerTarget !== null) engine.setFighterTarget(pointerTarget.x, pointerTarget.y, dt, 34.0);
    }
  }
}

// --- HUD Sync ---
let lastHoldRendered = null;
let lastNextKey = '';
let lastFxKey = '';
let lastFeedKey = '';

function syncHud() {
  if (!engine) return;
  const stats = engine.getCompleteStats();
  const bldSide = getBuilderSide();
  const atkSide = getAttackerSide();
  const isTyping = bldSide === 'typing';
  const isShooter = atkSide === 'shooter';
  const isAnipang = atkSide === 'anipang';

  dom.timerDisplay.textContent = formatTime(engine.time);
  if (engine.suddenDeathLevel > 0) {
    dom.sdBadge.classList.add('active');
    dom.sdBadge.textContent = `가속 x${engine.getSpeedMultiplier().toFixed(2)}`;
  } else dom.sdBadge.classList.remove('active');

  const isTd = !!engine.td;
  if (isTd) {
    const g = Math.max(0, Math.min(100, engine.td.gauge));
    dom.frontHeightText.textContent = `${Math.floor(g)}% · 기지 ${Math.ceil(engine.td.baseHp)}/${engine.td.baseMaxHp}`;
    dom.tugBarFill.style.width = `${g}%`;
    dom.tugMarker.style.left = `calc(${g}% - 1.5px)`;
    dom.bricksCountVal.textContent = `${Math.ceil(engine.td.baseHp)}`;
    dom.secondaryCountVal.textContent = `${engine.countBuildings()}`;
  } else {
    dom.frontHeightText.textContent = `${stats.height} / ${WIN_HEIGHT}줄`;
    const pct = Math.max(0, Math.min(100, (stats.height / WIN_HEIGHT) * 100));
    dom.tugBarFill.style.width = `${pct}%`;
    dom.tugMarker.style.left = `calc(${pct}% - 1.5px)`;
    dom.bricksCountVal.textContent = `${stats.count}`;
    dom.secondaryCountVal.textContent = isShooter
      ? `${engine.fighter.bombs}`
      : (isAnipang ? `${Math.floor(engine.anipangFever)}%` : `${engine.balls.length}`);
  }

  // Active Buffs/Debuffs strip
  const activeFx = engine.getActiveEffectsList();
  const fxKey = activeFx.map((f) => `${f.id}:${f.time.toFixed(1)}`).join('|');
  if (fxKey !== lastFxKey) {
    lastFxKey = fxKey;
    dom.activeEffectsBar.innerHTML = activeFx
      .map((f) => `<span class="fx-pill ${f.kind}" style="border-color:${f.color}">${f.icon} ${f.name} ${f.time.toFixed(1)}s</span>`)
      .join('');
  }

  // Live Cross-Board Action Feed
  const feedKey = engine.actionFeed.map((a) => `${a.time.toFixed(2)}:${a.text}`).join('|');
  if (feedKey !== lastFeedKey) {
    lastFeedKey = feedKey;
    dom.actionFeed.innerHTML = engine.actionFeed
      .map((a) => `<div class="feed-item" style="border-left-color:${a.color}">${a.text}</div>`)
      .join('');
  }

  // Tower Defense HUD
  if (isTd && isHumanTdPlayer()) {
    const td = engine.td;
    dom.tdGoldText.textContent = `💰 ${Math.floor(td.gold)}G`;
    dom.tdTowerBtns.querySelectorAll('.td-tower-btn').forEach((btn) => {
      const type = btn.dataset.type;
      btn.classList.toggle('selected', td.selectedType === type);
      btn.classList.toggle('poor', td.gold < TD_TOWER_INFO[type].cost);
    });
    dom.tdKillsVal.textContent = `${td.kills}마리 · ${td.towerMerges}회`;
    const keyLabel = playMode === '2p' ? 'F/좌Shift' : 'Shift/F';
    if (td.meteor >= 100) {
      dom.meteorBtn.disabled = false;
      dom.meteorBtn.classList.add('ready');
      dom.meteorBtn.textContent = `☄️ 메테오 낙하! (${keyLabel})`;
    } else {
      dom.meteorBtn.disabled = true;
      dom.meteorBtn.classList.remove('ready');
      dom.meteorBtn.textContent = `☄️ 메테오 충전 중 (${Math.floor(td.meteor)}%)`;
      dom.meteorBtn.style.setProperty('--meteor', `${Math.floor(td.meteor)}%`);
    }
  }

  // Tetris HUD
  if (bldSide === 'tetris' && (playMode === '2p' || selectedSide === 'tetris')) {
    dom.linesTotalText.textContent = `${engine.tetrisLinesTotal}줄 완성`;
    dom.chainDisplay.textContent = engine.tetrisChain > 0 ? `${engine.tetrisChain} CHAIN!` : '0 CHAIN';
    if (engine.holdPiece !== lastHoldRendered) {
      lastHoldRendered = engine.holdPiece;
      renderer.renderMiniPiece(holdCtx, engine.holdPiece, dom.holdCanvas.width, dom.holdCanvas.height);
    }
    const nextKey = engine.nextQueue.slice(0, 3).join(',');
    if (nextKey !== lastNextKey) {
      lastNextKey = nextKey;
      for (let i = 0; i < 3; i++) {
        renderer.renderMiniPiece(nextCtxs[i], engine.nextQueue[i], dom.nextCanvases[i].width, dom.nextCanvases[i].height);
      }
    }
  }

  // Typing Game HUD
  if (isTyping && (playMode === '2p' || selectedSide === 'tetris')) {
    dom.typingLinesText.textContent = `${engine.tetrisLinesTotal}줄 완성`;
    dom.typingWordsVal.textContent = `${engine.typingWordsTyped}개`;
    const cpm = engine.time >= 1 ? Math.round((engine.typingCharsTyped * 2.5 / engine.time) * 60) : 0;
    dom.typingCpmVal.textContent = `${cpm}타/분`;
    dom.typingChainDisplay.textContent = engine.tetrisChain > 0 ? `${engine.tetrisChain} CHAIN!` : '0 CHAIN';
  }

  // Breakout HUD
  if (atkSide === 'breakout' && (playMode === '2p' || selectedSide === 'attacker')) {
    dom.xpText.textContent = `XP ${engine.xp}/${engine.xpMax}`;
    dom.xpFill.style.width = `${Math.min(100, (engine.xp / engine.xpMax) * 100)}%`;
    [dom.elemSlot0, dom.elemSlot1].forEach((elDom, idx) => {
      const el = engine.elementSlots[idx];
      if (el) {
        const info = ELEMENT_INFO[el];
        elDom.classList.add('filled');
        elDom.style.borderColor = info.color;
        elDom.style.background = `radial-gradient(circle, ${info.color}33 0%, #16131a 100%)`;
        elDom.innerHTML = `<span style="font-size:16px">${info.icon}</span><span>${info.name}</span>`;
      } else {
        elDom.classList.remove('filled');
        elDom.style.borderColor = '#473943';
        elDom.style.background = '#121016';
        elDom.textContent = `슬롯 ${idx + 1}`;
      }
    });
    if (engine.elementSlots.length >= 2) {
      const recipe = getFusionRecipe(engine.elementSlots[0], engine.elementSlots[1]);
      const keyLabel = playMode === '2p' ? '↑/Enter' : 'SPACE';
      dom.fusionBtn.disabled = false;
      dom.fusionBtn.classList.add('ready');
      dom.fusionBtn.textContent = `⚡ ${recipe.name}! (${keyLabel})`;
    } else {
      dom.fusionBtn.disabled = true;
      dom.fusionBtn.classList.remove('ready');
      dom.fusionBtn.textContent = '보석을 모아 퓨전 충전';
    }
  }

  // Raiden Shooter HUD
  if (isShooter && (playMode === '2p' || selectedSide === 'attacker')) {
    const f = engine.fighter;
    const wInfo = RAIDEN_WEAPON_INFO[f.weapon];
    dom.bombCountText.textContent = `폭탄 ${f.bombs}개`;
    dom.shooterWeaponName.textContent = `${wInfo.icon} ${wInfo.name}`;
    dom.shooterWeaponName.style.color = wInfo.color;
    dom.shooterWeaponLv.textContent = `Lv.${f.weaponLv}`;
    dom.shooterMissileLv.textContent = f.missileLv > 0 ? `Lv.${f.missileLv}` : '미장착';
    const keyLabel = playMode === '2p' ? (isTyping ? '우Shift' : 'Enter') : 'SPACE';
    if (f.bombs > 0) {
      dom.bombBtn.disabled = false;
      dom.bombBtn.classList.add('ready');
      dom.bombBtn.textContent = `💣 메가 폭탄 발사! (${keyLabel})`;
    } else {
      dom.bombBtn.disabled = true;
      dom.bombBtn.classList.remove('ready');
      dom.bombBtn.textContent = '폭탄 없음 (B 아이템 획득)';
    }
  }

  // Anipang HUD
  if (isAnipang && (playMode === '2p' || selectedSide === 'attacker')) {
    const fv = Math.floor(engine.anipangFever);
    dom.anipangFeverText.textContent = `FEVER ${fv}%`;
    dom.anipangFeverFill.style.width = `${Math.min(100, fv)}%`;
    dom.anipangComboVal.textContent = engine.anipangCombo > 0 ? `${engine.anipangCombo} COMBO!` : `최고 ${engine.anipangMaxCombo} COMBO`;
    const keyLabel = playMode === '2p' ? '우Shift' : 'Shift/F';
    if (engine.anipangFever >= 100) {
      dom.feverBtn.disabled = false;
      dom.feverBtn.classList.add('ready');
      dom.feverBtn.textContent = isTd ? `🌟 피버 러시 출격! (${keyLabel})` : `🌟 피버 팡 발사! (${keyLabel})`;
    } else {
      dom.feverBtn.disabled = true;
      dom.feverBtn.classList.remove('ready');
      dom.feverBtn.textContent = `동물을 맞춰 피버 충전 (${fv}%)`;
    }
  }

  // 1P Bot mini stats
  if (playMode === '1p' && isTd) {
    if (selectedSide === 'tetris') {
      dom.botStatLeft.textContent = `건물: ${engine.countBuildings()}개 · 소환 ${engine.monstersSpawned}`;
      dom.botStatRight.textContent = `피버 러시: ${engine.anipangFeversUsed}회`;
    } else {
      dom.botStatLeft.textContent = `타워: ${engine.td.towersBuilt}개 · 💰${Math.floor(engine.td.gold)}G`;
      dom.botStatRight.textContent = `처치: ${engine.td.kills}마리`;
    }
  } else if (playMode === '1p') {
    if (selectedSide === 'tetris') {
      dom.botStatLeft.textContent = `파괴: ${engine.bricksBrokenTotal}개`;
      dom.botStatRight.textContent = isShooter
        ? `폭탄: ${engine.bombsUsed}회`
        : (isAnipang ? `피버: ${engine.anipangFeversUsed}회` : `퓨전: ${engine.fusionsUsed}회`);
    } else {
      dom.botStatLeft.textContent = isTyping
        ? `단어: ${engine.typingWordsTyped}개 · ${engine.tetrisLinesTotal}줄`
        : `완성: ${engine.tetrisLinesTotal}줄`;
      dom.botStatRight.textContent = `연쇄: ${engine.tetrisChain} CHAIN`;
    }
  }
}

// --- Background Live Demo on Title Screen ---
let previewEngine = null;
const previewTBot = new TetrisBot('normal');
const previewTypingBot = new TypingBot('normal');
const previewBBot = new BreakoutBot('normal');
const previewSBot = new ShooterBot('normal');
const previewABot = new AnipangBot('normal');
const previewTdBot = new TowerDefenseBot('normal');

function resetPreviewEngine() {
  previewEngine = createEngine({ mode: '1p', matchup, playerSide: 'tetris', difficulty: 'normal' });
  previewTdBot.reset();
  previewTBot.reset();
  previewTypingBot.reset();
  previewBBot.reset();
  previewSBot.reset();
  previewABot.reset();
}
resetPreviewEngine();

let lastTime = performance.now();
let accum = 0;
const FIXED_DT = 1 / 60;

function frame(now) {
  const rawDt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  // 관전 중에는 배속만큼 고정 스텝을 더 돌립니다
  accum += rawDt * (!inMenu && autoPlay ? spectateSpeed : 1);

  const active = inMenu ? previewEngine : engine;

  while (accum >= FIXED_DT) {
    accum -= FIXED_DT;
    if (inMenu) {
      if (previewEngine.builderSide === 'typing') previewTypingBot.update(previewEngine, FIXED_DT);
      else if (previewEngine.builderSide === 'towerdefense') previewTdBot.update(previewEngine, FIXED_DT);
      else previewTBot.update(previewEngine, FIXED_DT);
      if (previewEngine.attackerSide === 'shooter') previewSBot.update(previewEngine, FIXED_DT);
      else if (previewEngine.attackerSide === 'anipang') previewABot.update(previewEngine, FIXED_DT);
      else previewBBot.update(previewEngine, FIXED_DT);
      previewEngine.step(FIXED_DT);
      if (previewEngine.status === 'ended') resetPreviewEngine();
    } else if (engine && engine.status === 'playing') {
      if (!autoPlay) handleContinuousInput(FIXED_DT);
      if (isBotControlled('attacker')) updateAttackerBot(FIXED_DT);
      if (isBotControlled('builder')) updateBuilderBot(FIXED_DT);
      engine.step(FIXED_DT);
    }
  }

  const leftIsBuilder = playMode === '2p' ? true : selectedSide === 'tetris';
  const bldRender = getBuilderSide();
  const builderRenderMode = bldRender === 'typing' ? 'typing' : (bldRender === 'towerdefense' ? 'td' : 'puyo');
  const atkSide = getAttackerSide();
  const attackerRenderMode = atkSide === 'shooter'
    ? 'shooter'
    : (atkSide === 'anipang' ? (bldRender === 'towerdefense' ? 'anipang_td' : 'anipang') : 'pit');
  const leftMode = leftIsBuilder ? builderRenderMode : attackerRenderMode;
  const rightMode = leftIsBuilder ? attackerRenderMode : builderRenderMode;

  if (active) {
    renderer.renderBoard(leftCtx, active, leftMode, dom.leftCanvas.width, dom.leftCanvas.height);
    renderer.renderBoard(rightCtx, active, rightMode, dom.rightCanvas.width, dom.rightCanvas.height);
  }
  if (!inMenu) syncHud();

  requestAnimationFrame(frame);
}

applyFactionSelection();
updateTitleSelectionUI();
requestAnimationFrame(frame);
