// Main Controller for 뿌셔뿌셔 x 쌓아쌓아 — 테트리스 vs (벽돌깨기 | 비행슈팅 | 애니팡) — 1P & 2P Local Versus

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
import { TetrisBot, BreakoutBot, ShooterBot, AnipangBot } from './bots.js';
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

  brandOpponent: document.getElementById('brandOpponent'),
  modalOpponentTitle: document.getElementById('modalOpponentTitle'),
  tugLeftLabel: document.getElementById('tugLeftLabel'),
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

  tabMatchBreakout: document.getElementById('tabMatchBreakout'),
  tabMatchShooter: document.getElementById('tabMatchShooter'),
  tabMatchAnipang: document.getElementById('tabMatchAnipang'),
  tabMode1P: document.getElementById('tabMode1P'),
  tabMode2P: document.getElementById('tabMode2P'),
  onePOptions: document.getElementById('onePOptions'),
  twoPOptions: document.getElementById('twoPOptions'),
  twoPAttackerHint: document.getElementById('twoPAttackerHint'),

  pickTetris: document.getElementById('pickTetris'),
  pickAttacker: document.getElementById('pickAttacker'),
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

let matchup = 'breakout'; // 'breakout' | 'shooter' | 'anipang'
let playMode = '1p';      // '1p' | '2p'
let selectedSide = 'tetris'; // 'tetris' | 'attacker'
let selectedDiff = 'normal';
let engine = null;
const tetrisBot = new TetrisBot(selectedDiff);
const breakoutBot = new BreakoutBot(selectedDiff);
const shooterBot = new ShooterBot(selectedDiff);
const anipangBot = new AnipangBot(selectedDiff);
let inMenu = true;

// Input state
const keys = {};
let dasDir = 0;
let dasTimer = 0;
let arrTimer = 0;
let softDropTimer = 0;
let pointerTarget = null; // { x, y }
let anipangDragStart = null; // { r, c, bx, by, swapped }

function formatTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

function getAttackerLabel() {
  if (matchup === 'shooter') return '비행슈팅';
  if (matchup === 'anipang') return '애니팡';
  return '벽돌깨기';
}

function getAttackerBadge() {
  if (matchup === 'shooter') return '✈️ 비행슈팅';
  if (matchup === 'anipang') return '🐾 애니팡';
  return '🔥 벽돌깨기';
}

function getAttackerThemeClass() {
  if (matchup === 'shooter') return 'theme-shooter';
  if (matchup === 'anipang') return 'theme-anipang';
  return 'theme-pit';
}

function getAttackerAccentColor() {
  if (matchup === 'shooter') return '#ef4444';
  if (matchup === 'anipang') return '#f472b6';
  return '#f59e0b';
}

function applyCabinetThemes() {
  const is2P = playMode === '2p';
  const isShooter = matchup === 'shooter';
  const isAnipang = matchup === 'anipang';
  const leftIsTetris = is2P ? true : selectedSide === 'tetris';
  const attTheme = getAttackerThemeClass();
  const attBadge = getAttackerBadge();
  const attName = getAttackerLabel();
  const attColor = getAttackerAccentColor();

  document.title = '뿌셔뿌셔 vs 쌓아쌓아';
  dom.brandOpponent.textContent = attName;
  dom.brandOpponent.style.color = attColor;
  dom.modalOpponentTitle.textContent = attName;
  dom.modalOpponentTitle.style.color = attColor;
  dom.tugLeftLabel.textContent = isShooter
    ? '✈️ 0개 (비행슈팅 승)'
    : (isAnipang ? '🐾 0개 (애니팡 승)' : '🔥 0개 (벽돌깨기 승)');
  dom.secondaryCountLbl.textContent = isShooter
    ? '보유 폭탄'
    : (isAnipang ? '피버 게이지' : '활성 마법 공');

  dom.arenaLayout.classList.toggle('mode-2p', is2P);
  dom.leftCabinet.className = `board-cabinet ${leftIsTetris ? 'theme-puyo' : attTheme}`;
  dom.rightCabinet.className = `board-cabinet ${leftIsTetris ? attTheme : 'theme-puyo'}`;

  dom.leftFactionTitle.textContent = leftIsTetris ? '🟢 테트리스' : attBadge;
  dom.rightFactionTitle.textContent = leftIsTetris ? attBadge : '🟢 테트리스';

  dom.leftGoalStrip.textContent = leftIsTetris
    ? '🎯 목표: 줄 완성으로 상대 보드 15줄 돌파!'
    : '🎯 목표: 내려오는 벽돌을 0개로 전멸!';
  dom.rightGoalStrip.textContent = leftIsTetris
    ? '🎯 목표: 내려오는 벽돌을 0개로 전멸!'
    : '🎯 목표: 줄 완성으로 상대 보드 15줄 돌파!';

  if (is2P) {
    dom.leftRoleBadge.textContent = '1P (플레이어)';
    dom.leftRoleBadge.className = 'role-badge you';
    dom.botRoleBadge.textContent = '2P (플레이어)';
    dom.botRoleBadge.className = 'role-badge you';

    dom.tetrisTacticalCard.style.display = 'block';
    dom.pitTacticalCard.style.display = matchup === 'breakout' ? 'block' : 'none';
    dom.shooterTacticalCard.style.display = isShooter ? 'block' : 'none';
    dom.anipangTacticalCard.style.display = isAnipang ? 'block' : 'none';

    dom.rightBotStats.style.display = 'none';
    dom.rightControlsHint.style.display = 'flex';
    dom.leftControlsHint.innerHTML =
      '<span class="key-chip">A D</span> 이동 <span class="key-chip">W/E/Q</span> 회전 ' +
      '<span class="key-chip">S</span> 드롭 <span class="key-chip">Space</span> 하드드롭 <span class="key-chip">C</span> 홀드';
    if (isShooter) {
      dom.rightControlsHint.innerHTML =
        '<span class="key-chip">↑↓←→</span> 또는 <span class="key-chip">마우스</span> 비행 · <span class="key-chip">Enter / 클릭</span> 💣 폭탄!';
    } else if (isAnipang) {
      dom.rightControlsHint.innerHTML =
        '<span class="key-chip">마우스 드래그/클릭</span> 또는 <span class="key-chip">↑↓←→ + Enter</span> 매치 · <span class="key-chip">우Shift</span> 🌟 피버!';
    } else {
      dom.rightControlsHint.innerHTML =
        '<span class="key-chip">← →</span> 또는 <span class="key-chip">마우스</span> 이동 · <span class="key-chip">↑ / Enter / 클릭</span> 퓨전!';
    }
  } else {
    dom.leftRoleBadge.textContent = 'YOU (플레이어)';
    dom.leftRoleBadge.className = 'role-badge you';
    dom.botRoleBadge.textContent = `BOT · ${DIFF_LABELS[selectedDiff]}`;
    dom.botRoleBadge.className = 'role-badge bot';

    dom.tetrisTacticalCard.style.display = leftIsTetris ? 'block' : 'none';
    dom.pitTacticalCard.style.display = !leftIsTetris && matchup === 'breakout' ? 'block' : 'none';
    dom.shooterTacticalCard.style.display = !leftIsTetris && isShooter ? 'block' : 'none';
    dom.anipangTacticalCard.style.display = !leftIsTetris && isAnipang ? 'block' : 'none';

    dom.rightBotStats.style.display = 'flex';
    dom.rightControlsHint.style.display = 'none';

    if (leftIsTetris) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">←→</span> 이동 <span class="key-chip">↑/X/Z</span> 회전 ' +
        '<span class="key-chip">↓</span> 드롭 <span class="key-chip">Space</span> 하드드롭 <span class="key-chip">C</span> 홀드';
    } else if (isShooter) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">WASD / ↑↓←→</span> 또는 <span class="key-chip">마우스</span> 자유 비행 · ' +
        '<span class="key-chip">Space / 클릭</span> 💣 메가 폭탄!';
    } else if (isAnipang) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">드래그 / 클릭</span> 동물 3매치 · <span class="key-chip">WASD / ↑↓←→ + Space</span> · ' +
        '<span class="key-chip">Shift / F</span> 🌟 피버!';
    } else {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">마우스</span> 또는 <span class="key-chip">←→ / A D</span> 고속 패들 · ' +
        '<span class="key-chip">Space / 클릭</span> 퓨전 발사!';
    }
  }
}

function startNewMatch() {
  audio.unlock();
  inMenu = false;
  dom.titleOverlay.classList.add('hidden');
  dom.pauseOverlay.classList.add('hidden');
  dom.resultOverlay.classList.add('hidden');

  applyCabinetThemes();

  tetrisBot.setDifficulty(selectedDiff);
  breakoutBot.setDifficulty(selectedDiff);
  shooterBot.setDifficulty(selectedDiff);
  anipangBot.setDifficulty(selectedDiff);
  tetrisBot.reset();
  breakoutBot.reset();
  shooterBot.reset();
  anipangBot.reset();

  pointerTarget = null;
  anipangDragStart = null;
  dasDir = 0;
  lastHoldRendered = null;
  lastNextKey = '';
  lastFxKey = '';
  lastFeedKey = '';

  const realPlayerSide = selectedSide === 'tetris' ? 'tetris' : matchup;
  const audioSide = playMode === '2p' ? 'both' : realPlayerSide;
  engine = new GameEngine({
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
}

function showResultModal(winner, reason) {
  const attBadge = getAttackerBadge();
  const attColor = getAttackerAccentColor();
  if (playMode === '2p') {
    dom.resultHeading.textContent = winner === 'tetris' ? '🟢 1P 테트리스 승리!' : `${attBadge} 2P 승리!`;
    dom.resultHeading.style.color = winner === 'tetris' ? '#38bdf8' : attColor;
    dom.btnSwitchSide.textContent = '⚙ 메뉴로';
  } else {
    const realSide = selectedSide === 'tetris' ? 'tetris' : matchup;
    const won = winner === realSide;
    dom.resultHeading.textContent = won ? '🏆 VICTORY!' : '💀 DEFEAT...';
    dom.resultHeading.style.color = won ? '#facc15' : '#f87171';
    dom.btnSwitchSide.textContent = '⇄ 진영 바꾸기';
  }
  dom.resultReason.textContent = reason;
  dom.resTime.textContent = formatTime(engine.time);
  dom.resLines.textContent = `${engine.tetrisLinesTotal}줄`;
  dom.resBroken.textContent = `${engine.bricksBrokenTotal}개`;
  if (matchup === 'shooter') {
    dom.resSpecial.textContent = `${engine.bombsUsed}회`;
    dom.resSpecialLbl.textContent = '폭탄 투하';
  } else if (matchup === 'anipang') {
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
  else if (engine.status === 'paused') { engine.status = 'playing'; dom.pauseOverlay.classList.add('hidden'); }
}

function openTitleMenu() {
  inMenu = true;
  if (engine && engine.status === 'playing') engine.status = 'paused';
  dom.pauseOverlay.classList.add('hidden');
  dom.resultOverlay.classList.add('hidden');
  dom.titleOverlay.classList.remove('hidden');
  resetPreviewEngine();
}

function updateTitleSelectionUI() {
  const is2P = playMode === '2p';
  const isShooter = matchup === 'shooter';
  const isAnipang = matchup === 'anipang';

  dom.tabMatchBreakout.classList.toggle('selected', matchup === 'breakout');
  dom.tabMatchShooter.classList.toggle('selected', isShooter);
  dom.tabMatchAnipang.classList.toggle('selected', isAnipang);
  dom.tabMode1P.classList.toggle('selected', !is2P);
  dom.tabMode2P.classList.toggle('selected', is2P);
  dom.onePOptions.style.display = is2P ? 'none' : 'block';
  dom.twoPOptions.style.display = is2P ? 'block' : 'none';

  // Update Attacker Faction Card dynamically for Breakout / Raiden Shooter / Anipang
  const cardTheme = isShooter ? 'shooter-card' : (isAnipang ? 'anipang-card' : 'pit-card');
  dom.pickAttacker.className = `faction-card ${cardTheme}${selectedSide === 'attacker' ? ' selected' : ''}`;
  if (isShooter) {
    dom.attackerCardTitle.textContent = '✈️ 비행슈팅';
    dom.attackerCardTag.textContent = '라이덴 · 탄막 격파';
    dom.attackerCardDesc.innerHTML = '전투기로 자유롭게 비행하며 적 요새 <b>Complete 벽돌을 0개</b>로 격파하면 승리!';
    dom.attackerCardPerks.innerHTML =
      '<li><b>색이 바뀌는 무기 크리스탈</b>: 🔴발칸 · 🔵레이저 · 🟣유도 플라즈마</li>' +
      '<li><b>🚀 호밍 미사일</b> 장착 &amp; 적 포대 탄막 회피 전투</li>' +
      '<li><b>💣 메가 폭탄</b>: 전 화면 적 탄막 소거 + 광역 핵폭격!</li>';
    dom.twoPAttackerHint.innerHTML =
      '<b>✈️ 2P 비행슈팅 (우측 보드)</b>: <b>↑↓←→</b> 또는 <b>우측 보드 마우스</b> 4방향 비행 · <b>Enter / 우Shift / 클릭</b> 💣 메가 폭탄!';
  } else if (isAnipang) {
    dom.attackerCardTitle.textContent = '🐾 애니팡';
    dom.attackerCardTag.textContent = '매치3 · 별탄 연쇄';
    dom.attackerCardDesc.innerHTML = '귀여운 동물 블록을 3개 이상 맞춰 별탄을 쏴 <b>Complete 벽돌을 0개</b>로 격파하면 승리!';
    dom.attackerCardPerks.innerHTML =
      '<li><b>드래그/클릭 3매치</b>: 🐰토끼·🐥병아리·🐻곰·🐸개구리·🐱고양이</li>' +
      '<li><b>4매치 ✨줄무늬 팡</b> · <b>5/L/T매치 🌈무지개 팡</b> 연쇄 폭발!</li>' +
      '<li><b>🌟 피버 버스트</b>: 빙결 해제 + 무지개 별탄 12연타!</li>';
    dom.twoPAttackerHint.innerHTML =
      '<b>🐾 2P 애니팡 (우측 보드)</b>: <b>우측 보드 마우스 드래그/클릭</b> 또는 <b>↑↓←→ + Enter</b> 스왑 · <b>우Shift</b> 🌟 피버!';
  } else {
    dom.attackerCardTitle.textContent = '🔥 벽돌깨기';
    dom.attackerCardTag.textContent = '파괴 · 구멍 침투';
    dom.attackerCardDesc.innerHTML = '고속 패들과 마법 공으로 구멍에 침투해 <b>Complete 벽돌을 0개</b>로 만들면 승리!';
    dom.attackerCardPerks.innerHTML =
      '<li><b>6종 드롭 아이템</b>: 막대확장·멀티볼·가속·관통·방벽·레이저</li>' +
      '<li>XP 보석 수집 → 화염/번개/분열/유령 속성</li>' +
      '<li>2속성 합체 <b>10종 FUSION 슈퍼볼</b> 발사</li>';
    dom.twoPAttackerHint.innerHTML =
      '<b>🔥 2P 벽돌깨기 (우측 보드)</b>: <b>← / →</b> 또는 <b>우측 보드 마우스</b> 이동 · <b>↑ / Enter / 우Shift / 클릭</b> 퓨전 발사!';
  }

  dom.pickTetris.classList.toggle('selected', selectedSide === 'tetris');
  dom.btnStartGame.classList.toggle('pit-mode', !is2P && selectedSide === 'attacker');
  dom.diffBtns.forEach((b) => b.classList.toggle('selected', b.dataset.diff === selectedDiff));
  applyCabinetThemes();
}

dom.tabMatchBreakout.addEventListener('click', () => { matchup = 'breakout'; updateTitleSelectionUI(); resetPreviewEngine(); });
dom.tabMatchShooter.addEventListener('click', () => { matchup = 'shooter'; updateTitleSelectionUI(); resetPreviewEngine(); });
dom.tabMatchAnipang.addEventListener('click', () => { matchup = 'anipang'; updateTitleSelectionUI(); resetPreviewEngine(); });
dom.tabMode1P.addEventListener('click', () => { playMode = '1p'; updateTitleSelectionUI(); });
dom.tabMode2P.addEventListener('click', () => { playMode = '2p'; updateTitleSelectionUI(); });
dom.pickTetris.addEventListener('click', () => { selectedSide = 'tetris'; updateTitleSelectionUI(); });
dom.pickAttacker.addEventListener('click', () => { selectedSide = 'attacker'; updateTitleSelectionUI(); });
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
    selectedSide = selectedSide === 'tetris' ? 'attacker' : 'tetris';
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
  if (engine && engine.status === 'playing' && matchup === 'breakout' && (playMode === '2p' || selectedSide === 'attacker')) {
    engine.triggerFusion();
  }
});
dom.bombBtn.addEventListener('click', () => {
  audio.unlock();
  if (engine && engine.status === 'playing' && matchup === 'shooter' && (playMode === '2p' || selectedSide === 'attacker')) {
    engine.triggerBomb();
  }
});
dom.feverBtn.addEventListener('click', () => {
  audio.unlock();
  if (engine && engine.status === 'playing' && matchup === 'anipang' && (playMode === '2p' || selectedSide === 'attacker')) {
    engine.triggerAnipangFever();
  }
});

// --- Keyboard & Pointer Inputs ---
window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) e.preventDefault();
  if (e.code === 'KeyP' || e.code === 'Escape') { togglePause(); return; }
  if (e.code === 'KeyM') { audio.setMuted(!audio.muted); dom.btnMute.textContent = audio.muted ? '🔇 음소거' : '🔊 소리'; return; }
  if (e.code === 'KeyR' && !inMenu) { startNewMatch(); return; }
  if (inMenu || !engine || engine.status !== 'playing') return;

  const firstPress = !keys[e.code];
  keys[e.code] = true;
  if (!firstPress) return;

  if (playMode === '2p') {
    // 1P Tetris
    if (e.code === 'KeyA') { engine.movePiece(-1); dasDir = -1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'KeyD') { engine.movePiece(1); dasDir = 1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'KeyW' || e.code === 'KeyE') engine.rotatePiece(1);
    else if (e.code === 'KeyQ') engine.rotatePiece(-1);
    else if (e.code === 'KeyS') { engine.softDropStep(); softDropTimer = 0.045; }
    else if (e.code === 'Space') engine.hardDrop();
    else if (e.code === 'KeyC' || e.code === 'ShiftLeft') engine.holdActivePiece();

    // 2P Attacker controls (Breakout / Shooter / Anipang)
    if (matchup === 'breakout') {
      if (e.code === 'ArrowUp' || e.code === 'Enter' || e.code === 'ShiftRight') engine.triggerFusion();
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') pointerTarget = null;
    } else if (matchup === 'shooter') {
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
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { engine.movePiece(-1); dasDir = -1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { engine.movePiece(1); dasDir = 1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'ArrowUp' || e.code === 'KeyX' || e.code === 'KeyW') engine.rotatePiece(1);
    else if (e.code === 'KeyZ' || e.code === 'KeyQ') engine.rotatePiece(-1);
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { engine.softDropStep(); softDropTimer = 0.045; }
    else if (e.code === 'Space') engine.hardDrop();
    else if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') engine.holdActivePiece();
  } else {
    // 1P Attacker (Breakout / Raiden Shooter / Anipang)
    if (matchup === 'breakout') {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp') engine.triggerFusion();
    } else if (matchup === 'shooter') {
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

function handlePointerMove(canvasEl, clientX, clientY) {
  if (inMenu || !engine || engine.status !== 'playing' || !isPlayerAttackerCanvas(canvasEl)) return;
  const pt = getBoardCoords(canvasEl, clientX, clientY);
  if (matchup === 'anipang') {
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
  if (inMenu || !engine || engine.status !== 'playing' || !isPlayerAttackerCanvas(canvasEl)) return;
  const pt = getBoardCoords(canvasEl, clientX, clientY);
  if (matchup === 'anipang') {
    // Clicking the Fever Ribbon (y = 14.3 .. 15.5) fires Fever Burst when ready!
    if (pt.y >= 14.3 && pt.y < 15.5 && engine.anipangFever >= 100) {
      engine.triggerAnipangFever();
      return;
    }
    const cell = engine.boardToAnipangCell(pt.x, pt.y);
    if (cell) {
      anipangDragStart = { r: cell.r, c: cell.c, bx: pt.x, by: pt.y, swapped: false };
      engine.selectOrSwapAnipang(cell.c, cell.r);
    }
    return;
  }
  pointerTarget = pt;
  if (matchup === 'shooter') engine.triggerBomb();
  else engine.triggerFusion();
}

window.addEventListener('mouseup', () => { anipangDragStart = null; });
window.addEventListener('touchend', () => { anipangDragStart = null; });

[dom.leftCanvas, dom.rightCanvas].forEach((cv) => {
  cv.addEventListener('mousemove', (e) => handlePointerMove(cv, e.clientX, e.clientY));
  cv.addEventListener('mousedown', (e) => handlePointerDown(cv, e.clientX, e.clientY));
  cv.addEventListener('touchstart', (e) => {
    if (e.touches[0]) handlePointerDown(cv, e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  cv.addEventListener('touchmove', (e) => {
    if (e.touches[0]) handlePointerMove(cv, e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
});

function handleContinuousInput(dt) {
  if (!engine || engine.status !== 'playing') return;

  // Tetris continuous input
  if (playMode === '2p' || selectedSide === 'tetris') {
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
    if (matchup === 'breakout') {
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
    } else if (matchup === 'shooter') {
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
  const isShooter = matchup === 'shooter';
  const isAnipang = matchup === 'anipang';

  dom.timerDisplay.textContent = formatTime(engine.time);
  if (engine.suddenDeathLevel > 0) {
    dom.sdBadge.classList.add('active');
    dom.sdBadge.textContent = `가속 x${engine.getSpeedMultiplier().toFixed(2)}`;
  } else dom.sdBadge.classList.remove('active');

  dom.frontHeightText.textContent = `${stats.height} / ${WIN_HEIGHT}줄`;
  const pct = Math.max(0, Math.min(100, (stats.height / WIN_HEIGHT) * 100));
  dom.tugBarFill.style.width = `${pct}%`;
  dom.tugMarker.style.left = `calc(${pct}% - 1.5px)`;
  dom.bricksCountVal.textContent = `${stats.count}`;
  dom.secondaryCountVal.textContent = isShooter
    ? `${engine.fighter.bombs}`
    : (isAnipang ? `${Math.floor(engine.anipangFever)}%` : `${engine.balls.length}`);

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

  // Tetris HUD
  if (playMode === '2p' || selectedSide === 'tetris') {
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

  // Breakout HUD
  if (matchup === 'breakout' && (playMode === '2p' || selectedSide === 'attacker')) {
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
    const keyLabel = playMode === '2p' ? 'Enter' : 'SPACE';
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
      dom.feverBtn.textContent = `🌟 피버 팡 발사! (${keyLabel})`;
    } else {
      dom.feverBtn.disabled = true;
      dom.feverBtn.classList.remove('ready');
      dom.feverBtn.textContent = `동물을 맞춰 피버 충전 (${fv}%)`;
    }
  }

  // 1P Bot mini stats
  if (playMode === '1p') {
    if (selectedSide === 'tetris') {
      dom.botStatLeft.textContent = `파괴: ${engine.bricksBrokenTotal}개`;
      dom.botStatRight.textContent = isShooter
        ? `폭탄: ${engine.bombsUsed}회`
        : (isAnipang ? `피버: ${engine.anipangFeversUsed}회` : `퓨전: ${engine.fusionsUsed}회`);
    } else {
      dom.botStatLeft.textContent = `완성: ${engine.tetrisLinesTotal}줄`;
      dom.botStatRight.textContent = `연쇄: ${engine.tetrisChain} CHAIN`;
    }
  }
}

// --- Background Live Demo on Title Screen ---
let previewEngine = null;
const previewTBot = new TetrisBot('normal');
const previewBBot = new BreakoutBot('normal');
const previewSBot = new ShooterBot('normal');
const previewABot = new AnipangBot('normal');

function resetPreviewEngine() {
  previewEngine = new GameEngine({ mode: '1p', matchup, playerSide: 'tetris', difficulty: 'normal' });
  previewTBot.reset();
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
  accum += rawDt;

  const active = inMenu ? previewEngine : engine;

  while (accum >= FIXED_DT) {
    accum -= FIXED_DT;
    if (inMenu) {
      previewTBot.update(previewEngine, FIXED_DT);
      if (previewEngine.matchup === 'shooter') previewSBot.update(previewEngine, FIXED_DT);
      else if (previewEngine.matchup === 'anipang') previewABot.update(previewEngine, FIXED_DT);
      else previewBBot.update(previewEngine, FIXED_DT);
      previewEngine.step(FIXED_DT);
      if (previewEngine.status === 'ended') resetPreviewEngine();
    } else if (engine && engine.status === 'playing') {
      handleContinuousInput(FIXED_DT);
      if (playMode === '1p') {
        if (selectedSide === 'tetris') {
          if (matchup === 'shooter') shooterBot.update(engine, FIXED_DT);
          else if (matchup === 'anipang') anipangBot.update(engine, FIXED_DT);
          else breakoutBot.update(engine, FIXED_DT);
        } else {
          tetrisBot.update(engine, FIXED_DT);
        }
      }
      engine.step(FIXED_DT);
    }
  }

  const leftIsTetris = playMode === '2p' ? true : selectedSide === 'tetris';
  const attackerRenderMode = matchup === 'shooter' ? 'shooter' : (matchup === 'anipang' ? 'anipang' : 'pit');
  const leftMode = leftIsTetris ? 'puyo' : attackerRenderMode;
  const rightMode = leftIsTetris ? attackerRenderMode : 'puyo';

  if (active) {
    renderer.renderBoard(leftCtx, active, leftMode, dom.leftCanvas.width, dom.leftCanvas.height);
    renderer.renderBoard(rightCtx, active, rightMode, dom.rightCanvas.width, dom.rightCanvas.height);
  }
  if (!inMenu) syncHud();

  requestAnimationFrame(frame);
}

updateTitleSelectionUI();
requestAnimationFrame(frame);

