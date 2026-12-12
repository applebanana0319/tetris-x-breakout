// Main Controller for 테트리스 x 벽돌깨기 — 1P (vs Bot) & 2P (Local Versus)

import {
  COLS,
  WIN_HEIGHT,
  ELEMENT_INFO,
  getFusionRecipe,
  GameEngine,
} from './engine.js';
import { DualRenderer } from './renderer.js';
import { TetrisBot, BreakoutBot } from './bots.js';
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
  rightFactionTitle: document.getElementById('rightFactionTitle'),
  leftControlsHint: document.getElementById('leftControlsHint'),
  rightControlsHint: document.getElementById('rightControlsHint'),
  rightBotStats: document.getElementById('rightBotStats'),
  botRoleBadge: document.getElementById('botRoleBadge'),
  botStatLeft: document.getElementById('botStatLeft'),
  botStatRight: document.getElementById('botStatRight'),

  timerDisplay: document.getElementById('timerDisplay'),
  sdBadge: document.getElementById('sdBadge'),
  frontHeightText: document.getElementById('frontHeightText'),
  tugBarFill: document.getElementById('tugBarFill'),
  tugMarker: document.getElementById('tugMarker'),
  bricksCountVal: document.getElementById('bricksCountVal'),
  ballsCountVal: document.getElementById('ballsCountVal'),
  activeEffectsBar: document.getElementById('activeEffectsBar'),

  tetrisTacticalCard: document.getElementById('tetrisTacticalCard'),
  pitTacticalCard: document.getElementById('pitTacticalCard'),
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

  btnPause: document.getElementById('btnPause'),
  btnMute: document.getElementById('btnMute'),
  btnRestart: document.getElementById('btnRestart'),
  btnMenu: document.getElementById('btnMenu'),

  titleOverlay: document.getElementById('titleOverlay'),
  pauseOverlay: document.getElementById('pauseOverlay'),
  resultOverlay: document.getElementById('resultOverlay'),

  tabMode1P: document.getElementById('tabMode1P'),
  tabMode2P: document.getElementById('tabMode2P'),
  onePOptions: document.getElementById('onePOptions'),
  twoPOptions: document.getElementById('twoPOptions'),

  pickTetris: document.getElementById('pickTetris'),
  pickBreakout: document.getElementById('pickBreakout'),
  diffBtns: [...document.querySelectorAll('.diff-btn')],
  btnStartGame: document.getElementById('btnStartGame'),

  btnResume: document.getElementById('btnResume'),
  btnPauseMenu: document.getElementById('btnPauseMenu'),

  resultHeading: document.getElementById('resultHeading'),
  resultReason: document.getElementById('resultReason'),
  resTime: document.getElementById('resTime'),
  resLines: document.getElementById('resLines'),
  resBroken: document.getElementById('resBroken'),
  resFusions: document.getElementById('resFusions'),
  btnPlayAgain: document.getElementById('btnPlayAgain'),
  btnSwitchSide: document.getElementById('btnSwitchSide'),
};

const leftCtx = dom.leftCanvas.getContext('2d');
const rightCtx = dom.rightCanvas.getContext('2d');
const holdCtx = dom.holdCanvas.getContext('2d');
const nextCtxs = dom.nextCanvases.map((c) => c.getContext('2d'));

const renderer = new DualRenderer();
const audio = new AudioSynth();

let playMode = '1p'; // '1p' | '2p'
let selectedSide = 'tetris'; // used in 1P
let selectedDiff = 'normal';
let engine = null;
const tetrisBot = new TetrisBot(selectedDiff);
const breakoutBot = new BreakoutBot(selectedDiff);
let inMenu = true;

// Input state
const keys = {};
let dasDir = 0;
let dasTimer = 0;
let arrTimer = 0;
let softDropTimer = 0;
let pointerTargetX = null;

function formatTime(sec) {
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
}

function applyCabinetThemes() {
  const is2P = playMode === '2p';
  const leftIsTetris = is2P ? true : selectedSide === 'tetris';

  dom.arenaLayout.classList.toggle('mode-2p', is2P);
  dom.leftCabinet.className = `board-cabinet ${leftIsTetris ? 'theme-puyo' : 'theme-pit'}`;
  dom.rightCabinet.className = `board-cabinet ${leftIsTetris ? 'theme-pit' : 'theme-puyo'}`;

  dom.leftFactionTitle.textContent = leftIsTetris ? '🟢 테트리스' : '🔥 벽돌깨기';
  dom.rightFactionTitle.textContent = leftIsTetris ? '🔥 벽돌깨기' : '🟢 테트리스';

  if (is2P) {
    dom.leftRoleBadge.textContent = '1P (플레이어)';
    dom.leftRoleBadge.className = 'role-badge you';
    dom.botRoleBadge.textContent = '2P (플레이어)';
    dom.botRoleBadge.className = 'role-badge you';

    dom.tetrisTacticalCard.style.display = 'block';
    dom.pitTacticalCard.style.display = 'block';

    dom.rightBotStats.style.display = 'none';
    dom.rightControlsHint.style.display = 'flex';
    dom.leftControlsHint.innerHTML =
      '<span class="key-chip">A D</span> 이동 <span class="key-chip">W/E/Q</span> 회전 ' +
      '<span class="key-chip">S</span> 드롭 <span class="key-chip">Space</span> 하드드롭 <span class="key-chip">C</span> 홀드';
    dom.rightControlsHint.innerHTML =
      '<span class="key-chip">← →</span> 또는 <span class="key-chip">마우스</span> 이동 · ' +
      '<span class="key-chip">↑ / Enter / 클릭</span> 퓨전 발사!';
  } else {
    dom.leftRoleBadge.textContent = 'YOU (플레이어)';
    dom.leftRoleBadge.className = 'role-badge you';
    dom.botRoleBadge.textContent = `BOT · ${DIFF_LABELS[selectedDiff]}`;
    dom.botRoleBadge.className = 'role-badge bot';

    dom.tetrisTacticalCard.style.display = leftIsTetris ? 'block' : 'none';
    dom.pitTacticalCard.style.display = leftIsTetris ? 'none' : 'block';

    dom.rightBotStats.style.display = 'flex';
    dom.rightControlsHint.style.display = 'none';

    if (leftIsTetris) {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">←→</span> 이동 <span class="key-chip">↑/X/Z</span> 회전 ' +
        '<span class="key-chip">↓</span> 드롭 <span class="key-chip">Space</span> 하드드롭 <span class="key-chip">C</span> 홀드';
    } else {
      dom.leftControlsHint.innerHTML =
        '<span class="key-chip">마우스</span> 또는 <span class="key-chip">←→ / A D</span> 고속 패들 이동 · ' +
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
  tetrisBot.reset();
  breakoutBot.reset();
  pointerTargetX = null;
  dasDir = 0;
  lastHoldRendered = null;
  lastNextKey = '';

  const audioSide = playMode === '2p' ? 'both' : selectedSide;
  engine = new GameEngine({
    mode: playMode,
    playerSide: selectedSide,
    difficulty: selectedDiff,
    onEvent: (ev) => {
      audio.handleEvent(ev, audioSide);
      if (ev.type === 'game_over') showResultModal(ev.winner, ev.reason);
    },
  });
}

function showResultModal(winner, reason) {
  if (playMode === '2p') {
    dom.resultHeading.textContent = winner === 'tetris' ? '🟢 1P 테트리스 승리!' : '🔥 2P 벽돌깨기 승리!';
    dom.resultHeading.style.color = winner === 'tetris' ? '#38bdf8' : '#f59e0b';
    dom.btnSwitchSide.textContent = '⚙ 메뉴로';
  } else {
    const won = winner === selectedSide;
    dom.resultHeading.textContent = won ? '🏆 VICTORY!' : '💀 DEFEAT...';
    dom.resultHeading.style.color = won ? '#facc15' : '#f87171';
    dom.btnSwitchSide.textContent = '⇄ 진영 바꾸기';
  }
  dom.resultReason.textContent = reason;
  dom.resTime.textContent = formatTime(engine.time);
  dom.resLines.textContent = `${engine.tetrisLinesTotal}줄`;
  dom.resBroken.textContent = `${engine.bricksBrokenTotal}개`;
  dom.resFusions.textContent = `${engine.fusionsUsed}회`;
  dom.resultOverlay.classList.remove('hidden');
}

function togglePause() {
  if (inMenu || !engine || engine.status === 'ended') return;
  if (engine.status === 'playing') {
    engine.status = 'paused';
    dom.pauseOverlay.classList.remove('hidden');
  } else if (engine.status === 'paused') {
    engine.status = 'playing';
    dom.pauseOverlay.classList.add('hidden');
  }
}

function openTitleMenu() {
  inMenu = true;
  if (engine && engine.status === 'playing') engine.status = 'paused';
  dom.pauseOverlay.classList.add('hidden');
  dom.resultOverlay.classList.add('hidden');
  dom.titleOverlay.classList.remove('hidden');
}

function updateTitleSelectionUI() {
  const is2P = playMode === '2p';
  dom.tabMode1P.classList.toggle('selected', !is2P);
  dom.tabMode2P.classList.toggle('selected', is2P);
  dom.onePOptions.style.display = is2P ? 'none' : 'block';
  dom.twoPOptions.style.display = is2P ? 'block' : 'none';

  dom.pickTetris.classList.toggle('selected', selectedSide === 'tetris');
  dom.pickBreakout.classList.toggle('selected', selectedSide === 'breakout');
  dom.btnStartGame.classList.toggle('pit-mode', !is2P && selectedSide === 'breakout');
  dom.diffBtns.forEach((b) => b.classList.toggle('selected', b.dataset.diff === selectedDiff));
  applyCabinetThemes();
}

dom.tabMode1P.addEventListener('click', () => { playMode = '1p'; updateTitleSelectionUI(); });
dom.tabMode2P.addEventListener('click', () => { playMode = '2p'; updateTitleSelectionUI(); });
dom.pickTetris.addEventListener('click', () => { selectedSide = 'tetris'; updateTitleSelectionUI(); });
dom.pickBreakout.addEventListener('click', () => { selectedSide = 'breakout'; updateTitleSelectionUI(); });
dom.diffBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedDiff = btn.dataset.diff;
    updateTitleSelectionUI();
  });
});

dom.btnStartGame.addEventListener('click', startNewMatch);
dom.btnPause.addEventListener('click', togglePause);
dom.btnResume.addEventListener('click', togglePause);
dom.btnPauseMenu.addEventListener('click', openTitleMenu);
dom.btnMenu.addEventListener('click', openTitleMenu);
dom.btnRestart.addEventListener('click', () => { if (!inMenu) startNewMatch(); });
dom.btnPlayAgain.addEventListener('click', startNewMatch);
dom.btnSwitchSide.addEventListener('click', () => {
  if (playMode === '2p') {
    openTitleMenu();
  } else {
    selectedSide = selectedSide === 'tetris' ? 'breakout' : 'tetris';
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
  if (engine && engine.status === 'playing' && (playMode === '2p' || selectedSide === 'breakout')) {
    engine.triggerFusion();
  }
});

// --- Keyboard & Pointer Inputs (Supports 1P & Zero-Conflict 2P!) ---
window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) {
    e.preventDefault();
  }

  if (e.code === 'KeyP' || e.code === 'Escape') { togglePause(); return; }
  if (e.code === 'KeyM') {
    audio.setMuted(!audio.muted);
    dom.btnMute.textContent = audio.muted ? '🔇 음소거' : '🔊 소리';
    return;
  }
  if (e.code === 'KeyR' && !inMenu) { startNewMatch(); return; }
  if (inMenu || !engine || engine.status !== 'playing') return;

  const firstPress = !keys[e.code];
  keys[e.code] = true;
  if (!firstPress) return;

  if (playMode === '2p') {
    // 1P Tetris: WASD + Q/E + Space + ShiftLeft/C
    if (e.code === 'KeyA') { engine.movePiece(-1); dasDir = -1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'KeyD') { engine.movePiece(1); dasDir = 1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'KeyW' || e.code === 'KeyE') engine.rotatePiece(1);
    else if (e.code === 'KeyQ') engine.rotatePiece(-1);
    else if (e.code === 'KeyS') { engine.softDropStep(); softDropTimer = 0.045; }
    else if (e.code === 'Space') engine.hardDrop();
    else if (e.code === 'KeyC' || e.code === 'ShiftLeft') engine.holdActivePiece();

    // 2P Breakout: ArrowLeft/Right + ArrowUp/Enter/ShiftRight for Fusion
    if (e.code === 'ArrowUp' || e.code === 'Enter' || e.code === 'ShiftRight') {
      engine.triggerFusion();
    }
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      pointerTargetX = null;
    }
  } else if (selectedSide === 'tetris') {
    // 1P Tetris (both Arrows and WASD work!)
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') { engine.movePiece(-1); dasDir = -1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') { engine.movePiece(1); dasDir = 1; dasTimer = 0.14; arrTimer = 0; }
    else if (e.code === 'ArrowUp' || e.code === 'KeyX' || e.code === 'KeyW') engine.rotatePiece(1);
    else if (e.code === 'KeyZ' || e.code === 'KeyQ') engine.rotatePiece(-1);
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { engine.softDropStep(); softDropTimer = 0.045; }
    else if (e.code === 'Space') engine.hardDrop();
    else if (e.code === 'KeyC' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') engine.holdActivePiece();
  } else {
    // 1P Breakout
    if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowUp') engine.triggerFusion();
    if (e.code === 'ArrowLeft' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'KeyD') {
      pointerTargetX = null;
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (playMode === '2p') {
    if (e.code === 'KeyA' && dasDir === -1) { dasDir = keys['KeyD'] ? 1 : 0; dasTimer = 0.14; }
    if (e.code === 'KeyD' && dasDir === 1) { dasDir = keys['KeyA'] ? -1 : 0; dasTimer = 0.14; }
  } else {
    if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && dasDir === -1) {
      dasDir = (keys['ArrowRight'] || keys['KeyD']) ? 1 : 0; dasTimer = 0.14;
    }
    if ((e.code === 'ArrowRight' || e.code === 'KeyD') && dasDir === 1) {
      dasDir = (keys['ArrowLeft'] || keys['KeyA']) ? -1 : 0; dasTimer = 0.14;
    }
  }
});

function handlePointerOnCanvas(canvasEl, clientX) {
  if (inMenu || !engine || engine.status !== 'playing') return;
  const isValidBreakoutCanvas =
    (playMode === '1p' && selectedSide === 'breakout' && canvasEl === dom.leftCanvas) ||
    (playMode === '2p' && canvasEl === dom.rightCanvas);
  if (!isValidBreakoutCanvas) return;

  const rect = canvasEl.getBoundingClientRect();
  pointerTargetX = Math.max(0, Math.min(COLS, ((clientX - rect.left) / rect.width) * COLS));
}

[dom.leftCanvas, dom.rightCanvas].forEach((cv) => {
  cv.addEventListener('mousemove', (e) => handlePointerOnCanvas(cv, e.clientX));
  cv.addEventListener('mousedown', (e) => {
    audio.unlock();
    const isBreakoutCanvas =
      (playMode === '1p' && selectedSide === 'breakout' && cv === dom.leftCanvas) ||
      (playMode === '2p' && cv === dom.rightCanvas);
    if (isBreakoutCanvas && engine && engine.status === 'playing') {
      handlePointerOnCanvas(cv, e.clientX);
      engine.triggerFusion();
    }
  });
  cv.addEventListener('touchstart', (e) => {
    audio.unlock();
    if (e.touches[0]) handlePointerOnCanvas(cv, e.touches[0].clientX);
  }, { passive: true });
  cv.addEventListener('touchmove', (e) => {
    if (e.touches[0]) handlePointerOnCanvas(cv, e.touches[0].clientX);
  }, { passive: true });
});

function handleContinuousInput(dt) {
  if (!engine || engine.status !== 'playing') return;

  // Tetris continuous DAS/ARR & Soft Drop
  if (playMode === '2p' || selectedSide === 'tetris') {
    if (dasDir !== 0) {
      dasTimer -= dt;
      if (dasTimer <= 0) {
        arrTimer -= dt;
        if (arrTimer <= 0) {
          engine.movePiece(dasDir);
          arrTimer = 0.036;
        }
      }
    }
    const softHeld = playMode === '2p' ? keys['KeyS'] : (keys['ArrowDown'] || keys['KeyS']);
    if (softHeld) {
      softDropTimer -= dt;
      if (softDropTimer <= 0) {
        engine.softDropStep();
        softDropTimer = 0.04;
      }
    }
  }

  // Breakout continuous high-speed paddle control (26.0 cells/s keyboard, 55.0 cells/s mouse!)
  if (playMode === '2p' || selectedSide === 'breakout') {
    let dir = 0;
    if (playMode === '2p') {
      if (keys['ArrowLeft']) dir -= 1;
      if (keys['ArrowRight']) dir += 1;
    } else {
      if (keys['ArrowLeft'] || keys['KeyA']) dir -= 1;
      if (keys['ArrowRight'] || keys['KeyD']) dir += 1;
    }
    if (dir !== 0) {
      pointerTargetX = null;
      engine.movePaddleByDir(dir, dt, 26.0);
    } else if (pointerTargetX !== null) {
      engine.setPaddleTargetX(pointerTargetX, dt, 55.0);
    }
  }
}

// --- HUD Sync ---
let lastHoldRendered = null;
let lastNextKey = '';
let lastFxKey = '';

function syncHud() {
  if (!engine) return;
  const stats = engine.getCompleteStats();

  dom.timerDisplay.textContent = formatTime(engine.time);
  if (engine.suddenDeathLevel > 0) {
    dom.sdBadge.classList.add('active');
    dom.sdBadge.textContent = `가속 x${engine.getSpeedMultiplier().toFixed(2)}`;
  } else {
    dom.sdBadge.classList.remove('active');
  }

  dom.frontHeightText.textContent = `${stats.height} / ${WIN_HEIGHT}줄`;
  const pct = Math.max(0, Math.min(100, (stats.height / WIN_HEIGHT) * 100));
  dom.tugBarFill.style.width = `${pct}%`;
  dom.tugMarker.style.left = `calc(${pct}% - 1.5px)`;
  dom.bricksCountVal.textContent = `${stats.count}`;
  dom.ballsCountVal.textContent = `${engine.balls.length}`;

  const activeFx = engine.getActiveEffectsList();
  const fxKey = activeFx.map((f) => `${f.id}:${f.time.toFixed(1)}`).join('|');
  if (fxKey !== lastFxKey) {
    lastFxKey = fxKey;
    dom.activeEffectsBar.innerHTML = activeFx
      .map(
        (f) =>
          `<span class="fx-pill ${f.kind}" style="border-color:${f.color}">${f.icon} ${f.name} ${f.time.toFixed(1)}s</span>`
      )
      .join('');
  }

  // Sync Tetris HUD (when 1P Tetris OR 2P)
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

  // Sync Breakout HUD (when 1P Breakout OR 2P)
  if (playMode === '2p' || selectedSide === 'breakout') {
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

  // Sync 1P right-side Bot mini stats
  if (playMode === '1p') {
    if (selectedSide === 'tetris') {
      dom.botStatLeft.textContent = `파괴: ${engine.bricksBrokenTotal}개`;
      dom.botStatRight.textContent = `퓨전: ${engine.fusionsUsed}회`;
    } else {
      dom.botStatLeft.textContent = `완성: ${engine.tetrisLinesTotal}줄`;
      dom.botStatRight.textContent = `연쇄: ${engine.tetrisChain} CHAIN`;
    }
  }
}

// --- Background Live Demo on Title Screen ---
const previewEngine = new GameEngine({ mode: '1p', playerSide: 'tetris', difficulty: 'normal' });
const previewTBot = new TetrisBot('normal');
const previewBBot = new BreakoutBot('normal');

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
      previewBBot.update(previewEngine, FIXED_DT);
      previewEngine.step(FIXED_DT);
      if (previewEngine.status === 'ended') {
        previewEngine.reset();
        previewTBot.reset();
        previewBBot.reset();
      }
    } else if (engine && engine.status === 'playing') {
      handleContinuousInput(FIXED_DT);
      if (playMode === '1p') {
        if (selectedSide === 'tetris') breakoutBot.update(engine, FIXED_DT);
        else tetrisBot.update(engine, FIXED_DT);
      }
      engine.step(FIXED_DT);
    }
  }

  const leftIsTetris = playMode === '2p' ? true : selectedSide === 'tetris';
  const leftMode = leftIsTetris ? 'puyo' : 'pit';
  const rightMode = leftIsTetris ? 'pit' : 'puyo';

  if (active) {
    renderer.renderBoard(leftCtx, active, leftMode, dom.leftCanvas.width, dom.leftCanvas.height);
    renderer.renderBoard(rightCtx, active, rightMode, dom.rightCanvas.width, dom.rightCanvas.height);
  }
  if (!inMenu) syncHud();

  requestAnimationFrame(frame);
}

updateTitleSelectionUI();
requestAnimationFrame(frame);
