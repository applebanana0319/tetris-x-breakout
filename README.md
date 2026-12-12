# 테트리스 × 벽돌깨기

뿌요뿌요 테마의 **테트리스**와 다크 판타지 던전 테마의 **벽돌깨기**가 실시간으로 격돌하는 1인용(vs 봇) / 2인용 로컬 대전 웹 게임입니다.  
외부 라이브러리·백엔드 없이 순수 HTML/CSS/JS로 동작하므로 **어디서나 10초 만에 정적 배포**할 수 있습니다.

## 간단 배포 방법

### 1) Netlify Drop (가장 빠름 — 회원가입 없이 드래그 앤 드롭)
1. `npm run build` 실행 (이미 `dist/index.html`이 생성되어 있습니다)
2. [Netlify Drop](https://app.netlify.com/drop) 페이지에 `dist` 폴더를 그대로 끌어다 놓으면 즉시 공개 URL이 생성됩니다.

### 2) GitHub Pages (자동 배포 포함)
1. 이 폴더를 GitHub 새 저장소에 푸시합니다 (`main` 브랜치).
2. 저장소 **Settings → Pages → Source**를 **GitHub Actions**로 선택하면 `.github/workflows/deploy.yml`이 자동으로 빌드·배포합니다.

### 3) Vercel / Cloudflare Pages
- **Vercel CLI**: `npx vercel dist --prod`
- **Cloudflare Pages**: `dist` 폴더 직접 업로드 또는 저장소 연결(Build command: `npm run build`, Output directory: `dist`)

### 4) 로컬에서 바로 열기 (서버 불필요)
- `dist/index.html` 파일을 브라우저로 더블클릭하면 오프라인에서도 바로 실행됩니다.

## 조작 방법

| 모드 | 테트리스 | 벽돌깨기 |
| --- | --- | --- |
| **1인용 (vs 봇)** | `←/→` 이동, `↑/X/Z` 회전, `↓` 드롭, `Space` 하드드롭, `C/Shift` 홀드 | **마우스** 또는 `←/→ (A/D)` 이동, **`Space` / 클릭** 퓨전 발사 |
| **2인용 (로컬 대전)** | **1P (좌측)**: `A/D` 이동, `W/E/Q` 회전, `S` 드롭, `Space` 하드드롭, `좌Shift/C` 홀드 | **2P (우측)**: `←/→` 또는 **우측 보드 마우스** 이동, **`↑ / Enter / 우Shift / 클릭`** 퓨전 발사 |
| **공통** | `P` 일시정지 · `M` 음소거 · `R` 빠른 재시작 | |
