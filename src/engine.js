// Core Shared Game Engine for 뿌셔뿌셔 vs 쌓아쌓아 — 1P & 2P Local Versus
// Matchups:
// - matchup === 'breakout'       : Tetris vs Breakout (BALL x PIT)
// - matchup === 'shooter'        : Tetris vs Fighter Shooter (Raiden style, 1.0x bullet + 4x brick HP)
// - matchup === 'anipang'        : Tetris vs Anipang (8x5 Match-3 + multi-hit bricks)
// - matchup === 'typing_shooter' : Typing Game vs Fighter Shooter (1.0x bullet + 1.0x brick HP)
// Shared Win Conditions:
// - pitGrid Complete bricks reach row >= DEADLINE_ROW (14, i.e., 15 rows high) => TETRIS / TYPING WINS
// - pitGrid Complete brick count === 0 (or Builder Top-Out) => BREAKOUT / SHOOTER / ANIPANG WINS

export const COLS = 10;

// 테트리스 진영 대표 아이콘: 게임 속 L 블록(주황)과 같은 색의 ㄴ자 블록 (HTML 라벨용)
export const TETRIS_ICON_HTML =
  '<svg class="tetris-ico" viewBox="0 0 22 32" aria-hidden="true"><rect x="1" y="1" width="9.4" height="9.4" rx="2.2" fill="#ff7f11" stroke="#c2410c" stroke-width="1.2"/><rect x="3" y="2.8" width="5.4" height="2" rx="1" fill="#fed7aa" opacity="0.85"/><rect x="1" y="11" width="9.4" height="9.4" rx="2.2" fill="#ff7f11" stroke="#c2410c" stroke-width="1.2"/><rect x="3" y="12.8" width="5.4" height="2" rx="1" fill="#fed7aa" opacity="0.85"/><rect x="1" y="21" width="9.4" height="9.4" rx="2.2" fill="#ff7f11" stroke="#c2410c" stroke-width="1.2"/><rect x="3" y="22.8" width="5.4" height="2" rx="1" fill="#fed7aa" opacity="0.85"/><rect x="11" y="21" width="9.4" height="9.4" rx="2.2" fill="#ff7f11" stroke="#c2410c" stroke-width="1.2"/><rect x="13" y="22.8" width="5.4" height="2" rx="1" fill="#fed7aa" opacity="0.85"/></svg>';
export const ROWS = 22;
export const INITIAL_COMPLETE_ROWS = 4;
export const DEADLINE_ROW = 14;
export const WIN_HEIGHT = DEADLINE_ROW + 1; // 15
export const PADDLE_Y = 20.3;
export const PADDLE_H = 0.48;
export const BASE_PADDLE_W = 2.45;
export const BALL_RADIUS = 0.27;

// Typing Game geometry (top 5 rows: word boxes, bottom 17 rows: falling blocks)
// ===== 대결 종목별 밸런스 수치 (봇 vs 봇 시뮬레이션으로 조정) =====
// brickHp: Complete 벽돌 체력 배율 (줄 완성 벽돌·연쇄 수복 벽돌, initHp가 없으면 초기 벽돌도)
// initHp: 시작 4줄 벽돌 체력 배율 · ballSpeed: 벽돌깨기 공 속도 배율 · fireRate: 비행슈팅 연사 배율
// 서든데스(75초~, 30초마다 1~3단계) — 장기전 교착을 끝냅니다:
//   suddenHp: 단계마다 새 벽돌 체력 +배율 · suddenHoles: 단계마다 새 벽돌 줄의 빈칸 수 · suddenFire: 단계마다 연사 +배율
export const MATCHUP_BALANCE = {
  breakout: { brickHp: 2.0, ballSpeed: 0.8 },
  shooter: { brickHp: 1.5, suddenHoles: 2, suddenFire: 0.3 },
  anipang: { brickHp: 0.75, initHp: 1.0 },
  typing_shooter: { brickHp: 1.5, fireRate: 0.8, suddenHoles: 2, suddenFire: 0.6 },
};

export const TYPING_WORD_ROWS = 5;
export const TYPING_PLAY_ROWS = ROWS - TYPING_WORD_ROWS; // 17

// Anipang Match-3 Board geometry (perfect 1.2x1.2 square tiles below Deadline!)
export const ANIPANG_BOARD = {
  x: 0.2,
  y: 15.55,
  w: 9.6,
  h: 6.0,
  cols: 8,
  rows: 5,
};

export const ANIPANG_ANIMALS = [
  { id: 'bunny', name: '토끼', icon: '🐰', color: '#ff7aa2', dark: '#db2777', bg: '#ffe4ef' },
  { id: 'chick', name: '병아리', icon: '🐥', color: '#ffd166', dark: '#d97706', bg: '#fef9c3' },
  { id: 'bear', name: '곰돌이', icon: '🐻', color: '#d98a4e', dark: '#92400e', bg: '#ffedd5' },
  { id: 'frog', name: '개구리', icon: '🐸', color: '#4ade80', dark: '#15803d', bg: '#dcfce7' },
  { id: 'cat', name: '고양이', icon: '🐱', color: '#60a5fa', dark: '#1d4ed8', bg: '#dbeafe' },
];

// 2~4글자 한글 단어 사전 (타자게임 상단 5줄 생성용 — 모든 항목 길이 엄격 검증)
export const TYPING_WORDS = {
  2: [
    '사과', '바다', '하늘', '구름', '별빛', '바람', '나무', '꽃잎', '산책', '커피',
    '우산', '노을', '노래', '미소', '햇살', '달빛', '초록', '파도', '모래', '섬집',
    '기차', '비행', '로봇', '우주', '지구', '화성', '태양', '은하', '혜성', '유성',
    '책상', '연필', '공책', '가방', '시계', '안경', '모자', '장갑', '양말', '신발',
    '토끼', '여우', '사자', '기린', '펭귄', '고래', '상어', '참새', '제비', '나비',
    '포도', '딸기', '수박', '참외', '자두', '체리', '망고', '레몬', '감자', '마늘',
    '단풍', '낙엽', '봄비', '여름', '가을', '겨울', '눈꽃', '소풍', '방학', '축제',
    '꿈결', '추억', '희망', '용기', '지혜', '사랑', '우정', '평화', '행복', '기쁨',
  ],
  3: [
    '무지개', '고양이', '강아지', '다람쥐', '너구리', '코끼리', '돌고래', '올빼미', '앵무새', '두더지',
    '도서관', '운동장', '박물관', '수족관', '미술관', '음악회', '영화관', '편의점', '우체국', '소방서',
    '떡볶이', '비빔밥', '불고기', '삼겹살', '갈비탕', '냉면집', '만두국', '칼국수', '붕어빵', '김밥집',
    '바나나', '오렌지', '복숭아', '토마토', '양배추', '시금치', '감귤밭', '고구마', '달고나', '땅콩빵',
    '컴퓨터', '키보드', '마우스', '모니터', '카메라', '헤드폰', '스피커', '프린터', '노트북', '태블릿',
    '자전거', '자동차', '지하철', '비행기', '여객선', '우주선', '기관차', '소방차', '구급차', '케이블',
    '소나무', '대나무', '은행잎', '진달래', '개나리', '장미꽃', '백합꽃', '봉선화', '민들레', '수선화',
    '별자리', '은하수', '보름달', '초승달', '새벽녘', '소나기', '봄바람', '가을비', '함박눈', '무궁화',
  ],
  4: [
    '대한민국', '해바라기', '딸기우유', '초코케익', '사과주스', '바닐라향', '레몬차맛', '아이스바', '바리스타', '카푸치노',
    '합주연습', '교향악단', '바이올린', '기타연주', '드럼소리', '피아노곡', '콘서트홀', '뮤지컬쇼', '연극무대', '노래자랑',
    '스마트폰', '블루투스', '인공지능', '알고리즘', '클라우드', '네트워크', '데이터망', '우주탐사', '태양광선', '은하철도',
    '고속열차', '우주비행', '인공위성', '북극여우', '산호초섬', '열대우림', '사막여우', '태백산맥', '한라산길', '지리산길',
    '놀이공원', '회전목마', '불꽃놀이', '별똥별밤', '캠핑여행', '모닥불빛', '하늘공원', '바닷가길', '단풍구경', '벚꽃축제',
    '김치볶음', '해물파전', '된장찌개', '김치찌개', '치킨배달', '피자배달', '생일케익', '아이스티', '레몬주스', '망고빙수',
    '독서토론', '코딩공부', '영어회화', '한국사책', '과학실험', '천체관측', '세계지도', '보물상자', '마법주문', '황금열쇠',
  ],
};

// 10칸을 2, 3, 4글자 단어로 빈틈없이 분할하는 모든 조합
const TYPING_PARTITIONS = [
  [2, 4, 4], [4, 2, 4], [4, 4, 2],
  [3, 3, 4], [3, 4, 3], [4, 3, 3],
  [2, 2, 2, 4], [2, 2, 4, 2], [2, 4, 2, 2], [4, 2, 2, 2],
  [2, 2, 3, 3], [2, 3, 2, 3], [2, 3, 3, 2], [3, 2, 2, 3], [3, 2, 3, 2], [3, 3, 2, 2],
  [2, 2, 2, 2, 2],
];

export const PIECE_NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'D2'];

const BASE_SHAPES = {
  I: [
    [[0, 2], [1, 2], [2, 2], [3, 2]],
    [[2, 3], [2, 2], [2, 1], [2, 0]],
    [[0, 1], [1, 1], [2, 1], [3, 1]],
    [[1, 3], [1, 2], [1, 1], [1, 0]],
  ],
  O: [
    [[1, 2], [2, 2], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [2, 1]],
  ],
  T: [
    [[1, 2], [0, 1], [1, 1], [2, 1]],
    [[1, 2], [1, 1], [2, 1], [1, 0]],
    [[0, 1], [1, 1], [2, 1], [1, 0]],
    [[1, 2], [0, 1], [1, 1], [1, 0]],
  ],
  S: [
    [[1, 2], [2, 2], [0, 1], [1, 1]],
    [[1, 2], [1, 1], [2, 1], [2, 0]],
    [[1, 1], [2, 1], [0, 0], [1, 0]],
    [[0, 2], [0, 1], [1, 1], [1, 0]],
  ],
  Z: [
    [[0, 2], [1, 2], [1, 1], [2, 1]],
    [[2, 2], [1, 1], [2, 1], [1, 0]],
    [[0, 1], [1, 1], [1, 0], [2, 0]],
    [[1, 2], [0, 1], [1, 1], [0, 0]],
  ],
  J: [
    [[0, 2], [0, 1], [1, 1], [2, 1]],
    [[1, 2], [2, 2], [1, 1], [1, 0]],
    [[0, 1], [1, 1], [2, 1], [2, 0]],
    [[1, 2], [1, 1], [0, 0], [1, 0]],
  ],
  L: [
    [[2, 2], [0, 1], [1, 1], [2, 1]],
    [[1, 2], [1, 1], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1], [0, 0]],
    [[0, 2], [1, 2], [1, 1], [1, 0]],
  ],
  D2: [
    [[1, 1], [2, 1]],
    [[1, 2], [1, 1]],
    [[1, 1], [2, 1]],
    [[1, 2], [1, 1]],
  ],
};

const KICKS_JLSTZ = {
  '0>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '1>0': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '1>2': [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  '2>1': [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  '2>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  '3>2': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '3>0': [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  '0>3': [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

const KICKS_I = {
  '0>1': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '1>0': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '1>2': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  '2>1': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '2>3': [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  '3>2': [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  '3>0': [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  '0>3': [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

const KICKS_D2 = {
  '0>1': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
  '1>0': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '1>2': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '2>1': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
  '2>3': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
  '3>2': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '3>0': [[0, 0], [-1, 0], [1, 0], [0, 1], [0, -1]],
  '0>3': [[0, 0], [1, 0], [-1, 0], [0, -1], [0, 1]],
};

export const ELEMENTS = ['fire', 'lightning', 'split', 'phantom'];

export const ELEMENT_INFO = {
  fire: { name: '화염', short: 'FIRE', color: '#ff5722', glow: '#ff9800', icon: '🔥' },
  lightning: { name: '번개', short: 'ZAP', color: '#38bdf8', glow: '#7dd3fc', icon: '⚡' },
  split: { name: '분열', short: 'SPLIT', color: '#4ade80', glow: '#86efac', icon: '✳' },
  phantom: { name: '유령', short: 'GHOST', color: '#e879f9', glow: '#f0abfc', icon: '👻' },
};

// Breakout Power-Up Items (6 types)
export const POWERUP_TYPES = ['wide', 'multi', 'haste', 'pierce', 'shield', 'laser'];
export const POWERUP_INFO = {
  wide: { name: '막대 확장', short: 'WIDE', icon: '↔', color: '#10b981', dur: 10.0 },
  multi: { name: '멀티볼 +2', short: 'BALL+', icon: '✦', color: '#06b6d4', dur: 0 },
  haste: { name: '볼 가속', short: 'FAST', icon: '⚡', color: '#f59e0b', dur: 8.0 },
  pierce: { name: '벽돌 관통', short: 'PIERCE', icon: '🗡', color: '#d946ef', dur: 5.5 },
  shield: { name: '바닥 방벽', short: 'SHIELD', icon: '🛡', color: '#38bdf8', dur: 12.0 },
  laser: { name: '쌍발 레이저', short: 'LASER', icon: '🔫', color: '#f43f5e', dur: 6.5 },
};

// Raiden Fighter Weapons (color-cycling Red Vulcan / Blue Laser / Purple Plasma)
export const RAIDEN_WEAPONS = ['vulcan', 'laser', 'plasma'];
export const RAIDEN_WEAPON_INFO = {
  vulcan: { name: '발칸 확산탄', short: 'R', icon: '🔴', color: '#ef4444', glow: '#fca5a5' },
  laser: { name: '블루 레이저', short: 'B', icon: '🔵', color: '#38bdf8', glow: '#bae6fd' },
  plasma: { name: '플라즈마 빔', short: 'P', icon: '🟣', color: '#c084fc', glow: '#f3e8ff' },
};

// Tetris Debuff Skills (5 types — works intuitively on Breakout, Shooter & Anipang!)
export const DEBUFF_TYPES = ['armor', 'ballSlow', 'paddleSlow', 'blind', 'shrink'];
export const DEBUFF_INFO = {
  armor: { name: '철벽 2타 방어', shooterName: '철벽 2타 방어', anipangName: '철벽 2타 방어', icon: '🧱', color: '#eab308', dur: 8.0 },
  ballSlow: { name: '볼 감속', shooterName: '연사 저하', anipangName: '빙결 블록', icon: '🧊', color: '#60a5fa', dur: 7.0 },
  paddleSlow: { name: '막대 감속', shooterName: '기체 감속', anipangName: '스왑 지연', icon: '🕸', color: '#a855f7', dur: 6.5 },
  blind: { name: '암흑 장막', shooterName: '레이더 교란', anipangName: '먹물 장막', icon: '🌑', color: '#94a3b8', dur: 4.8 },
  shrink: { name: '막대 축소', shooterName: '화력 약화', anipangName: '화력 약화', icon: '🔻', color: '#ef4444', dur: 7.5 },
};

export const FUSION_RECIPES = {
  'fire+fire': { id: 'inferno', name: '인페르노 폭탄', desc: '광역 5×3 대폭발', color: '#ff3d00' },
  'lightning+lightning': { id: 'thunderstorm', name: '선더스톰', desc: '최대 5연쇄 낙뢰', color: '#0ea5e9' },
  'split+split': { id: 'swarm_nova', name: '스웜 노바', desc: '미니볼 4개 대분열', color: '#22c55e' },
  'phantom+phantom': { id: 'void_piercer', name: '보이드 관통탄', desc: '6연속 벽돌 관통', color: '#d946ef' },
  'fire+lightning': { id: 'plasma_storm', name: '플라즈마 폭풍', desc: '폭발 + 3연쇄 감전', color: '#facc15' },
  'fire+split': { id: 'cluster_bomb', name: '클러스터 폭탄', desc: '폭발성 미니볼 분열', color: '#fb923c' },
  'fire+phantom': { id: 'magma_drill', name: '마그마 드릴', desc: '관통하며 연쇄 폭발', color: '#f43f5e' },
  'lightning+split': { id: 'arc_swarm', name: '아크 스웜', desc: '감전 미니볼 분열', color: '#2dd4bf' },
  'lightning+phantom': { id: 'holy_laser', name: '성광 레이저', desc: '관통 + 주변 감전', color: '#fef08a' },
  'phantom+split': { id: 'ghost_volley', name: '고스트 볼리', desc: '관통하며 미니볼 생성', color: '#c084fc' },
};

export function getFusionRecipe(e1, e2) {
  const key = [e1, e2].sort().join('+');
  return FUSION_RECIPES[key] || FUSION_RECIPES['fire+lightning'];
}

export function getPieceCells(type, rot, x, y) {
  const shape = BASE_SHAPES[type][((rot % 4) + 4) % 4];
  return shape.map(([dx, dy]) => [x + dx, y + dy]);
}

export class GameEngine {
  constructor(options = {}) {
    this.mode = options.mode || '1p'; // '1p' | '2p'
    this.matchup = options.matchup || 'breakout'; // 'breakout' | 'shooter' | 'anipang' | 'typing_shooter'
    this.playerSide = options.playerSide || 'tetris'; // 'tetris' | 'attacker'
    this.difficulty = options.difficulty || 'normal';
    this.onEvent = options.onEvent || (() => {});
    this.reset();
  }

  // Builder side identifier ('tetris' or 'typing')
  get builderSide() {
    return this.matchup === 'typing_shooter' ? 'typing' : 'tetris';
  }

  // Attacker side identifier ('breakout' | 'shooter' | 'anipang')
  get attackerSide() {
    return this.matchup === 'typing_shooter' ? 'shooter' : this.matchup;
  }

  reset() {
    this.tetrisGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.pitGrid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.time = 0;
    this.status = 'playing';
    this.winner = null; // 'tetris' | 'typing' | 'breakout' | 'shooter' | 'anipang'
    this.winReason = '';

    const isShooterAtk = this.attackerSide === 'shooter';

    // Initial 4 Complete rows in pitGrid
    for (let r = 0; r < INITIAL_COMPLETE_ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const isTurret = isShooterAtk && r === INITIAL_COMPLETE_ROWS - 1 && (c === 2 || c === 7);
        const initHp = this._brickHp(isShooterAtk
          ? (isTurret ? 3 : 2)
          : (this.attackerSide === 'anipang' ? 4 : 1), false, true);
        this.pitGrid[r][c] = {
          state: 'complete',
          colorId: (r * 2 + Math.floor(c / 2)) % 8,
          hp: initHp,
          maxHp: initHp,
          armorHit: 0,
          hitFlash: 0,
          squash: 0,
          seed: Math.random(),
          isTurret,
          fireCd: 1.5 + Math.random() * 2.5,
        };
      }
    }

    // Tetris state
    this.bag = [];
    this.nextQueue = [];
    for (let i = 0; i < 4; i++) this.nextQueue.push(this._drawFromBag());
    this.holdPiece = null;
    this.holdUsed = false;
    this.activePiece = null;
    this.fallTimer = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    this.tetrisChain = 0;
    this.tetrisChainTimer = 0;
    this.tetrisLinesTotal = 0;
    this.tetrisDanger = false;
    this.lineClearFlashes = [];

    // Typing Game state (builderSide === 'typing')
    this.typingWordRows = [];
    this.typingDraft = '';
    this.typingWordsTyped = 0;
    this.typingCharsTyped = 0;
    this.typingMissFlash = 0;
    this.typingResetFlash = 0;
    this.typingLastWord = '';

    // Breakout state
    this.paddle = { x: COLS / 2, w: BASE_PADDLE_W, slowTimer: 0, hitFlash: 0, vx: 0 };
    this.balls = [];
    this.gems = [];
    this.powerups = [];
    this.lasers = [];
    this.laserCooldown = 0;

    // Raiden Shooter state
    this.fighter = {
      x: COLS / 2,
      y: 19.4,
      r: 0.44,
      weapon: 'vulcan', // 'vulcan' | 'laser' | 'plasma'
      weaponLv: 1,      // 1..4
      missileLv: 0,     // 0..2
      bombs: 1,         // max 4 (earn more from B drops!)
      fireTimer: 0,
      missileTimer: 0,
      invulnTimer: 0,
      vx: 0,
      vy: 0,
      tilt: 0,          // -1..1 visual wing banking
    };
    this.playerShots = [];   // vulcan bullets, blue lasers, plasma bolts, homing missiles
    this.enemyBullets = [];  // turret bullets fired downward in shooter mode
    this.shooterDrops = [];  // Raiden color-cycling weapon crystals, M missiles, B bombs
    this.bombFlash = 0;      // screen flash for Raiden Mega Bomb
    this.bombsUsed = 0;
    this.fireRateScale = 1.0; // bots on Easy reduce fire rate

    // Anipang Match-3 state (8x5 animal puzzle board below Deadline)
    this.anipangGrid = [];
    this.anipangSelected = null; // { r, c }
    this.anipangCursor = { r: 2, c: 3 };
    this.anipangSwapCd = 0;
    this.anipangSwapAnim = null; // { r1, c1, r2, c2, t, dur, invalid }
    this.anipangResolveTimer = 0;
    this.anipangCombo = 0;
    this.anipangMaxCombo = 0;
    this.anipangComboTimer = 0;
    this.anipangFever = 0;       // 0..100
    this.anipangFeversUsed = 0;
    this.anipangMatchesTotal = 0;
    this.anipangShots = [];      // glowing animal stars flying upward into Complete bricks!
    this.anipangBeams = [];      // line-pang rainbow beams
    this.anipangFlash = 0;       // fever burst flash
    this.anipangHint = null;     // optional subtle visual hint when idle

    // Active timed buffs & debuffs
    this.effects = {
      wide: 0,
      haste: 0,
      pierce: 0,
      shield: 0,
      shieldSaves: 0,
      laser: 0,
      armor: 0,
      ballSlow: 0,
      paddleSlow: 0,
      blind: 0,
      shrink: 0,
    };

    this.xp = 0;
    this.xpMax = 6;
    this.elementSlots = [];
    this.activeImbue = null;
    this.imbueTimer = 0;
    this.reloadTimer = 0;
    this.companionReloadTimer = 0;
    this.bricksBrokenTotal = 0;
    this.fusionsUsed = 0;
    this.itemsCollected = 0;
    this.debuffsSent = 0;
    this.ballIdSeq = 1;

    // Visual FX & Intuitive Cross-Board Action Feed
    this.particles = [];
    this.popups = [];
    this.lightningArcs = [];
    this.shockwaves = [];
    this.shakeTetris = 0;
    this.shakePit = 0;
    this.pitPushAnim = 0; // smooth downward slam animation offset in cells!
    this.suddenDeathLevel = 0;
    this.actionFeed = []; // recent cross-board interaction banners

    if (this.builderSide === 'tetris') this._spawnNextPiece();
    else if (this.builderSide === 'typing') this._generateTypingWords();

    if (this.attackerSide === 'breakout') {
      this._spawnMainBall(false, -0.25);
      this._spawnCompanionBall(0.28);
    } else if (this.attackerSide === 'anipang') {
      this._initAnipangGrid();
    }
    const startBanner = this.matchup === 'typing_shooter'
      ? '⚔ 전투 개시! 타자게임 15줄 돌파 vs 비행슈팅 0개 격파'
      : (this.attackerSide === 'shooter'
        ? '⚔ 전투 개시! 테트리스 15줄 돌파 vs 비행슈팅 0개 격파'
        : (this.attackerSide === 'anipang'
          ? '⚔ 전투 개시! 테트리스 15줄 돌파 vs 애니팡 0개 격파'
          : '⚔ 전투 개시! 테트리스 15줄 돌파 vs 벽돌깨기 0개 파괴'));
    this._pushFeed(this._getStartBanner(startBanner), '#facc15');
  }

  // 종목별 벽돌 체력 배율 적용
  _brickHp(base, sudden = false, initial = false) {
    const bal = MATCHUP_BALANCE[this.matchup];
    if (!bal) return base;
    const scale = initial && bal.initHp != null ? bal.initHp : bal.brickHp;
    const mult = scale * (sudden ? 1 + (bal.suddenHp || 0) * this.suddenDeathLevel : 1);
    return Math.max(1, Math.round(base * mult));
  }

  // 하위 클래스(예: 타워디펜스)가 시작 배너를 바꿀 수 있는 훅
  _getStartBanner(defaultBanner) {
    return defaultBanner;
  }

  // 애니팡 피버 충전 배율 (타워디펜스전은 하위 클래스에서 낮춤)
  _getAnipangFeverScale() {
    return 1.0;
  }

  _pushFeed(text, color = '#e2e8f0') {
    this.actionFeed.unshift({ text, color, time: this.time });
    if (this.actionFeed.length > 2) this.actionFeed.pop();
  }

  _drawFromBag() {
    if (this.bag.length === 0) {
      this.bag = ['I', 'O', 'T', 'S', 'Z', 'J', 'L', 'D2', 'D2'];
      for (let i = this.bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
      }
    }
    return this.bag.pop();
  }

  getCompleteStats() {
    let count = 0;
    let maxRow = -1;
    let totalHp = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.pitGrid[r][c];
        if (cell) {
          count++;
          totalHp += cell.hp;
          if (r > maxRow) maxRow = r;
        }
      }
    }
    return { count, totalHp, height: maxRow + 1, maxRow };
  }

  getSpeedMultiplier() {
    if (this.time < 75) return 1.0;
    return 1.0 + Math.min(0.55, (this.time - 75) / 140);
  }

  getActiveEffectsList() {
    const list = [];
    const isShooter = this.attackerSide === 'shooter';
    const isAnipang = this.attackerSide === 'anipang';
    for (const k of ['wide', 'haste', 'pierce', 'shield', 'laser']) {
      if (this.effects[k] > 0) {
        const info = POWERUP_INFO[k];
        list.push({ id: k, kind: 'buff', icon: info.icon, name: info.name, color: info.color, time: this.effects[k] });
      }
    }
    for (const k of DEBUFF_TYPES) {
      if (this.effects[k] > 0) {
        const info = DEBUFF_INFO[k];
        const displayName = isShooter ? info.shooterName : (isAnipang ? info.anipangName : info.name);
        list.push({
          id: k,
          kind: 'debuff',
          icon: info.icon,
          name: displayName,
          color: info.color,
          time: this.effects[k],
        });
      }
    }
    return list;
  }

  // ==================== TETRIS CORE ====================
  isValidPosition(type, rot, x, y) {
    const cells = getPieceCells(type, rot, x, y);
    for (const [cx, cy] of cells) {
      if (cx < 0 || cx >= COLS || cy < 0 || cy >= ROWS) return false;
      if (this.tetrisGrid[cy][cx] !== null) return false;
    }
    return true;
  }

  getGhostY() {
    if (!this.activePiece) return 0;
    let gy = this.activePiece.y;
    while (this.isValidPosition(this.activePiece.type, this.activePiece.rot, this.activePiece.x, gy - 1)) gy--;
    return gy;
  }

  _spawnNextPiece() {
    const type = this.nextQueue.shift();
    this.nextQueue.push(this._drawFromBag());
    const colorId = PIECE_NAMES.indexOf(type);
    const spawnX = 3;
    const spawnY = 18;
    this.activePiece = { type, rot: 0, x: spawnX, y: spawnY, colorId };
    this.fallTimer = 0;
    this.lockTimer = 0;
    this.lockResets = 0;
    this.holdUsed = false;

    if (!this.isValidPosition(type, 0, spawnX, spawnY)) {
      if (this.isValidPosition(type, 0, spawnX, spawnY + 1)) {
        this.activePiece.y = spawnY + 1;
      } else {
        this._endGame(this.attackerSide, '테트리스 진영 천장 초과 (TOP OUT!)');
      }
    }
  }

  movePiece(dx) {
    if (this.status !== 'playing' || !this.activePiece) return false;
    const p = this.activePiece;
    if (this.isValidPosition(p.type, p.rot, p.x + dx, p.y)) {
      p.x += dx;
      this._resetLockIfGrounded();
      this.onEvent({ type: 'tetris_move' });
      return true;
    }
    return false;
  }

  rotatePiece(dir = 1) {
    if (this.status !== 'playing' || !this.activePiece) return false;
    const p = this.activePiece;
    const oldRot = p.rot;
    const newRot = (((oldRot + dir) % 4) + 4) % 4;
    if (p.type === 'O') return true;
    const key = `${oldRot}>${newRot}`;
    const kicks = p.type === 'I' ? KICKS_I[key] : (p.type === 'D2' ? KICKS_D2[key] : KICKS_JLSTZ[key]);
    for (const [kx, ky] of kicks) {
      if (this.isValidPosition(p.type, newRot, p.x + kx, p.y + ky)) {
        p.x += kx;
        p.y += ky;
        p.rot = newRot;
        this._resetLockIfGrounded();
        this.onEvent({ type: 'tetris_rotate' });
        return true;
      }
    }
    return false;
  }

  softDropStep() {
    if (this.status !== 'playing' || !this.activePiece) return false;
    const p = this.activePiece;
    if (this.isValidPosition(p.type, p.rot, p.x, p.y - 1)) {
      p.y -= 1;
      this.fallTimer = 0;
      return true;
    }
    return false;
  }

  hardDrop() {
    if (this.status !== 'playing' || !this.activePiece) return;
    const p = this.activePiece;
    let dropped = 0;
    while (this.isValidPosition(p.type, p.rot, p.x, p.y - 1)) {
      p.y -= 1;
      dropped++;
    }
    this.onEvent({ type: 'tetris_hard_drop', dropped });
    this._lockActivePiece();
  }

  holdActivePiece() {
    if (this.status !== 'playing' || !this.activePiece || this.holdUsed) return false;
    const currentType = this.activePiece.type;
    if (this.holdPiece === null) {
      this.holdPiece = currentType;
      this._spawnNextPiece();
    } else {
      const swapped = this.holdPiece;
      this.holdPiece = currentType;
      const colorId = PIECE_NAMES.indexOf(swapped);
      this.activePiece = { type: swapped, rot: 0, x: 3, y: 18, colorId };
      this.fallTimer = 0;
      this.lockTimer = 0;
      this.lockResets = 0;
      // 홀드에서 꺼낸 블록도 스폰과 동일하게 위치 검사 (기존 블록과 겹침 방지)
      if (!this.isValidPosition(swapped, 0, 3, 18)) {
        if (this.isValidPosition(swapped, 0, 3, 19)) {
          this.activePiece.y = 19;
        } else {
          this.holdUsed = true;
          this._endGame(this.attackerSide, '테트리스 진영 천장 초과 (TOP OUT!)');
          return true;
        }
      }
    }
    this.holdUsed = true;
    this.onEvent({ type: 'tetris_hold' });
    return true;
  }

  _resetLockIfGrounded() {
    if (!this.activePiece) return;
    const p = this.activePiece;
    if (!this.isValidPosition(p.type, p.rot, p.x, p.y - 1) && this.lockResets < 12) {
      this.lockTimer = 0;
      this.lockResets++;
    }
  }

  _lockActivePiece() {
    const p = this.activePiece;
    if (!p) return;
    const cells = getPieceCells(p.type, p.rot, p.x, p.y);
    for (const [cx, cy] of cells) {
      if (cy >= 0 && cy < ROWS && cx >= 0 && cx < COLS) {
        this.tetrisGrid[cy][cx] = {
          state: 'unfinished',
          colorId: p.colorId,
          hp: 1,
          maxHp: 1,
          hitFlash: 0,
          squash: 1.0,
          seed: Math.random(),
        };
      }
    }
    this.onEvent({ type: 'tetris_lock' });
    this._resolveLineCompletions();
    if (this.status === 'playing') this._spawnNextPiece();
  }

  _triggerTetrisDebuffs(count, bonusDur, puyoPopY, frontY) {
    const inactive = DEBUFF_TYPES.filter((d) => this.effects[d] <= 0.5);
    const pool = inactive.length >= count ? [...inactive] : [...DEBUFF_TYPES];
    const applied = [];
    const isShooter = this.attackerSide === 'shooter';
    const isAnipang = this.attackerSide === 'anipang';

    for (let i = 0; i < count && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const debuff = pool.splice(idx, 1)[0];
      const info = DEBUFF_INFO[debuff];
      this.effects[debuff] = Math.max(this.effects[debuff], info.dur + bonusDur);
      if (debuff === 'shrink') this.effects.wide = 0;
      if (debuff === 'ballSlow') {
        this.effects.haste = 0;
        if (isAnipang) this._freezeAnipangTiles(4 + Math.floor(Math.random() * 3));
      }
      const displayName = isShooter ? info.shooterName : (isAnipang ? info.anipangName : info.name);
      applied.push({ ...info, displayName });
      this.debuffsSent++;
    }

    if (applied.length > 0) {
      const text = applied.map((a) => `${a.icon}${a.displayName}`).join(' + ');
      this._spawnPopup(COLS / 2, Math.min(18, puyoPopY + 1.1), `방해: ${text}`, applied[0].color, 'puyo', 1.02);
      this._spawnPopup(COLS / 2, Math.min(13.5, frontY + 1.3), `디버프! ${text}`, applied[0].color, 'pit', 1.12);
      this.onEvent({ type: 'debuff', debuffs: applied });
      return text;
    }
    return '';
  }

  _resolveLineCompletions() {
    const clearedRows = [];
    for (let r = 0; r < ROWS; r++) {
      if (this.tetrisGrid[r].every((cell) => cell !== null)) clearedRows.push(r);
    }
    const k = clearedRows.length;
    if (k === 0) return;

    this.tetrisChain = this.tetrisChainTimer > 0 ? this.tetrisChain + 1 : 1;
    this.tetrisChainTimer = 9.0;
    this.tetrisLinesTotal += k;

    const clearedColorRows = clearedRows.map((r) => this.tetrisGrid[r].map((cell) => cell.colorId));
    for (const r of clearedRows) {
      this.lineClearFlashes.push({ r, alpha: 1.0 });
      for (let c = 0; c < COLS; c++) this._spawnParticles(c + 0.5, r + 0.5, '#ffbe0b', 3, 'puyo');
    }

    // 1) Clear completed rows from tetrisGrid & drop upper blocks down
    const removedSet = new Set(clearedRows);
    const remaining = [];
    for (let r = 0; r < ROWS; r++) {
      if (!removedSet.has(r)) remaining.push(this.tetrisGrid[r]);
    }
    while (remaining.length < ROWS) remaining.push(Array(COLS).fill(null));
    this.tetrisGrid = remaining;

    // 2) Push k new Complete rows into pitGrid at row 0..k-1
    const nextPit = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    for (let r = 0; r < ROWS - k; r++) nextPit[r + k] = this.pitGrid[r];

    const isShooter = this.attackerSide === 'shooter';
    const isAnipang = this.attackerSide === 'anipang';
    for (let i = 0; i < k; i++) {
      const colors = clearedColorRows[i];
      for (let c = 0; c < COLS; c++) {
        // 종목별 벽돌 체력 밸런싱 (테트리스 vs 슈터 4배, 타자 vs 슈터 1배, 애니팡 다회 타격)
        let hp = isShooter ? 3 : (isAnipang ? 4 : 1);
        let isTurret = false;
        if (k === 2) {
          hp = isShooter
            ? ((c + i) % 2 === 0 ? 4 : 3)
            : (isAnipang ? ((c + i) % 2 === 0 ? 5 : 4) : ((c + i) % 3 === 0 ? 2 : 1));
          if (isShooter && (c === 2 || c === 7)) isTurret = true;
        } else if (k === 3) {
          hp = isShooter
            ? ((c + i) % 2 === 0 ? 5 : 4)
            : (isAnipang ? ((c + i) % 2 === 0 ? 6 : 5) : ((c + i) % 2 === 0 ? 2 : 1));
          if (isShooter && c % 3 === 1) isTurret = true;
        } else if (k >= 4) {
          hp = isShooter
            ? (i === 0 ? 6 : 5)
            : (isAnipang ? (i === 0 ? 7 : 6) : (i === 0 ? 3 : 2));
          if (isShooter && c % 2 === 0) isTurret = true;
        } else if (isShooter && c === Math.floor(Math.random() * COLS)) {
          isTurret = true;
        }
        if (this.tetrisChain >= 3 && (c + i) % 3 === 0) {
          hp += isShooter ? 2 : 1;
        }
        hp = this._brickHp(hp, true);

        nextPit[i][c] = {
          state: 'complete',
          colorId: colors ? colors[c] : (i + c) % 8,
          hp,
          maxHp: hp,
          armorHit: 0,
          hitFlash: 0.5,
          squash: 1.0,
          seed: Math.random(),
          isTurret,
          fireCd: 1.4 + Math.random() * 2.2,
        };
      }
    }
    // 서든데스: 새로 밀려오는 벽돌 줄에 단계마다 빈칸이 생겨 장기전 교착을 끝냅니다
    const holeBal = MATCHUP_BALANCE[this.matchup];
    const holesPerRow = holeBal ? Math.round((holeBal.suddenHoles || 0) * this.suddenDeathLevel) : 0;
    if (holesPerRow > 0) {
      for (let i = 0; i < k; i++) {
        const cols = [...Array(COLS).keys()];
        for (let h = 0; h < Math.min(holesPerRow, COLS - 1); h++) {
          const pick = cols.splice(Math.floor(Math.random() * cols.length), 1)[0];
          nextPit[i][pick] = null;
        }
      }
    }
    this.pitGrid = nextPit;
    this.pitPushAnim = Math.min(2.5, this.pitPushAnim + k);

    if (this.attackerSide === 'breakout') {
      for (const b of this.balls) {
        if (b.y < DEADLINE_ROW + 2) b.y = Math.min(PADDLE_Y - 1.0, b.y + k);
      }
      this._ejectOverlappingBalls();
    }

    if (this.tetrisChain >= 2) this._repairRandomHoles(Math.min(this.tetrisChain - 1, 3));

    const stats = this.getCompleteStats();
    const frontY = Math.max(1, stats.height);
    const puyoPopY = Math.max(2, clearedRows[clearedRows.length - 1] + 1);
    let debuffText = '';

    if (k === 1) {
      if (this.tetrisChain >= 2 || Math.random() < 0.65) {
        debuffText = this._triggerTetrisDebuffs(1, 0, puyoPopY, frontY);
      }
      const label = this.tetrisChain >= 2 ? `${this.tetrisChain} CHAIN! (+1줄)` : '적 전선 +1줄!';
      this._spawnPopup(COLS / 2, puyoPopY, label, this.tetrisChain >= 2 ? '#ffbe0b' : '#2ec4b6', 'puyo', 1.0);
      this.shakePit = Math.max(this.shakePit, 0.16);
    } else if (k === 2) {
      debuffText = this._triggerTetrisDebuffs(1, 1.5, puyoPopY, frontY);
      this._spawnPopup(COLS / 2, puyoPopY, 'DOUBLE! (+2줄 투하)', '#ffbe0b', 'puyo', 1.12);
      this.shakePit = Math.max(this.shakePit, 0.24);
    } else if (k === 3) {
      debuffText = this._triggerTetrisDebuffs(2, 1.0, puyoPopY, frontY);
      this._spawnPopup(COLS / 2, puyoPopY, 'TRIPLE! (+3줄 투하)', '#f59e0b', 'puyo', 1.2);
      this.shakePit = Math.max(this.shakePit, 0.4);
    } else {
      debuffText = this._triggerTetrisDebuffs(2, 2.0, puyoPopY, frontY);
      if (this.attackerSide === 'breakout') {
        for (const b of this.balls) {
          if (b.y < stats.height + 1.5) {
            b.y = Math.min(PADDLE_Y - 1.5, stats.height + 1.2);
            b.vy = Math.abs(b.vy);
          }
        }
      } else if (this.attackerSide === 'shooter') {
        // In Shooter mode, 4-line build also fires a spread barrage from front bricks!
        this._spawnEnemyBarrage(Math.min(frontY, 12), 5);
      } else if (this.attackerSide === 'anipang') {
        // In Anipang mode, 4-line Tetris freezes an extra frosty cluster!
        // (빙결 블록 디버프와 무관하게 유지되는 독립 빙결)
        this._freezeAnipangTiles(4, 6.0);
      }
      this.shockwaves.push({ x: COLS / 2, y: frontY, r: 0.5, maxR: 8.5, alpha: 1, color: '#ffbe0b', view: 'pit' });
      this.shakeTetris = 0.45;
      this.shakePit = 0.7;
      this._spawnPopup(COLS / 2, puyoPopY, 'FEVER!! (+4줄)', '#ff4d6d', 'puyo', 1.38);
    }

    const builderBadge = this.builderSide === 'typing' ? '⌨️ 타자게임' : `${TETRIS_ICON_HTML} 테트리스`;
    this._pushFeed(
      `${builderBadge} +${k}줄 투하${debuffText ? ` → ${debuffText}` : ''}`,
      k >= 3 ? '#ffbe0b' : '#38bdf8'
    );

    for (let c = 0; c < COLS; c++) {
      this._spawnParticles(c + 0.5, Math.max(0.5, frontY - 0.5), '#ffbe0b', 3, 'pit');
    }

    this.onEvent({ type: 'tetris_complete', lines: k, chain: this.tetrisChain });

    if (stats.height >= WIN_HEIGHT) {
      this._endGame(this.builderSide, `Complete 벽돌이 데드라인(${WIN_HEIGHT}줄)을 돌파했습니다!`);
    }
  }

  _repairRandomHoles(count) {
    const stats = this.getCompleteStats();
    if (stats.height <= 0) return;
    const holes = [];
    for (let r = 0; r < stats.height; r++) {
      for (let c = 0; c < COLS; c++) {
        if (this.pitGrid[r][c] === null) holes.push([r, c]);
      }
    }
    const isShooter = this.attackerSide === 'shooter';
    const baseHp = this._brickHp(isShooter ? 2 : (this.attackerSide === 'anipang' ? 3 : 1));
    for (let i = 0; i < count && holes.length > 0; i++) {
      const idx = Math.floor(Math.random() * holes.length);
      const [r, c] = holes.splice(idx, 1)[0];
      this.pitGrid[r][c] = {
        state: 'complete',
        colorId: (r + c) % 8,
        hp: baseHp,
        maxHp: baseHp,
        armorHit: 0,
        hitFlash: 0.6,
        squash: 1.0,
        seed: Math.random(),
        isTurret: false,
        fireCd: 2.0,
      };
      this._spawnParticles(c + 0.5, r + 0.5, '#2ec4b6', 6, 'pit');
    }
  }

  _ejectOverlappingBalls() {
    for (const b of this.balls) {
      const c = Math.floor(b.x);
      const r = Math.floor(b.y);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.pitGrid[r][c]) {
        let nr = r + 1;
        while (nr < ROWS - 2 && this.pitGrid[nr][c]) nr++;
        b.y = Math.min(PADDLE_Y - 0.8, nr + 0.5);
        b.vy = Math.abs(b.vy);
      }
    }
  }

  // ==================== BREAKOUT CONTROLS ====================
  _getPaddleSpeedFactor() {
    return this.effects.paddleSlow > 0 ? 0.48 : 1.0;
  }

  _getTargetPaddleWidth() {
    if (this.effects.wide > 0 && this.effects.shrink <= 0) return 3.85;
    if (this.effects.shrink > 0 && this.effects.wide <= 0) return 1.48;
    return BASE_PADDLE_W;
  }

  setPaddleTargetX(targetX, dt, maxSpeed = 55) {
    if (this.status !== 'playing') return;
    const halfW = this.paddle.w / 2;
    const clamped = Math.max(halfW, Math.min(COLS - halfW, targetX));
    const step = maxSpeed * this._getPaddleSpeedFactor() * dt;
    const diff = clamped - this.paddle.x;
    if (Math.abs(diff) <= step) {
      this.paddle.vx = diff / Math.max(dt, 0.001);
      this.paddle.x = clamped;
    } else {
      const dir = Math.sign(diff);
      this.paddle.vx = dir * maxSpeed * this._getPaddleSpeedFactor();
      this.paddle.x += dir * step;
    }
  }

  movePaddleByDir(dir, dt, speed = 26.0) {
    if (this.status !== 'playing') return;
    const halfW = this.paddle.w / 2;
    const nextX = this.paddle.x + dir * speed * this._getPaddleSpeedFactor() * dt;
    const clamped = Math.max(halfW, Math.min(COLS - halfW, nextX));
    this.paddle.vx = (clamped - this.paddle.x) / Math.max(dt, 0.001);
    this.paddle.x = clamped;
  }

  // ==================== RAIDEN FIGHTER CONTROLS ====================
  moveFighterByDir(dx, dy, dt, speed = 15.0) {
    if (this.status !== 'playing') return;
    const mag = Math.hypot(dx, dy);
    const nx = mag > 0 ? dx / mag : 0;
    const ny = mag > 0 ? dy / mag : 0;
    const effSpd = speed * this._getPaddleSpeedFactor();
    const f = this.fighter;
    const nextX = Math.max(0.55, Math.min(COLS - 0.55, f.x + nx * effSpd * dt));
    const nextY = Math.max(DEADLINE_ROW + 0.6, Math.min(ROWS - 0.65, f.y + ny * effSpd * dt));
    f.vx = (nextX - f.x) / Math.max(dt, 0.001);
    f.vy = (nextY - f.y) / Math.max(dt, 0.001);
    f.x = nextX;
    f.y = nextY;
  }

  setFighterTarget(tx, ty, dt, maxSpeed = 30.0) {
    if (this.status !== 'playing') return;
    const f = this.fighter;
    const cx = Math.max(0.55, Math.min(COLS - 0.55, tx));
    const cy = Math.max(DEADLINE_ROW + 0.6, Math.min(ROWS - 0.65, ty));
    const dx = cx - f.x;
    const dy = cy - f.y;
    const dist = Math.hypot(dx, dy);
    const step = maxSpeed * this._getPaddleSpeedFactor() * dt;
    if (dist <= step || dist < 0.001) {
      f.vx = dx / Math.max(dt, 0.001);
      f.vy = dy / Math.max(dt, 0.001);
      f.x = cx;
      f.y = cy;
    } else {
      f.vx = (dx / dist) * maxSpeed * this._getPaddleSpeedFactor();
      f.vy = (dy / dist) * maxSpeed * this._getPaddleSpeedFactor();
      f.x += (dx / dist) * step;
      f.y += (dy / dist) * step;
    }
  }

  triggerBomb() {
    if (this.status !== 'playing' || this.attackerSide !== 'shooter') return false;
    if (this.fighter.bombs <= 0) return false;
    this.fighter.bombs--;
    this.bombsUsed++;
    this.bombFlash = 1.0;
    this.shakePit = 0.85;
    this.shakeTetris = 0.3;

    // Clear all enemy bullets!
    for (const eb of this.enemyBullets) {
      this._spawnParticles(eb.x, eb.y, '#fbbf24', 4, 'pit');
    }
    this.enemyBullets = [];

    // Screen-wide nuclear blast shockwaves + 2 damage to every Complete brick!
    this.shockwaves.push({ x: this.fighter.x, y: this.fighter.y - 3, r: 0.5, maxR: 15, alpha: 1.0, color: '#ff5722', view: 'pit' });
    this.shockwaves.push({ x: COLS / 2, y: 6, r: 0.4, maxR: 12, alpha: 0.9, color: '#facc15', view: 'pit' });

    let destroyed = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (this.pitGrid[r][c]) {
          if (this._damageBrick(r, c, 2, '#ff5722', true)) destroyed++;
        }
      }
    }

    this._spawnPopup(COLS / 2, 10, `💣 MEGA BOMB! (${destroyed}개 격파)`, '#facc15', 'pit', 1.45);
    this._pushFeed(`✈️ 비행슈팅 💣 메가 폭탄! 벽돌 ${destroyed}개 격파`, '#fb923c');
    this.onEvent({ type: 'bomb_blast', destroyed });
    return true;
  }

  _fireRaidenMainWeapon() {
    const f = this.fighter;
    const lv = this.effects.shrink > 0 ? Math.max(1, f.weaponLv - 1) : f.weaponLv;
    const x = f.x;
    const y = f.y - 0.55;

    if (f.weapon === 'vulcan') {
      // Raiden Red Vulcan spread fan (1.0x speed: 10.5 cells/s)
      const patterns = {
        1: [0],
        2: [-0.08, 0.08],
        3: [-0.18, 0, 0.18],
        4: [-0.26, -0.09, 0.09, 0.26],
      };
      const angles = patterns[lv] || patterns[1];
      const spd = 10.5;
      for (const a of angles) {
        this.playerShots.push({
          kind: 'vulcan',
          x: x + a * 0.7,
          y,
          vx: Math.sin(a) * spd,
          vy: -Math.cos(a) * spd,
          dmg: 1,
          pierce: 0,
          color: '#ef4444',
          r: 0.17,
        });
      }
      this.onEvent({ type: 'vulcan_fire' });
    } else if (f.weapon === 'laser') {
      // Blue piercing laser beams (1.0x speed: 14.5 cells/s)
      const offsets = lv === 1 ? [0] : lv === 2 ? [-0.20, 0.20] : lv === 3 ? [-0.28, 0, 0.28] : [-0.36, -0.12, 0.12, 0.36];
      for (const ox of offsets) {
        this.playerShots.push({
          kind: 'laser',
          x: x + ox,
          y,
          vx: 0,
          vy: -14.5,
          dmg: lv >= 3 ? 2 : 1,
          pierce: lv >= 2 ? 1 : 0,
          color: '#38bdf8',
          r: 0.15 + lv * 0.02,
        });
      }
      this.onEvent({ type: 'blue_laser_fire' });
    } else {
      // Purple Homing Plasma Whip bolts (1.0x speed: 9.5 cells/s)
      const count = lv <= 2 ? 1 : 2;
      for (let i = 0; i < count; i++) {
        const spread = (i - (count - 1) / 2) * 0.5;
        this.playerShots.push({
          kind: 'plasma',
          x: x + spread * 0.4,
          y,
          vx: spread * 2.5,
          vy: -9.5,
          dmg: lv >= 2 ? 2 : 1,
          pierce: 0,
          color: '#c084fc',
          r: 0.21,
          homing: 10.0 + lv * 2.5,
          phase: Math.random() * Math.PI * 2,
        });
      }
      this.onEvent({ type: 'plasma_fire' });
    }
  }

  _fireRaidenMissiles() {
    const f = this.fighter;
    if (f.missileLv <= 0) return;
    const offsets = f.missileLv >= 2 ? [-0.52, 0, 0.52] : [-0.42, 0.42];
    for (const ox of offsets) {
      this.playerShots.push({
        kind: 'missile',
        x: f.x + ox,
        y: f.y,
        vx: ox * 1.8,
        vy: -7.5,
        dmg: 2,
        pierce: 0,
        color: '#f59e0b',
        r: 0.22,
        homing: 12.0,
        splash: true,
      });
    }
  }

  _spawnEnemyBarrage(y, count) {
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.24;
      const spd = 6.5;
      this.enemyBullets.push({
        x: COLS / 2 + (i - (count - 1) / 2) * 1.1,
        y: Math.min(DEADLINE_ROW, y),
        vx: Math.sin(spread) * spd,
        vy: Math.cos(spread) * spd,
        r: 0.21,
      });
    }
  }

  _collectShooterDrop(drop) {
    const f = this.fighter;
    this.itemsCollected++;
    if (drop.kind === 'weapon') {
      const targetWeapon = drop.weapon;
      const info = RAIDEN_WEAPON_INFO[targetWeapon];
      if (f.weapon === targetWeapon) {
        f.weaponLv = Math.min(4, f.weaponLv + 1);
        this._spawnPopup(f.x, f.y - 1.0, `${info.icon} ${info.name} Lv.${f.weaponLv}!`, info.color, 'pit', 1.15);
      } else {
        f.weapon = targetWeapon;
        this._spawnPopup(f.x, f.y - 1.0, `${info.icon} ${info.name} 장착!`, info.color, 'pit', 1.15);
      }
      this._spawnParticles(f.x, f.y, info.color, 10, 'pit');
      this.onEvent({ type: 'powerup' });
    } else if (drop.kind === 'missile') {
      f.missileLv = Math.min(2, f.missileLv + 1);
      this._spawnPopup(f.x, f.y - 1.0, `🚀 유도 미사일 Lv.${f.missileLv}!`, '#f59e0b', 'pit', 1.15);
      this._spawnParticles(f.x, f.y, '#f59e0b', 10, 'pit');
      this.onEvent({ type: 'powerup' });
    } else if (drop.kind === 'bomb') {
      f.bombs = Math.min(4, f.bombs + 1);
      this._spawnPopup(f.x, f.y - 1.0, `💣 메가 폭탄 +1 (${f.bombs})`, '#f43f5e', 'pit', 1.15);
      this._spawnParticles(f.x, f.y, '#f43f5e', 10, 'pit');
      this.onEvent({ type: 'powerup' });
    }
  }

  _hitFighter() {
    const f = this.fighter;
    if (f.invulnTimer > 0) return;
    f.invulnTimer = 2.0;
    f.weaponLv = Math.max(1, f.weaponLv - 1);
    this.shakePit = 0.55;
    this._spawnParticles(f.x, f.y, '#ef4444', 18, 'pit');
    this._spawnPopup(f.x, f.y - 1.0, '💥 피격! 무기 Lv -1', '#ef4444', 'pit', 1.15);
    this.onEvent({ type: 'fighter_hit' });
  }

  // ==================== BREAKOUT BALLS / ITEMS / FUSION ====================
  _spawnMainBall(withPenalty = false, angleOffset = null) {
    const offset = angleOffset !== null ? angleOffset : (Math.random() - 0.5) * 0.6;
    const angle = (-Math.PI / 2) + offset;
    const speed = 15.2 * this.getSpeedMultiplier();
    this.balls.push({
      id: this.ballIdSeq++,
      x: this.paddle.x,
      y: PADDLE_Y - PADDLE_H / 2 - BALL_RADIUS - 0.05,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS,
      isMain: true,
      isCompanion: false,
      element: this.activeImbue,
      elementCharges: this.activeImbue ? 3 : 0,
      fusion: null,
      pierceLeft: this.activeImbue === 'phantom' ? 3 : 0,
      ttl: Infinity,
      trail: [],
    });
    if (withPenalty) this._applyBallMissPenalty();
    this.onEvent({ type: 'ball_launch' });
  }

  _spawnCompanionBall(angleOffset = null) {
    const offset = angleOffset !== null ? angleOffset : (Math.random() - 0.5) * 0.7;
    const angle = (-Math.PI / 2) + offset;
    const speed = 14.6 * this.getSpeedMultiplier();
    this.balls.push({
      id: this.ballIdSeq++,
      x: this.paddle.x + (offset >= 0 ? 0.35 : -0.35),
      y: PADDLE_Y - PADDLE_H / 2 - BALL_RADIUS - 0.08,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS * 0.9,
      isMain: false,
      isCompanion: true,
      element: this.activeImbue,
      elementCharges: this.activeImbue ? 2 : 0,
      fusion: null,
      pierceLeft: this.activeImbue === 'phantom' ? 2 : 0,
      ttl: Infinity,
      trail: [],
    });
  }

  _applyBallMissPenalty() {
    const stats = this.getCompleteStats();
    if (stats.count === 0) return;
    const candidates = [];
    for (let r = Math.max(0, stats.height - 2); r < stats.height; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.pitGrid[r][c];
        if (cell && cell.hp < 3) candidates.push([r, c, cell]);
      }
    }
    for (let i = 0; i < 2 && candidates.length > 0; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const [r, c, cell] = candidates.splice(idx, 1)[0];
      cell.hp++;
      cell.maxHp = Math.max(cell.maxHp, cell.hp);
      cell.hitFlash = 0.6;
      this._spawnParticles(c + 0.5, r + 0.5, '#f59e0b', 5, 'pit');
    }
    this._spawnPopup(this.paddle.x, PADDLE_Y - 1.2, '재장전! (적 벽돌 강화)', '#ef4444', 'pit', 0.95);
  }

  _collectPowerup(pu) {
    const info = POWERUP_INFO[pu.type];
    this.itemsCollected++;
    this._spawnParticles(pu.x, PADDLE_Y, info.color, 12, 'pit');
    this._spawnPopup(pu.x, PADDLE_Y - 1.1, `${info.icon} ${info.name}!`, info.color, 'pit', 1.15);
    this._pushFeed(`🔥 벽돌깨기 아이템 획득: ${info.icon} ${info.name}`, info.color);
    this.onEvent({ type: 'powerup', powerup: pu.type });

    switch (pu.type) {
      case 'wide': this.effects.shrink = 0; this.effects.wide = info.dur; break;
      case 'multi':
        this._spawnBabyBall(this.paddle.x - 0.3, PADDLE_Y - 0.6, this.activeImbue);
        this._spawnBabyBall(this.paddle.x + 0.3, PADDLE_Y - 0.6, this.activeImbue);
        break;
      case 'haste': this.effects.ballSlow = 0; this.effects.haste = info.dur; break;
      case 'pierce': this.effects.pierce = info.dur; break;
      case 'shield': this.effects.shield = info.dur; this.effects.shieldSaves = 3; break;
      case 'laser': this.effects.laser = info.dur; this.laserCooldown = 0.05; break;
    }
  }

  triggerFusion() {
    if (this.status !== 'playing' || this.matchup !== 'breakout' || this.elementSlots.length < 2) return false;
    const [e1, e2] = this.elementSlots;
    const recipe = getFusionRecipe(e1, e2);
    this.elementSlots = [];
    this.fusionsUsed++;

    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 0.45;
    const speed = 16.8 * this.getSpeedMultiplier();
    const pierceMap = { void_piercer: 6, magma_drill: 4, holy_laser: 4, ghost_volley: 4 };

    this.balls.push({
      id: this.ballIdSeq++,
      x: this.paddle.x,
      y: PADDLE_Y - PADDLE_H / 2 - 0.35,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS * 1.22,
      isMain: false,
      isCompanion: false,
      element: null,
      elementCharges: 0,
      fusion: recipe.id,
      fusionColor: recipe.color,
      pierceLeft: pierceMap[recipe.id] || 0,
      splitCharges: (recipe.id === 'swarm_nova' || recipe.id === 'cluster_bomb' || recipe.id === 'arc_swarm' || recipe.id === 'ghost_volley') ? 2 : 0,
      ttl: 9.5,
      trail: [],
    });

    this.shockwaves.push({ x: this.paddle.x, y: PADDLE_Y - 0.3, r: 0.3, maxR: 4.0, alpha: 1, color: recipe.color, view: 'pit' });
    this.shakePit = Math.max(this.shakePit, 0.35);
    this._spawnPopup(this.paddle.x, PADDLE_Y - 1.4, `FUSION: ${recipe.name}!`, recipe.color, 'pit', 1.2);
    this._pushFeed(`🔥 벽돌깨기 퓨전 발동: ⚡ ${recipe.name}!`, recipe.color);
    this.onEvent({ type: 'fusion', recipe });
    return true;
  }

  _spawnBabyBall(x, y, element = null) {
    if (this.balls.length >= 12) return;
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.4;
    const speed = 14.2 * this.getSpeedMultiplier();
    this.balls.push({
      id: this.ballIdSeq++,
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: BALL_RADIUS * 0.8,
      isMain: false,
      isCompanion: false,
      element,
      elementCharges: element ? 2 : 0,
      fusion: null,
      pierceLeft: 0,
      ttl: 10.0,
      trail: [],
    });
  }

  _damageBrick(r, c, dmg = 1, sourceColor = '#ffffff', ignoreArmor = false) {
    if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
    const cell = this.pitGrid[r][c];
    if (!cell) return false;

    if (!ignoreArmor && this.effects.armor > 0 && dmg === 1) {
      if (cell.armorHit < 1) {
        cell.armorHit = 1;
        cell.hitFlash = 0.85;
        this._spawnPopup(c + 0.5, r + 0.5, '방어!', '#eab308', 'pit', 0.76);
        this._spawnParticles(c + 0.5, r + 0.5, '#eab308', 3, 'pit');
        this.onEvent({ type: 'brick_hit', r, c, hp: cell.hp });
        return false;
      } else {
        cell.armorHit = 0;
      }
    }

    cell.hp -= dmg;
    cell.hitFlash = 1.0;

    if (this.attackerSide === 'breakout' || cell.hp <= 0 || dmg >= 2) {
      this._spawnPopup(c + 0.5, r + 0.5, `-${dmg}`, sourceColor, 'pit', 0.82);
    }
    this._spawnParticles(c + 0.5, r + 0.5, sourceColor, cell.hp <= 0 ? 10 : 3, 'pit');

    if (cell.hp <= 0) {
      this.pitGrid[r][c] = null;
      this.bricksBrokenTotal++;
      this.onEvent({ type: 'brick_break', r, c });

      if (this.attackerSide === 'breakout') {
        if (this.powerups.length < 3 && (cell.maxHp >= 3 ? Math.random() < 0.55 : Math.random() < 0.16)) {
          const type = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
          this.powerups.push({ x: c + 0.5, y: r + 0.5, vy: 4.7, type, phase: Math.random() * Math.PI * 2 });
        } else if (cell.maxHp >= 2 || Math.random() < 0.55) {
          this.gems.push({
            x: c + 0.5, y: r + 0.5, vy: 5.8 + Math.random() * 1.5,
            value: cell.maxHp >= 2 ? 2 : 1,
            color: cell.maxHp >= 2 ? '#facc15' : '#38bdf8',
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else if (this.attackerSide === 'shooter') {
        // Raiden Shooter Drops (color-cycling weapon crystal / Missile / Bomb!)
        if (this.shooterDrops.length < 4 && (cell.isTurret ? Math.random() < 0.65 : Math.random() < 0.14)) {
          const roll = Math.random();
          if (roll < 0.60) {
            const wIdx = Math.floor(Math.random() * RAIDEN_WEAPONS.length);
            this.shooterDrops.push({
              kind: 'weapon',
              weaponIdx: wIdx,
              weapon: RAIDEN_WEAPONS[wIdx],
              cycleTimer: 2.1,
              x: c + 0.5, y: r + 0.5, vy: 3.9, phase: Math.random() * Math.PI * 2,
            });
          } else if (roll < 0.84) {
            this.shooterDrops.push({ kind: 'missile', x: c + 0.5, y: r + 0.5, vy: 4.1, phase: Math.random() * Math.PI * 2 });
          } else {
            this.shooterDrops.push({ kind: 'bomb', x: c + 0.5, y: r + 0.5, vy: 4.1, phase: Math.random() * Math.PI * 2 });
          }
        }
      }
      return true;
    } else {
      this.onEvent({ type: 'brick_hit', r, c, hp: cell.hp });
      return false;
    }
  }

  _applyBallSpecialEffect(ball, hitR, hitC) {
    if (ball.element) {
      if (ball.element === 'fire') this._explodeArea(hitR, hitC, 1, 1, 1, '#ff5722');
      else if (ball.element === 'lightning') this._chainLightning(hitR, hitC, 2, 1, '#38bdf8');
      else if (ball.element === 'split') {
        this._spawnBabyBall(ball.x, ball.y, null);
        this._spawnBabyBall(ball.x, ball.y, null);
      }
      ball.elementCharges = (ball.elementCharges || 1) - 1;
      if (ball.elementCharges <= 0) ball.element = null;
    }
    if (!ball.fusion) return;
    switch (ball.fusion) {
      case 'inferno': this._explodeArea(hitR, hitC, 2, 1, 1, '#ff3d00'); break;
      case 'thunderstorm': this._chainLightning(hitR, hitC, 5, 1, '#0ea5e9'); break;
      case 'swarm_nova':
        if (ball.splitCharges > 0) { ball.splitCharges--; for (let i = 0; i < 3; i++) this._spawnBabyBall(ball.x, ball.y, null); }
        break;
      case 'plasma_storm':
        this._explodeArea(hitR, hitC, 1, 1, 1, '#facc15');
        this._chainLightning(hitR, hitC, 3, 1, '#38bdf8');
        break;
      case 'cluster_bomb':
        this._explodeArea(hitR, hitC, 1, 1, 1, '#fb923c');
        if (ball.splitCharges > 0) { ball.splitCharges--; this._spawnBabyBall(ball.x, ball.y, 'fire'); this._spawnBabyBall(ball.x, ball.y, 'fire'); }
        break;
      case 'magma_drill': this._explodeArea(hitR, hitC, 1, 1, 1, '#f43f5e'); break;
      case 'arc_swarm':
        this._chainLightning(hitR, hitC, 2, 1, '#2dd4bf');
        if (ball.splitCharges > 0) { ball.splitCharges--; this._spawnBabyBall(ball.x, ball.y, 'lightning'); this._spawnBabyBall(ball.x, ball.y, 'lightning'); }
        break;
      case 'holy_laser': this._chainLightning(hitR, hitC, 3, 1, '#fef08a'); break;
      case 'ghost_volley':
        if (ball.splitCharges > 0) { ball.splitCharges--; this._spawnBabyBall(ball.x, ball.y, null); this._spawnBabyBall(ball.x, ball.y, null); }
        break;
    }
  }

  _explodeArea(cr, cc, rx, ry, dmg, color) {
    this.shockwaves.push({ x: cc + 0.5, y: cr + 0.5, r: 0.2, maxR: Math.max(rx, ry) + 0.9, alpha: 0.9, color, view: 'pit' });
    for (let dr = -ry; dr <= ry; dr++) {
      for (let dc = -rx; dc <= rx; dc++) {
        if (dr === 0 && dc === 0) continue;
        this._damageBrick(cr + dr, cc + dc, dmg, color, true);
      }
    }
    this.shakePit = Math.max(this.shakePit, 0.22);
    this.onEvent({ type: 'explosion' });
  }

  _chainLightning(cr, cc, jumps, dmg, color) {
    let curR = cr, curC = cc;
    const visited = new Set([`${cr},${cc}`]);
    for (let j = 0; j < jumps; j++) {
      let best = null, bestDist = Infinity;
      for (let r = Math.max(0, curR - 2); r <= Math.min(ROWS - 1, curR + 2); r++) {
        for (let c = Math.max(0, curC - 3); c <= Math.min(COLS - 1, curC + 3); c++) {
          const key = `${r},${c}`;
          if (visited.has(key)) continue;
          if (this.pitGrid[r][c]) {
            const d = Math.hypot(r - curR, c - curC);
            if (d < bestDist) { bestDist = d; best = [r, c]; }
          }
        }
      }
      if (!best) break;
      const [nr, nc] = best;
      visited.add(`${nr},${nc}`);
      this.lightningArcs.push({ x1: curC + 0.5, y1: curR + 0.5, x2: nc + 0.5, y2: nr + 0.5, alpha: 1.0, color });
      this._damageBrick(nr, nc, dmg, color, true);
      curR = nr; curC = nc;
    }
    this.onEvent({ type: 'lightning' });
  }

  _collectGem(gem) {
    this.xp += gem.value;
    this._spawnParticles(gem.x, PADDLE_Y, gem.color, 6, 'pit');
    this.onEvent({ type: 'gem_pickup' });

    if (this.xp >= this.xpMax) {
      this.xp -= this.xpMax;
      const elem = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];
      if (this.elementSlots.length < 2) this.elementSlots.push(elem);
      else { this.elementSlots[0] = this.elementSlots[1]; this.elementSlots[1] = elem; }
      this.activeImbue = elem;
      this.imbueTimer = 8.0;
      const info = ELEMENT_INFO[elem];
      this._spawnPopup(this.paddle.x, PADDLE_Y - 1.0, `${info.icon} ${info.name} 충전!`, info.color, 'pit', 1.05);
      this.onEvent({ type: 'element_gain', element: elem });
    }
  }

  // ==================== MAIN FIXED-TIMESTEP UPDATE ====================
  step(dt) {
    if (this.status !== 'playing') return;
    this.time += dt;
    const speedMult = this.getSpeedMultiplier();
    this.suddenDeathLevel = this.time >= 75 ? Math.min(3, Math.floor((this.time - 75) / 30) + 1) : 0;

    for (const k of ['wide', 'haste', 'pierce', 'shield', 'laser', 'armor', 'ballSlow', 'paddleSlow', 'blind', 'shrink']) {
      if (this.effects[k] > 0) this.effects[k] = Math.max(0, this.effects[k] - dt);
    }
    this.paddle.slowTimer = this.effects.paddleSlow;
    this.pitPushAnim = Math.max(0, this.pitPushAnim - dt * 7.0);
    this.bombFlash = Math.max(0, this.bombFlash - dt * 2.8);
    this.typingMissFlash = Math.max(0, this.typingMissFlash - dt * 3.0);
    this.typingResetFlash = Math.max(0, this.typingResetFlash - dt * 3.0);

    if (this.tetrisChainTimer > 0) {
      this.tetrisChainTimer -= dt;
      if (this.tetrisChainTimer <= 0) this.tetrisChain = 0;
    }
    if (this.paddle.hitFlash > 0) this.paddle.hitFlash = Math.max(0, this.paddle.hitFlash - dt * 4);
    if (this.imbueTimer > 0) {
      this.imbueTimer -= dt;
      if (this.imbueTimer <= 0) this.activeImbue = null;
    }
    this.shakeTetris = Math.max(0, this.shakeTetris - dt * 2.2);
    this.shakePit = Math.max(0, this.shakePit - dt * 2.2);

    let maxTetrisRow = -1;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const tc = this.tetrisGrid[r][c];
        if (tc) {
          if (tc.squash > 0) tc.squash = Math.max(0, tc.squash - dt * 5.0);
          if (tc.fallAnim > 0) tc.fallAnim = Math.max(0, tc.fallAnim - dt * 44.0);
          if (r > maxTetrisRow) maxTetrisRow = r;
        }
        const pc = this.pitGrid[r][c];
        if (pc) {
          if (pc.hitFlash > 0) pc.hitFlash = Math.max(0, pc.hitFlash - dt * 4.5);
          if (pc.squash > 0) pc.squash = Math.max(0, pc.squash - dt * 5.0);
          if (this.effects.armor <= 0 && pc.armorHit > 0) pc.armorHit = 0;
        }
      }
    }
    this.tetrisDanger = maxTetrisRow >= (this.builderSide === 'typing' ? 13 : 15);

    for (let i = this.lineClearFlashes.length - 1; i >= 0; i--) {
      this.lineClearFlashes[i].alpha -= dt * 4.0;
      if (this.lineClearFlashes[i].alpha <= 0) this.lineClearFlashes.splice(i, 1);
    }

    // 1) Tetris gravity & lock delay (테트리스 진영 전용)
    if (this.builderSide === 'tetris' && this.activePiece) {
      const gravityInterval = Math.max(0.22, 0.72 / speedMult);
      const p = this.activePiece;
      if (this.isValidPosition(p.type, p.rot, p.x, p.y - 1)) {
        this.lockTimer = 0;
        this.fallTimer += dt;
        if (this.fallTimer >= gravityInterval) {
          this.fallTimer -= gravityInterval;
          p.y -= 1;
        }
      } else {
        this.lockTimer += dt;
        if (this.lockTimer >= 0.52) {
          this._lockActivePiece();
          if (this.status !== 'playing') return;
        }
      }
    }

    const prevCompleteHeight = this.getCompleteStats().height;

    if (this.attackerSide === 'breakout') {
      this._stepBreakout(dt, speedMult);
    } else if (this.attackerSide === 'shooter') {
      this._stepShooter(dt, speedMult);
    } else {
      this._stepAnipang(dt, speedMult);
    }

    // Check attacker victory & frontline pushback
    const stats = this.getCompleteStats();
    if (stats.count === 0) {
      const msg = this.attackerSide === 'shooter'
        ? '모든 적 요새 벽돌을 완파했습니다! (0개 달성)'
        : (this.attackerSide === 'anipang'
          ? '애니팡 콤보로 모든 벽돌을 격파했습니다! (0개 달성)'
          : '모든 Complete 벽돌을 파괴했습니다! (0개 달성)');
      this._endGame(this.attackerSide, msg);
      return;
    }
    if (stats.height < prevCompleteHeight) {
      this._spawnPopup(COLS / 2, stats.height + 0.8, '전선 돌파!', '#38bdf8', 'pit', 1.1);
    }

    this._stepFx(dt);
  }

  // 파티클·팝업·번개·충격파 등 시각 효과 갱신 (모든 대결 모드 공용)
  _stepFx(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.y += pop.vy * dt; pop.life -= dt;
      if (pop.life <= 0) this.popups.splice(i, 1);
    }
    for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
      this.lightningArcs[i].alpha -= dt * 4.5;
      if (this.lightningArcs[i].alpha <= 0) this.lightningArcs.splice(i, 1);
    }
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 8) + dt * 4;
      sw.alpha -= dt * 2.4;
      if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
    }
  }

  _stepBreakout(dt, speedMult) {
    const targetW = this._getTargetPaddleWidth();
    this.paddle.w += (targetW - this.paddle.w) * Math.min(1, dt * 10);
    const halfW = this.paddle.w / 2;
    this.paddle.x = Math.max(halfW, Math.min(COLS - halfW, this.paddle.x));

    if (this.reloadTimer > 0) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) this._spawnMainBall(false);
    }
    const hasCompanion = this.balls.some((b) => b.isCompanion);
    if (!hasCompanion) {
      if (this.companionReloadTimer <= 0) this.companionReloadTimer = 4.5;
      else {
        this.companionReloadTimer -= dt;
        if (this.companionReloadTimer <= 0) this._spawnCompanionBall();
      }
    } else this.companionReloadTimer = 0;

    if (this.effects.laser > 0) {
      this.laserCooldown -= dt;
      if (this.laserCooldown <= 0) {
        this.laserCooldown = 0.42;
        this.lasers.push({ x: Math.max(0.2, this.paddle.x - this.paddle.w / 2 + 0.2), y: PADDLE_Y - 0.4, vy: -26.0 });
        this.lasers.push({ x: Math.min(COLS - 0.2, this.paddle.x + this.paddle.w / 2 - 0.2), y: PADDLE_Y - 0.4, vy: -26.0 });
        this.onEvent({ type: 'laser_fire' });
      }
    }
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const lz = this.lasers[i];
      lz.y += lz.vy * dt;
      const c = Math.floor(lz.x), r = Math.floor(lz.y);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.pitGrid[r][c]) {
        this._damageBrick(r, c, 1, '#f43f5e');
        this.lasers.splice(i, 1);
        continue;
      }
      if (lz.y < -0.5) this.lasers.splice(i, 1);
    }

    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pu = this.powerups[i];
      pu.y += pu.vy * dt; pu.phase += dt * 6;
      if (pu.y >= PADDLE_Y - PADDLE_H / 2 - 0.35 && pu.y <= PADDLE_Y + PADDLE_H / 2 + 0.45 && Math.abs(pu.x - this.paddle.x) <= this.paddle.w / 2 + 0.5) {
        this._collectPowerup(pu);
        this.powerups.splice(i, 1);
        continue;
      }
      if (pu.y > ROWS + 0.5) this.powerups.splice(i, 1);
    }

    for (let i = this.gems.length - 1; i >= 0; i--) {
      const g = this.gems[i];
      g.y += g.vy * dt; g.phase += dt * 7;
      if (g.y > PADDLE_Y - 2.6 && Math.abs(g.x - this.paddle.x) < this.paddle.w * 1.15) {
        g.x += (this.paddle.x - g.x) * Math.min(1, dt * 10);
      }
      if (g.y >= PADDLE_Y - PADDLE_H / 2 - 0.3 && g.y <= PADDLE_Y + PADDLE_H / 2 + 0.4 && Math.abs(g.x - this.paddle.x) <= this.paddle.w / 2 + 0.5) {
        this._collectGem(g);
        this.gems.splice(i, 1);
        continue;
      }
      if (g.y > ROWS + 0.5) this.gems.splice(i, 1);
    }

    let ballSpeedFactor = 1.0;
    if (this.effects.haste > 0) ballSpeedFactor *= 1.38;
    if (this.effects.ballSlow > 0) ballSpeedFactor *= 0.55;
    const ballBal = (MATCHUP_BALANCE[this.matchup] && MATCHUP_BALANCE[this.matchup].ballSpeed) || 1;
    const targetSpeed = 15.0 * speedMult * ballSpeedFactor * ballBal;
    const globalPierce = this.effects.pierce > 0;

    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      if (Number.isFinite(b.ttl)) {
        b.ttl -= dt;
        if (b.ttl <= 0) {
          this._spawnParticles(b.x, b.y, b.fusionColor || '#fff', 6, 'pit');
          this.balls.splice(i, 1);
          continue;
        }
      }

      const curSpd = Math.hypot(b.vx, b.vy);
      const desired = b.fusion ? targetSpeed * 1.15 : targetSpeed;
      if (curSpd > 0.001) {
        const blend = curSpd + (desired - curSpd) * Math.min(1, dt * 4.5);
        b.vx = (b.vx / curSpd) * blend;
        b.vy = (b.vy / curSpd) * blend;
      }

      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > (b.fusion || globalPierce || this.effects.haste > 0 ? 14 : 9)) b.trail.shift();

      const dist = Math.hypot(b.vx * dt, b.vy * dt);
      const subSteps = Math.max(1, Math.ceil(dist / 0.14));
      const subDt = dt / subSteps;

      let removed = false;
      for (let s = 0; s < subSteps; s++) {
        b.x += b.vx * subDt;
        b.y += b.vy * subDt;

        if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); this.onEvent({ type: 'wall_bounce' }); }
        else if (b.x + b.r > COLS) { b.x = COLS - b.r; b.vx = -Math.abs(b.vx); this.onEvent({ type: 'wall_bounce' }); }
        if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); this.onEvent({ type: 'wall_bounce' }); }

        const pTop = PADDLE_Y - PADDLE_H / 2, pBot = PADDLE_Y + PADDLE_H / 2;
        const pLeft = this.paddle.x - this.paddle.w / 2, pRight = this.paddle.x + this.paddle.w / 2;
        if (b.vy > 0 && b.y + b.r >= pTop && b.y - b.r <= pBot && b.x + b.r >= pLeft && b.x - b.r <= pRight) {
          b.y = pTop - b.r - 0.005;
          const offset = Math.max(-1, Math.min(1, (b.x - this.paddle.x) / (this.paddle.w / 2)));
          const bounceAngle = -Math.PI / 2 + offset * ((64 * Math.PI) / 180);
          const spd = Math.hypot(b.vx, b.vy);
          b.vx = Math.cos(bounceAngle) * spd;
          b.vy = Math.sin(bounceAngle) * spd;
          this.paddle.hitFlash = 1.0;
          if ((b.isMain || b.isCompanion) && this.activeImbue && !b.element) {
            b.element = this.activeImbue;
            b.elementCharges = b.isMain ? 3 : 2;
            if (this.activeImbue === 'phantom') b.pierceLeft = 3;
          }
          this._spawnParticles(b.x, pTop, '#facc15', 5, 'pit');
          this.onEvent({ type: 'paddle_bounce' });
        }

        if (this.effects.shield > 0 && b.vy > 0 && b.y + b.r >= 21.55) {
          b.y = 21.55 - b.r - 0.02;
          b.vy = -Math.abs(b.vy);
          this.effects.shieldSaves = Math.max(0, this.effects.shieldSaves - 1);
          if (this.effects.shieldSaves <= 0) this.effects.shield = 0;
          this._spawnParticles(b.x, 21.5, '#38bdf8', 10, 'pit');
          this._spawnPopup(b.x, 20.8, '🛡 방벽 세이브!', '#38bdf8', 'pit', 0.9);
          this.onEvent({ type: 'paddle_bounce' });
        }

        const minC = Math.max(0, Math.floor(b.x - b.r)), maxC = Math.min(COLS - 1, Math.floor(b.x + b.r));
        const minR = Math.max(0, Math.floor(b.y - b.r)), maxR = Math.min(ROWS - 1, Math.floor(b.y + b.r));
        let hitCell = null, hitOverlap = Infinity, hitAxis = 'y';
        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const cell = this.pitGrid[r][c];
            if (!cell) continue;
            const dx = b.x - Math.max(c, Math.min(b.x, c + 1));
            const dy = b.y - Math.max(r, Math.min(b.y, r + 1));
            const d2 = dx * dx + dy * dy;
            if (d2 < b.r * b.r && d2 < hitOverlap) {
              hitOverlap = d2; hitCell = { r, c, dx, dy };
              hitAxis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
            }
          }
        }

        if (hitCell) {
          const { r, c, dx, dy } = hitCell;
          const cellKey = `${r},${c}`;
          const isPiercing = globalPierce || b.pierceLeft > 0;
          if (!isPiercing || b.lastPierceKey !== cellKey) {
            b.lastPierceKey = isPiercing ? cellKey : null;
            const color = globalPierce ? '#e879f9' : (b.fusionColor || (b.element ? ELEMENT_INFO[b.element].color : '#fef08a'));
            const dmg = b.fusion ? 2 : 1;
            this._damageBrick(r, c, dmg, color, globalPierce);
            this._applyBallSpecialEffect(b, r, c);

            if (globalPierce) { /* pass through */ }
            else if (b.pierceLeft > 0) b.pierceLeft--;
            else {
              if (hitAxis === 'x') { b.vx = dx >= 0 ? Math.abs(b.vx) : -Math.abs(b.vx); b.x += dx >= 0 ? 0.04 : -0.04; }
              else { b.vy = dy >= 0 ? Math.abs(b.vy) : -Math.abs(b.vy); b.y += dy >= 0 ? 0.04 : -0.04; }
              const spd = Math.hypot(b.vx, b.vy);
              const minVy = spd * 0.28;
              if (Math.abs(b.vy) < minVy) {
                b.vy = (b.vy >= 0 ? 1 : -1) * minVy;
                const remVx = Math.sqrt(Math.max(0.01, spd * spd - b.vy * b.vy));
                b.vx = (b.vx >= 0 ? 1 : -1) * remVx;
              }
            }
          }
        } else b.lastPierceKey = null;

        if (b.y - b.r > ROWS + 0.25) {
          const wasMain = b.isMain;
          this.balls.splice(i, 1);
          removed = true;
          if (wasMain) {
            const other = this.balls.find((ob) => !ob.fusion);
            if (other) { other.isMain = true; other.isCompanion = false; other.ttl = Infinity; other.r = BALL_RADIUS; }
            else { this.reloadTimer = 1.35; this._applyBallMissPenalty(); this.onEvent({ type: 'ball_miss' }); }
          }
          break;
        }
      }
      if (removed) continue;
    }

    if (this.balls.length === 0 && this.reloadTimer <= 0) this.reloadTimer = 1.0;
  }

  _stepShooter(dt, speedMult) {
    const f = this.fighter;
    if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    const targetTilt = Math.max(-1, Math.min(1, f.vx / 12));
    f.tilt += (targetTilt - f.tilt) * Math.min(1, dt * 12);
    f.vx *= 0.85;

    // 1) Auto-fire main weapon & homing missiles (deliberate Raiden cadence!)
    const slowMult = this.effects.ballSlow > 0 ? 1.65 : 1.0;
    const baseInterval = f.weapon === 'laser' ? 0.48 : (f.weapon === 'plasma' ? 0.50 : 0.40);
    const bal = MATCHUP_BALANCE[this.matchup];
    const fireBal = bal ? (bal.fireRate || 1) * (1 + (bal.suddenFire || 0) * this.suddenDeathLevel) : 1;
    const effInterval = (baseInterval * slowMult) / (Math.max(0.25, this.fireRateScale) * fireBal);
    f.fireTimer -= dt;
    if (f.fireTimer <= 0) {
      f.fireTimer = effInterval;
      this._fireRaidenMainWeapon();
    }

    if (f.missileLv > 0) {
      f.missileTimer -= dt;
      if (f.missileTimer <= 0) {
        f.missileTimer = 1.85 * slowMult;
        this._fireRaidenMissiles();
      }
    }

    // 2) Enemy Turret bricks fire downward red orbs occasionally!
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = this.pitGrid[r][c];
        if (!cell || !cell.isTurret) continue;
        cell.fireCd -= dt * speedMult;
        if (cell.fireCd <= 0) {
          cell.fireCd = 2.8 + Math.random() * 2.2;
          if (this.enemyBullets.length < 14) {
            const dx = f.x - (c + 0.5);
            const dy = f.y - (r + 0.8);
            const d = Math.max(0.1, Math.hypot(dx, dy));
            const spd = 6.2;
            this.enemyBullets.push({
              x: c + 0.5, y: r + 0.85,
              vx: (dx / d) * spd * 0.55,
              vy: Math.max(4.5, (dy / d) * spd),
              r: 0.20,
            });
          }
        }
      }
    }

    // 3) Update Player Shots (Vulcan, Laser, Plasma homing, Missiles)
    for (let i = this.playerShots.length - 1; i >= 0; i--) {
      const sh = this.playerShots[i];
      if (sh.homing) {
        // Seek nearest lowest Complete brick!
        let bestX = null, bestY = -1, bestScore = Infinity;
        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (!this.pitGrid[r][c]) continue;
            const d = Math.hypot(c + 0.5 - sh.x, r + 0.5 - sh.y) - r * 0.15;
            if (d < bestScore) { bestScore = d; bestX = c + 0.5; bestY = r + 0.5; }
          }
        }
        if (bestX !== null) {
          const dx = bestX - sh.x, dy = bestY - sh.y;
          const d = Math.max(0.1, Math.hypot(dx, dy));
          sh.vx += (dx / d) * sh.homing * dt;
          sh.vy += (dy / d) * sh.homing * dt;
          const spd = Math.hypot(sh.vx, sh.vy);
          const cap = sh.kind === 'missile' ? 9.5 : 10.5;
          if (spd > cap) { sh.vx = (sh.vx / spd) * cap; sh.vy = (sh.vy / spd) * cap; }
        }
      }

      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;

      const c = Math.floor(sh.x), r = Math.floor(sh.y);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.pitGrid[r][c]) {
        const cellKey = `${r},${c}`;
        if (sh.lastKey !== cellKey) {
          sh.lastKey = cellKey;
          this._damageBrick(r, c, sh.dmg, sh.color);
          if (sh.splash) this._explodeArea(r, c, 1, 1, 1, '#f59e0b');
          if (sh.pierce > 0) sh.pierce--;
          else { this.playerShots.splice(i, 1); continue; }
        }
      } else sh.lastKey = null;

      if (sh.y < -0.6 || sh.y > ROWS + 0.6 || sh.x < -0.6 || sh.x > COLS + 0.6) {
        this.playerShots.splice(i, 1);
      }
    }

    // 4) Update Enemy Bullets & Fighter Collision
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const eb = this.enemyBullets[i];
      eb.x += eb.vx * dt;
      eb.y += eb.vy * dt;
      if (Math.hypot(eb.x - f.x, eb.y - f.y) < eb.r + f.r * 0.72) {
        this.enemyBullets.splice(i, 1);
        this._hitFighter();
        continue;
      }
      if (eb.y > ROWS + 0.5 || eb.x < -0.5 || eb.x > COLS + 0.5) {
        this.enemyBullets.splice(i, 1);
      }
    }

    // 5) Update Raiden Color-Cycling Weapon Crystals, Missiles, Bombs
    for (let i = this.shooterDrops.length - 1; i >= 0; i--) {
      const d = this.shooterDrops[i];
      d.y += d.vy * dt;
      d.phase += dt * 5;
      d.x = Math.max(0.6, Math.min(COLS - 0.6, d.x + Math.sin(d.phase) * 0.5 * dt));

      // Signature Raiden Weapon Crystal color cycling (Red -> Blue -> Purple!)
      if (d.kind === 'weapon') {
        d.cycleTimer -= dt;
        if (d.cycleTimer <= 0) {
          d.cycleTimer = 2.1;
          d.weaponIdx = (d.weaponIdx + 1) % RAIDEN_WEAPONS.length;
          d.weapon = RAIDEN_WEAPONS[d.weaponIdx];
        }
      }

      if (Math.hypot(d.x - f.x, d.y - f.y) < f.r + 0.55) {
        this._collectShooterDrop(d);
        this.shooterDrops.splice(i, 1);
        continue;
      }
      if (d.y > ROWS + 0.5) this.shooterDrops.splice(i, 1);
    }
  }

  // ==================== ANIPANG MATCH-3 ENGINE ====================
  _createAnipangTile(animal, fallOffset = 0, special = null) {
    return {
      animal,
      special, // null | 'lineH' | 'lineV' | 'rainbow'
      frozen: 0,
      fallOffset,
      scale: 1.0,
      seed: Math.random(),
    };
  }

  _initAnipangGrid() {
    const { rows, cols } = ANIPANG_BOARD;
    this.anipangGrid = Array.from({ length: rows }, () => Array(cols).fill(null));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const forbidden = new Set();
        if (c >= 2 && this.anipangGrid[r][c - 1].animal === this.anipangGrid[r][c - 2].animal) {
          forbidden.add(this.anipangGrid[r][c - 1].animal);
        }
        if (r >= 2 && this.anipangGrid[r - 1][c].animal === this.anipangGrid[r - 2][c].animal) {
          forbidden.add(this.anipangGrid[r - 1][c].animal);
        }
        const choices = [];
        for (let a = 0; a < ANIPANG_ANIMALS.length; a++) {
          if (!forbidden.has(a)) choices.push(a);
        }
        const pick = choices[Math.floor(Math.random() * choices.length)];
        this.anipangGrid[r][c] = this._createAnipangTile(pick, 0);
      }
    }
    this._ensureAnipangMoves(false);
  }

  anipangCellToBoard(c, r) {
    const tw = ANIPANG_BOARD.w / ANIPANG_BOARD.cols;
    const th = ANIPANG_BOARD.h / ANIPANG_BOARD.rows;
    return {
      x: ANIPANG_BOARD.x + (c + 0.5) * tw,
      y: ANIPANG_BOARD.y + (r + 0.5) * th,
    };
  }

  boardToAnipangCell(bx, by) {
    const { x, y, w, h, cols, rows } = ANIPANG_BOARD;
    if (bx < x || bx >= x + w || by < y || by >= y + h) return null;
    const c = Math.max(0, Math.min(cols - 1, Math.floor(((bx - x) / w) * cols)));
    const r = Math.max(0, Math.min(rows - 1, Math.floor(((by - y) / h) * rows)));
    return { r, c };
  }

  // bonusDur > 0: ballSlow 디버프 종료와 상관없이 지정 시간 동안 유지되는 독립 빙결
  _freezeAnipangTiles(count, bonusDur = 0) {
    if (this.attackerSide !== 'anipang' || this.anipangGrid.length === 0) return;
    const { rows, cols } = ANIPANG_BOARD;
    let frozenNow = 0;
    const candidates = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = this.anipangGrid[r][c];
        if (!t) continue;
        if (t.frozen > 0) frozenNow++;
        else if (!t.special) candidates.push([r, c, t]);
      }
    }
    const maxAllowed = Math.max(0, 12 - frozenNow);
    const toFreeze = Math.min(count, maxAllowed, candidates.length);
    const isBonus = bonusDur > 0;
    const dur = isBonus
      ? Math.max(bonusDur, this.effects.ballSlow)
      : Math.max(5.5, this.effects.ballSlow || 7.0);
    for (let i = 0; i < toFreeze; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      const [r, c, tile] = candidates.splice(idx, 1)[0];
      tile.frozen = dur;
      tile.freezeBonus = isBonus;
      const pos = this.anipangCellToBoard(c, r);
      this._spawnParticles(pos.x, pos.y, '#93c5fd', 5, 'pit');
    }
    if (this.anipangSelected) {
      const sel = this.anipangGrid[this.anipangSelected.r]?.[this.anipangSelected.c];
      if (!sel || sel.frozen > 0) this.anipangSelected = null;
    }
  }

  selectOrSwapAnipang(c, r) {
    if (this.status !== 'playing' || this.attackerSide !== 'anipang') return false;
    const { rows, cols } = ANIPANG_BOARD;
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    this.anipangCursor = { r, c };

    const tile = this.anipangGrid[r][c];
    if (!tile) return false;
    if (tile.frozen > 0) {
      const pos = this.anipangCellToBoard(c, r);
      this._spawnPopup(pos.x, pos.y - 0.5, '🧊 얼어있음!', '#93c5fd', 'pit', 0.8);
      this.onEvent({ type: 'anipang_invalid' });
      return false;
    }

    if (this.anipangSelected) {
      const { r: sr, c: sc } = this.anipangSelected;
      if (sr === r && sc === c) {
        if (tile.special) {
          this.anipangSelected = null;
          return this.activateAnipangSpecial(r, c);
        }
        this.anipangSelected = null;
        return false;
      }
      if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
        this.anipangSelected = null;
        return this.tryAnipangSwap(sr, sc, r, c);
      }
    }

    // Single-click a special bomb tile to detonate immediately!
    if (tile.special && !this.anipangSelected) {
      return this.activateAnipangSpecial(r, c);
    }

    this.anipangSelected = { r, c };
    this.onEvent({ type: 'anipang_select' });
    return true;
  }

  moveAnipangCursor(dc, dr) {
    if (this.status !== 'playing' || this.attackerSide !== 'anipang') return false;
    const { rows, cols } = ANIPANG_BOARD;
    if (this.anipangSelected) {
      const { r, c } = this.anipangSelected;
      const nr = r + dr, nc = c + dc;
      this.anipangSelected = null;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        this.anipangCursor = { r: nr, c: nc };
        return this.tryAnipangSwap(r, c, nr, nc);
      }
      return false;
    }
    this.anipangCursor.c = Math.max(0, Math.min(cols - 1, this.anipangCursor.c + dc));
    this.anipangCursor.r = Math.max(0, Math.min(rows - 1, this.anipangCursor.r + dr));
    return true;
  }

  pressAnipangAction() {
    if (this.status !== 'playing' || this.attackerSide !== 'anipang') return false;
    return this.selectOrSwapAnipang(this.anipangCursor.c, this.anipangCursor.r);
  }

  activateAnipangSpecial(r, c) {
    if (this.status !== 'playing' || this.attackerSide !== 'anipang') return false;
    if (this.anipangSwapCd > 0 || this.anipangResolveTimer > 0) return false;
    const tile = this.anipangGrid[r]?.[c];
    if (!tile || !tile.special || tile.frozen > 0) return false;

    this.anipangCombo = 0;
    this.anipangSwapCd = this.effects.paddleSlow > 0 ? 0.42 : 0.10;
    const clearKeys = new Set([`${r},${c}`]);
    this._expandAnipangSpecials(clearKeys, tile.animal);
    this._executeAnipangClear(clearKeys, [], { r, c });
    return true;
  }

  tryAnipangSwap(r1, c1, r2, c2) {
    if (this.status !== 'playing' || this.attackerSide !== 'anipang') return false;
    const { rows, cols } = ANIPANG_BOARD;
    if (r1 < 0 || r1 >= rows || c1 < 0 || c1 >= cols || r2 < 0 || r2 >= rows || c2 < 0 || c2 >= cols) return false;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return false;
    if (this.anipangSwapCd > 0 || this.anipangResolveTimer > 0) return false;

    const t1 = this.anipangGrid[r1][c1];
    const t2 = this.anipangGrid[r2][c2];
    if (!t1 || !t2 || t1.frozen > 0 || t2.frozen > 0) {
      this.onEvent({ type: 'anipang_invalid' });
      return false;
    }

    const swapCd = this.effects.paddleSlow > 0 ? 0.42 : 0.10;

    // Special + Special or Rainbow + Animal immediate combo!
    if (t1.special === 'rainbow' || t2.special === 'rainbow') {
      this.anipangSwapCd = swapCd;
      this.anipangCombo = 0;
      const targetAnimal = t1.special === 'rainbow' ? t2.animal : t1.animal;
      const clearKeys = new Set([`${r1},${c1}`, `${r2},${c2}`]);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (this.anipangGrid[r][c]?.animal === targetAnimal) clearKeys.add(`${r},${c}`);
        }
      }
      this._expandAnipangSpecials(clearKeys, targetAnimal);
      this._executeAnipangClear(clearKeys, [], { r: r2, c: c2 }, true);
      return true;
    }

    if (t1.special && t2.special) {
      this.anipangSwapCd = swapCd;
      this.anipangCombo = 0;
      const clearKeys = new Set([`${r1},${c1}`, `${r2},${c2}`]);
      for (let c = 0; c < cols; c++) clearKeys.add(`${r2},${c}`);
      for (let r = 0; r < rows; r++) clearKeys.add(`${r},${c2}`);
      this._expandAnipangSpecials(clearKeys, t2.animal);
      this._executeAnipangClear(clearKeys, [], { r: r2, c: c2 }, true);
      return true;
    }

    // Standard Match-3 swap test
    this.anipangGrid[r1][c1] = t2;
    this.anipangGrid[r2][c2] = t1;
    const runs = this._findAnipangRuns();

    if (runs.length === 0) {
      // Revert invalid swap with playful bounce-back visual
      this.anipangGrid[r1][c1] = t1;
      this.anipangGrid[r2][c2] = t2;
      this.anipangSwapAnim = { r1, c1, r2, c2, t: 0, dur: 0.18, invalid: true };
      this.onEvent({ type: 'anipang_invalid' });
      return false;
    }

    this.anipangSwapCd = swapCd;
    this.anipangCombo = 0;
    this._resolveAnipangRuns(runs, { r: r2, c: c2 });
    return true;
  }

  _findAnipangRuns() {
    const { rows, cols } = ANIPANG_BOARD;
    const runs = [];

    // Horizontal runs
    for (let r = 0; r < rows; r++) {
      let c = 0;
      while (c < cols) {
        const tile = this.anipangGrid[r][c];
        if (!tile || tile.special === 'rainbow') { c++; continue; }
        let end = c + 1;
        while (end < cols && this.anipangGrid[r][end] && this.anipangGrid[r][end].special !== 'rainbow' && this.anipangGrid[r][end].animal === tile.animal) {
          end++;
        }
        if (end - c >= 3) {
          const cells = [];
          for (let k = c; k < end; k++) cells.push({ r, c: k });
          runs.push({ dir: 'h', animal: tile.animal, cells });
        }
        c = end;
      }
    }

    // Vertical runs
    for (let c = 0; c < cols; c++) {
      let r = 0;
      while (r < rows) {
        const tile = this.anipangGrid[r][c];
        if (!tile || tile.special === 'rainbow') { r++; continue; }
        let end = r + 1;
        while (end < rows && this.anipangGrid[end][c] && this.anipangGrid[end][c].special !== 'rainbow' && this.anipangGrid[end][c].animal === tile.animal) {
          end++;
        }
        if (end - r >= 3) {
          const cells = [];
          for (let k = r; k < end; k++) cells.push({ r: k, c });
          runs.push({ dir: 'v', animal: tile.animal, cells });
        }
        r = end;
      }
    }

    return runs;
  }

  _resolveAnipangRuns(runs, pivot = null) {
    // Merge intersecting runs of same animal to detect L/T shapes and 4/5 matches
    const clearKeys = new Set();
    const cellRunCount = new Map();
    for (const run of runs) {
      for (const cell of run.cells) {
        const key = `${cell.r},${cell.c}`;
        clearKeys.add(key);
        cellRunCount.set(key, (cellRunCount.get(key) || 0) + 1);
      }
    }

    const spawns = [];
    const usedSpawnKeys = new Set();

    // Check intersections (L or T match -> Rainbow Bomb!)
    for (const [key, cnt] of cellRunCount.entries()) {
      if (cnt >= 2 && !usedSpawnKeys.has(key)) {
        const [r, c] = key.split(',').map(Number);
        const tile = this.anipangGrid[r]?.[c];
        if (tile) {
          spawns.push({ r, c, animal: tile.animal, special: 'rainbow' });
          usedSpawnKeys.add(key);
        }
      }
    }

    // Check 4+ runs
    for (const run of runs) {
      if (run.cells.length >= 4) {
        const alreadyCovered = run.cells.some((cell) => usedSpawnKeys.has(`${cell.r},${cell.c}`));
        if (alreadyCovered) continue;
        let spot = run.cells[Math.floor(run.cells.length / 2)];
        if (pivot) {
          const hit = run.cells.find((cell) => cell.r === pivot.r && cell.c === pivot.c);
          if (hit) spot = hit;
        }
        const special = run.cells.length >= 5 ? 'rainbow' : (run.dir === 'h' ? 'lineV' : 'lineH');
        spawns.push({ r: spot.r, c: spot.c, animal: run.animal, special });
        usedSpawnKeys.add(`${spot.r},${spot.c}`);
      }
    }

    this._expandAnipangSpecials(clearKeys, runs[0]?.animal ?? 0);
    this._executeAnipangClear(clearKeys, spawns, pivot, false);
  }

  _expandAnipangSpecials(clearKeys, fallbackAnimal = 0) {
    const { rows, cols } = ANIPANG_BOARD;
    const processed = new Set();
    let changed = true;
    while (changed) {
      changed = false;
      for (const key of [...clearKeys]) {
        if (processed.has(key)) continue;
        processed.add(key);
        const [r, c] = key.split(',').map(Number);
        const tile = this.anipangGrid[r]?.[c];
        if (!tile || !tile.special) continue;

        const pos = this.anipangCellToBoard(c, r);
        if (tile.special === 'lineH') {
          this.anipangBeams.push({ kind: 'h', x: pos.x, y: pos.y, alpha: 1.0, color: '#facc15' });
          for (let cc = 0; cc < cols; cc++) {
            const k = `${r},${cc}`;
            if (!clearKeys.has(k)) { clearKeys.add(k); changed = true; }
          }
          this.onEvent({ type: 'anipang_special' });
        } else if (tile.special === 'lineV') {
          this.anipangBeams.push({ kind: 'v', x: pos.x, y: pos.y, alpha: 1.0, color: '#38bdf8' });
          for (let rr = 0; rr < rows; rr++) {
            const k = `${rr},${c}`;
            if (!clearKeys.has(k)) { clearKeys.add(k); changed = true; }
          }
          this.onEvent({ type: 'anipang_special' });
        } else if (tile.special === 'rainbow') {
          const targetA = fallbackAnimal % ANIPANG_ANIMALS.length;
          this.shockwaves.push({ x: pos.x, y: pos.y, r: 0.3, maxR: 5.5, alpha: 1.0, color: '#f472b6', view: 'pit' });
          for (let rr = 0; rr < rows; rr++) {
            for (let cc = 0; cc < cols; cc++) {
              if (this.anipangGrid[rr][cc]?.animal === targetA) {
                const k = `${rr},${cc}`;
                if (!clearKeys.has(k)) { clearKeys.add(k); changed = true; }
              }
            }
          }
          this.onEvent({ type: 'anipang_special' });
        }
      }
    }
  }

  _executeAnipangClear(clearKeys, spawns, pivot = null, isSpecialBurst = false) {
    const { rows, cols } = ANIPANG_BOARD;
    this.anipangCombo++;
    this.anipangComboTimer = 3.2;
    if (this.anipangCombo > this.anipangMaxCombo) this.anipangMaxCombo = this.anipangCombo;
    this.anipangMatchesTotal++;

    const clearedList = [];
    for (const key of clearKeys) {
      const [r, c] = key.split(',').map(Number);
      const tile = this.anipangGrid[r]?.[c];
      if (!tile) continue;
      clearedList.push({ r, c, tile });
      const pos = this.anipangCellToBoard(c, r);
      const aInfo = ANIPANG_ANIMALS[tile.animal % ANIPANG_ANIMALS.length];
      this._spawnParticles(pos.x, pos.y, aInfo.color, tile.special ? 10 : 5, 'pit');
      this.anipangGrid[r][c] = null;

      // Thaw adjacent frozen tiles!
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr, nc = c + dc;
        const nb = this.anipangGrid[nr]?.[nc];
        if (nb && nb.frozen > 0) {
          nb.frozen = 0;
          const npos = this.anipangCellToBoard(nc, nr);
          this._spawnParticles(npos.x, npos.y, '#bae6fd', 6, 'pit');
        }
      }
    }

    // Place newly created special tiles (Line Pang / Rainbow Pang)
    for (const sp of spawns) {
      this.anipangGrid[sp.r][sp.c] = this._createAnipangTile(sp.animal, 0, sp.special);
      const pos = this.anipangCellToBoard(sp.c, sp.r);
      const label = sp.special === 'rainbow' ? '🌈 무지개 팡!' : '✨ 줄무늬 팡!';
      this._spawnPopup(pos.x, pos.y - 0.5, label, sp.special === 'rainbow' ? '#f472b6' : '#facc15', 'pit', 1.08);
    }

    // Launch Animal Star Projectiles upward into Tetris Complete Bricks!
    // (타워디펜스 모드는 _emitAnipangAttack을 재정의해 별탄 대신 소환 건물을 만듭니다)
    const shrinkCut = this.effects.shrink > 0 ? 1 : 0;
    const comboBonus = Math.min(3, Math.max(0, this.anipangCombo - 1));
    const baseStars = Math.max(3, Math.min(15, Math.ceil(clearedList.length * 1.45) - shrinkCut)) + comboBonus * 2;
    const attackLabel = this._emitAnipangAttack(clearedList, baseStars, comboBonus, isSpecialBurst);

    // Charge Fever gauge!
    const feverGain = (clearedList.length * 3.0 + comboBonus * 3.0 + (isSpecialBurst ? 5 : 0)) * this._getAnipangFeverScale();
    const prevReady = this.anipangFever >= 100;
    this.anipangFever = Math.min(100, this.anipangFever + feverGain);
    if (!prevReady && this.anipangFever >= 100) {
      this._spawnPopup(COLS / 2, ANIPANG_BOARD.y - 0.5, '🌟 피버 팡 준비 완료!', '#f472b6', 'pit', 1.18);
      this._pushFeed('🐾 애니팡 🌟 피버 게이지 100% 충전!', '#f472b6');
    }

    const popPos = pivot ? this.anipangCellToBoard(pivot.c, pivot.r) : { x: COLS / 2, y: ANIPANG_BOARD.y + 1.5 };
    if (this.anipangCombo >= 2) {
      this._spawnPopup(popPos.x, popPos.y - 0.6, `${this.anipangCombo} COMBO! 🐾`, '#ff7aa2', 'pit', 1.05 + Math.min(0.35, this.anipangCombo * 0.08));
    } else if (isSpecialBurst) {
      this._spawnPopup(popPos.x, popPos.y - 0.6, `💥 스페셜 팡! (${attackLabel})`, '#facc15', 'pit', 1.18);
      this._pushFeed(`🐾 애니팡 특수 팡 발동! ${attackLabel}`, '#f472b6');
    }

    this.onEvent({ type: 'anipang_pop', combo: this.anipangCombo, count: clearedList.length });

    // Apply downward gravity inside Anipang grid & refill empty top slots
    for (let c = 0; c < cols; c++) {
      let writeR = rows - 1;
      for (let r = rows - 1; r >= 0; r--) {
        const tile = this.anipangGrid[r][c];
        if (tile) {
          if (writeR !== r) {
            this.anipangGrid[writeR][c] = tile;
            this.anipangGrid[r][c] = null;
            tile.fallOffset += (writeR - r);
          }
          writeR--;
        }
      }
      let spawnIdx = 1;
      for (let r = writeR; r >= 0; r--) {
        const animal = Math.floor(Math.random() * ANIPANG_ANIMALS.length);
        this.anipangGrid[r][c] = this._createAnipangTile(animal, spawnIdx + (writeR - r) * 0.45);
        spawnIdx++;
      }
    }

    this.anipangResolveTimer = 0.26;
  }

  // 매치 결과로 상대에게 가하는 공격 (기본: 벽돌을 향한 별탄 발사). 팝업용 짧은 설명을 반환합니다.
  _emitAnipangAttack(clearedList, baseStars) {
    for (let i = 0; i < baseStars; i++) {
      const src = clearedList[i % clearedList.length];
      const pos = this.anipangCellToBoard(src.c, src.r);
      const aInfo = ANIPANG_ANIMALS[src.tile.animal % ANIPANG_ANIMALS.length];
      this._launchAnipangStar(pos.x, pos.y, aInfo.color, 1, i * 0.03);
    }
    return `별 ${baseStars}발`;
  }

  _launchAnipangStar(x, y, color, dmg = 1, delay = 0) {
    // Steer toward lowest threatening Complete Brick near launch column!
    let bestC = Math.max(0, Math.min(COLS - 1, Math.floor(x)));
    let bestScore = -9999;
    for (let c = 0; c < COLS; c++) {
      let lowR = -1;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (this.pitGrid[r][c]) { lowR = r; break; }
      }
      if (lowR >= 0) {
        const score = lowR * 2.2 - Math.abs(c + 0.5 - x) * 0.85 + Math.random() * 0.6;
        if (score > bestScore) { bestScore = score; bestC = c; }
      }
    }
    this.anipangShots.push({
      x,
      y,
      tx: bestC + 0.5,
      vx: (bestC + 0.5 - x) * 1.4,
      vy: -14.5 - Math.random() * 2.5,
      dmg,
      color,
      delay,
      r: dmg >= 2 ? 0.30 : 0.23,
      spin: Math.random() * Math.PI * 2,
    });
  }

  triggerAnipangFever() {
    if (this.status !== 'playing' || this.attackerSide !== 'anipang') return false;
    if (this.anipangFever < 100) return false;
    this.anipangFever = 0;
    this.anipangFeversUsed++;
    this.anipangFlash = 1.0;
    this.shakePit = 0.72;
    this.shakeTetris = 0.22;

    // Thaw ALL frozen tiles immediately!
    const { rows, cols } = ANIPANG_BOARD;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = this.anipangGrid[r][c];
        if (t && t.frozen > 0) t.frozen = 0;
      }
    }

    // Launch a joyful 20-star Golden Rainbow Volley (1 dmg each so bricks crack multi-hit!)
    const palette = ['#ff7aa2', '#ffd166', '#4ade80', '#60a5fa', '#c084fc'];
    for (let i = 0; i < 20; i++) {
      const sx = 0.7 + ((i % 10) / 9) * (COLS - 1.4);
      this._launchAnipangStar(sx, ANIPANG_BOARD.y + 0.3, palette[i % palette.length], 1, i * 0.025);
    }

    this.shockwaves.push({ x: COLS / 2, y: ANIPANG_BOARD.y, r: 0.4, maxR: 11.5, alpha: 1.0, color: '#ff7aa2', view: 'pit' });
    this._spawnPopup(COLS / 2, 11.5, '🌟 ANIPANG FEVER!! (20연타)', '#facc15', 'pit', 1.38);
    this._pushFeed('🐾 애니팡 🌟 피버 버스트! 무지개 별 20연타!', '#f472b6');
    this.onEvent({ type: 'anipang_fever' });
    return true;
  }

  findAnipangMoves() {
    if (this.attackerSide !== 'anipang' || this.anipangGrid.length === 0) return [];
    const { rows, cols } = ANIPANG_BOARD;
    const moves = [];

    // 1) Clickable special tiles
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = this.anipangGrid[r][c];
        if (t && t.special && t.frozen <= 0) {
          moves.push({ type: 'bomb', r, c, score: t.special === 'rainbow' ? 12 : 8 });
        }
      }
    }

    // 2) Adjacent swaps
    const testSwap = (r1, c1, r2, c2) => {
      const t1 = this.anipangGrid[r1][c1];
      const t2 = this.anipangGrid[r2][c2];
      if (!t1 || !t2 || t1.frozen > 0 || t2.frozen > 0) return;
      if (t1.special === 'rainbow' || t2.special === 'rainbow') {
        moves.push({ type: 'swap', r1, c1, r2, c2, score: 15 });
        return;
      }
      if (t1.animal === t2.animal) return;
      this.anipangGrid[r1][c1] = t2;
      this.anipangGrid[r2][c2] = t1;
      const runs = this._findAnipangRuns();
      this.anipangGrid[r1][c1] = t1;
      this.anipangGrid[r2][c2] = t2;
      if (runs.length > 0) {
        let score = 0;
        for (const run of runs) {
          score += run.cells.length >= 5 ? 11 : (run.cells.length === 4 ? 7 : 3);
        }
        if (runs.length >= 2) score += 5;
        moves.push({ type: 'swap', r1, c1, r2, c2, score });
      }
    };

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (c + 1 < cols) testSwap(r, c, r, c + 1);
        if (r + 1 < rows) testSwap(r, c, r + 1, c);
      }
    }

    moves.sort((a, b) => b.score - a.score);
    return moves;
  }

  _ensureAnipangMoves(showPopup = true) {
    if (this.findAnipangMoves().length > 0) return;
    const { rows, cols } = ANIPANG_BOARD;
    // Shuffle animals cleanly until at least 1 valid move exists & no immediate 3-match
    for (let attempt = 0; attempt < 25; attempt++) {
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const t = this.anipangGrid[r][c];
          if (!t || t.special) continue;
          t.animal = Math.floor(Math.random() * ANIPANG_ANIMALS.length);
          t.frozen = 0;
        }
      }
      if (this._findAnipangRuns().length === 0 && this.findAnipangMoves().length > 0) break;
    }
    // Guarantee at least one 3-match swap in center if random still missed
    if (this.findAnipangMoves().length === 0) {
      const a = 0;
      this.anipangGrid[2][2].animal = a;
      this.anipangGrid[2][3].animal = a;
      this.anipangGrid[2][4].animal = 1;
      this.anipangGrid[2][5].animal = a;
      this.anipangGrid[1][4].animal = a;
    }
    if (showPopup) {
      this._spawnPopup(COLS / 2, ANIPANG_BOARD.y + 2.5, '🔀 자동 셔플!', '#facc15', 'pit', 1.15);
    }
  }

  _stepAnipang(dt, speedMult) {
    const { rows, cols } = ANIPANG_BOARD;
    this.anipangSwapCd = Math.max(0, this.anipangSwapCd - dt);
    this.anipangFlash = Math.max(0, this.anipangFlash - dt * 2.8);

    if (this.anipangComboTimer > 0) {
      this.anipangComboTimer -= dt;
      if (this.anipangComboTimer <= 0) this.anipangCombo = 0;
    }

    if (this.anipangSwapAnim) {
      this.anipangSwapAnim.t += dt;
      if (this.anipangSwapAnim.t >= this.anipangSwapAnim.dur) this.anipangSwapAnim = null;
    }

    // Animate tile drop offsets & melt frozen timers
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const t = this.anipangGrid[r]?.[c];
        if (!t) continue;
        if (t.fallOffset > 0) t.fallOffset = Math.max(0, t.fallOffset - dt * 11.5);
        if (t.frozen > 0) {
          t.frozen = Math.max(0, t.frozen - dt);
          if (this.effects.ballSlow <= 0 && !t.freezeBonus) t.frozen = Math.min(t.frozen, 0.3);
          if (t.frozen <= 0) t.freezeBonus = false;
        }
      }
    }

    // Cascade auto-match check after gravity settles
    if (this.anipangResolveTimer > 0) {
      this.anipangResolveTimer -= dt;
      if (this.anipangResolveTimer <= 0) {
        const runs = this._findAnipangRuns();
        if (runs.length > 0) {
          this._resolveAnipangRuns(runs, null);
        } else {
          this._ensureAnipangMoves(true);
        }
      }
    }

    // Update Line-Pang rainbow beams
    for (let i = this.anipangBeams.length - 1; i >= 0; i--) {
      this.anipangBeams[i].alpha -= dt * 3.6;
      if (this.anipangBeams[i].alpha <= 0) this.anipangBeams.splice(i, 1);
    }

    // Update flying Animal Star projectiles homing into Complete Bricks!
    for (let i = this.anipangShots.length - 1; i >= 0; i--) {
      const sh = this.anipangShots[i];
      if (sh.delay > 0) { sh.delay -= dt; continue; }
      sh.spin += dt * 12;

      // Homing onto nearest lowest brick so zero stars miss!
      let targetX = sh.tx, targetY = 0;
      let bestScore = Infinity;
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!this.pitGrid[r][c]) continue;
          const d = Math.hypot(c + 0.5 - sh.x, r + 0.5 - sh.y) - r * 0.25;
          if (d < bestScore) { bestScore = d; targetX = c + 0.5; targetY = r + 0.5; }
        }
      }
      if (bestScore < Infinity) {
        const dx = targetX - sh.x, dy = targetY - sh.y;
        const d = Math.max(0.1, Math.hypot(dx, dy));
        const spd = 16.5 * speedMult;
        sh.vx += ((dx / d) * spd - sh.vx) * Math.min(1, dt * 8.5);
        sh.vy += ((dy / d) * spd - sh.vy) * Math.min(1, dt * 8.5);
      }

      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;

      const c = Math.floor(sh.x), r = Math.floor(sh.y);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && this.pitGrid[r][c]) {
        this._damageBrick(r, c, sh.dmg, sh.color);
        this.anipangShots.splice(i, 1);
        continue;
      }

      if (sh.y < -0.6 || sh.y > ROWS + 0.6 || sh.x < -0.6 || sh.x > COLS + 0.6) {
        this.anipangShots.splice(i, 1);
      }
    }
  }

  // ==================== TYPING GAME ENGINE (builderSide === 'typing') ====================
  _generateTypingWords() {
    const parts = [...TYPING_PARTITIONS];
    for (let i = parts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [parts[i], parts[j]] = [parts[j], parts[i]];
    }
    const used = new Set();
    const rows = [];
    for (let rowIdx = 0; rowIdx < TYPING_WORD_ROWS; rowIdx++) {
      const layout = parts[rowIdx];
      const rowWords = [];
      let cCursor = 0;
      for (let segIdx = 0; segIdx < layout.length; segIdx++) {
        const len = layout[segIdx];
        const pool = TYPING_WORDS[len];
        let text = pool[Math.floor(Math.random() * pool.length)];
        for (let guard = 0; guard < 24 && used.has(text); guard++) {
          text = pool[Math.floor(Math.random() * pool.length)];
        }
        used.add(text);
        rowWords.push({
          text,
          rowIdx,
          cStart: cCursor,
          len,
          colorId: (rowIdx * 3 + segIdx * 2) % 6,
        });
        cCursor += len;
      }
      rows.push(rowWords);
    }
    this.typingWordRows = rows;
    this.typingResetFlash = 0.35;
  }

  getTypingWordsFlat() {
    const out = [];
    for (const row of this.typingWordRows) {
      for (const w of row) out.push(w);
    }
    return out;
  }

  // 각 글자가 떨어진 열에서 빈 공간을 메워 착지할 위치(가장 낮은 빈 행)를 계산
  getTypingDropTargets(word) {
    const targets = [];
    for (let i = 0; i < word.len; i++) {
      const c = word.cStart + i;
      let r = 0;
      while (r < ROWS && this.tetrisGrid[r][c] !== null) r++;
      targets.push({ c, r, ch: word.text[i] });
    }
    return targets;
  }

  submitTypingWord(rawText) {
    if (this.status !== 'playing' || this.builderSide !== 'typing') return false;
    const clean = (rawText || '').trim();
    if (!clean) return false;

    const word = this.getTypingWordsFlat().find((w) => w.text === clean);
    if (!word) {
      this.typingMissFlash = 0.35;
      this.typingDraft = '';
      this.onEvent({ type: 'typing_miss' });
      return false;
    }

    const targets = this.getTypingDropTargets(word);
    const startRow = ROWS - 1 - word.rowIdx;
    const fxPalette = ['#34d399', '#38bdf8', '#facc15', '#f472b6', '#a78bfa', '#fb923c'];
    const pColor = fxPalette[word.colorId % fxPalette.length];
    let overflowedTop = false;

    for (const t of targets) {
      if (t.r >= ROWS) {
        overflowedTop = true;
        continue;
      }
      this.tetrisGrid[t.r][t.c] = {
        state: 'unfinished',
        colorId: word.colorId,
        char: t.ch,
        hp: 1,
        maxHp: 1,
        hitFlash: 0,
        squash: 1.0,
        seed: Math.random(),
        fallAnim: Math.max(0.6, startRow - t.r),
      };
      this._spawnParticles(t.c + 0.5, t.r + 0.5, pColor, 4, 'puyo');
    }

    this.typingWordsTyped++;
    this.typingCharsTyped += word.len;
    this.typingLastWord = word.text;
    this.typingDraft = '';
    this.onEvent({ type: 'typing_drop', len: word.len });

    this._resolveLineCompletions();
    if (this.status !== 'playing') return true;

    let topOut = overflowedTop;
    if (!topOut) {
      for (let r = TYPING_PLAY_ROWS; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (this.tetrisGrid[r][c] !== null) {
            topOut = true;
            break;
          }
        }
        if (topOut) break;
      }
    }
    if (topOut) {
      this._endGame(this.attackerSide, '타자게임 블록이 단어 영역(17줄)을 넘어 패배했습니다!');
      return true;
    }

    // 단어 입력 후 상단 5줄 전체 즉시 리셋 (단어 기억 연속 입력 너프 + 빈칸 보완)
    this._generateTypingWords();
    return true;
  }

  _spawnParticles(x, y, color, count, view = 'both') {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 210) break;
      const a = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 5.2;
      this.particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        size: 0.08 + Math.random() * 0.14, color, view,
        life: 0.25 + Math.random() * 0.35, maxLife: 0.6,
      });
    }
  }

  _spawnPopup(x, y, text, color, view = 'both', scale = 1.0) {
    this.popups.push({
      x: Math.max(1.5, Math.min(COLS - 1.5, x)),
      y, vy: 0.85, text, color, view, scale,
      life: 1.1, maxLife: 1.1,
    });
  }

  _endGame(winner, reason) {
    if (this.status === 'ended') return;
    this.status = 'ended';
    this.winner = winner;
    this.winReason = reason;
    this.onEvent({ type: 'game_over', winner, reason });
  }
}
