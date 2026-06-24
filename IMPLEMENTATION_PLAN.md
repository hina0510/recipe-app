# My Recipe Book — 구현 계획서

> Figma 디자인 분석 기반 | 작성일: 2026-06-12  
> 기술 스택: HTML5 · CSS3 · Vanilla JavaScript · Supabase (추후)

---

## 1. 프로젝트 개요

My Recipe Book은 모바일 우선 SPA(Single Page Application) 웹앱이다.  
모든 화면은 `index.html` 하나에서 `<section>` 단위로 구성되며, JavaScript로 `is-active` 클래스를 제어해 화면을 전환한다.

- **기준 해상도**: 390px (iPhone 14 기준)
- **최대 컨테이너 폭**: 430px (`.app`)
- **주요 색상**: Primary Red `#dc2626` / Dark Red `#b70011`
- **폰트**: Pretendard(한글) · Poppins(영문 로고·숫자)

---

## 2. 구현 대상 화면 목록

| # | 화면 ID | 이름 | Figma Node |
|---|---------|------|-----------|
| 1 | `screen-onboarding` | 온보딩 / 시작 화면 | 3:2 |
| 2 | `screen-signup` | 회원가입 화면 | 3:43 |
| 3 | `screen-login` | 로그인 화면 | 3:231 |
| 4 | `screen-home` | 홈 / 내 레시피 목록 | 3:117 |
| 5 | `screen-detail` | 레시피 상세보기 | 3:300 |
| 6 | `screen-create` | 새 레시피 등록 | 3:429 |
| 7 | `screen-edit` | 레시피 수정 | 3:496 |
| 8 | `modal-delete` | 삭제 확인 모달 (오버레이) | 5:2 |
| 9 | `screen-share` | 레시피 공유하기 | 3:677 |
| 10 | `screen-mypage` | 마이페이지 | 3:749 |

---

## 3. 화면별 역할

### screen-onboarding
- 앱 첫 진입 화면. 로그인 여부와 무관하게 표시
- 전체 화면 음식 사진 Hero + 흰색 그라디언트 오버레이
- 상단 우측: 포크 아이콘 원형 blur 버튼 (장식)
- 중앙: "My Recipe Book" 로고(Poppins Bold, `#b70011`) + 부제목
- 기능 벤토 그리드: 기록하기 · 공유하기 (2열)
- 하단 고정: [시작하기 →] CTA 버튼 (red pill) + "이미 계정이 있으신가요? 로그인" 링크

### screen-signup
- 상단 앱바: ← 뒤로가기 + "My Recipe Book" 로고
- 음식 배너 이미지 192px (rounded-12)
- 폼: 이름 · 이메일 · 비밀번호 입력창 (아이콘 포함, 42px 높이)
- [가입하기] 버튼 (red pill, shadow 포함)
- 구분선 "또는 다음으로 가입"
- 소셜 버튼 2열: [Google (white)] [Kakao (#fee500)]
- 하단: "이미 계정이 있으신가요? 로그인" 링크
- 성공 토스트: 기본 hidden, JS로 show 처리

### screen-login
- Hero 이미지 256px + 흰색 하단 그라디언트
- 이미지 하단에 "My Recipe Book" 로고 오버레이
- 폼 헤더: "로그인" 제목 + 부제목
- 이메일 · 비밀번호 입력 (라벨 위에 floating)
- 우측 "비밀번호를 잊으셨나요?" 링크 (`#b70011`)
- [로그인] 버튼 (red pill)
- 구분선 "또는 간편 로그인"
- 소셜 버튼: [Google (white, border)] [Kakao (#fee500)] — pill shape
- "아직 회원이 아니신가요?" + [회원가입] 버튼 (orange `#fd651e` border)

### screen-home
- 상단 앱바 고정: 뒤로가기 아이콘 · "My Recipe Book" 로고 · 알림 아이콘
- 인사말: "오늘은 어떤 요리를 기록할까요?" (24px, 2줄)
- 검색창: pill shape, 연한 배경 `#f5f3f3`, 검색 아이콘 포함
- 필터 칩 가로 스크롤: 전체(선택=red) · 한식 · 양식 · 디저트 · 간단요리
- 레시피 카드 1열 목록 (세로 스크롤)
- 각 카드: 사진(199px) + 우상단 상태 뱃지 + 제목 + 설명 + 날짜 + 조리시간 + 좋아요 아이콘
- 상태 뱃지: 저장됨(green `#16a34a`) · 공유됨(blue `#2563eb`) · 없음
- 하단 탭 네비게이션 고정

### screen-detail
- 상단 앱바: ← 뒤로가기 · "My Recipe Book" · 더보기 아이콘
- Hero 이미지 288px + 그라디언트 오버레이
- 이미지 위: 카테고리 칩들 + 레시피 제목 + 날짜 메타
- 재료 카드 (border, shadow): 체크박스 스타일 리스트, 우측 분량 표시 (`#a73a00`)
- 조리 단계: 번호 원형(red) + 단계 설명 (회색 배경 카드), 일부 단계에 인라인 이미지
- 셰프의 팁: 노란색 좌측 border (`#d97706`) + 연한 amber 배경
- 하단 삭제 링크: 투명도 낮게 (subtle, `rgba(92,64,60,0.4)`)
- 하단 고정 액션 바: blur glass 효과, [수정하기] · [공유하기 →] 버튼
- 하단 탭 네비게이션

### screen-create
- 상단 앱바: ← · "새 레시피 등록" (중앙) · 아이콘
- 이미지 업로드 영역: 199px 어두운 배경, 하단에 [카메라+업로드] 버튼 (white pill)
- 폼 필드:
  - 레시피 제목: 단일 input (42px)
  - 재료: textarea (500자 제한, 우하단 카운터 표시)
  - 요리 순서: 번호 원형(pink `#ffdad6`) + textarea per step + [+ 단계 추가] 버튼
  - 팁/메모: textarea
- 하단 고정 액션 (탭 없음): [취소] + [저장하기]

### screen-edit
- 상단 앱바: ← · "레시피 수정" · 아이콘
- 기존 사진 (tap to change 힌트 텍스트)
- 폼 필드:
  - 레시피 제목: 기존 값 채워진 input
  - 재료 목록: (재료명 input + 분량 input + × 삭제 버튼) 행 반복, [항목 추가] 버튼
  - 요리 순서: "Step 1" 뱃지 붙은 textarea + [단계 추가] dashed button
  - 꿀팁 & 노트: textarea
- 하단 고정 액션 bar (blur bg): [취소] + [수정 완료]

### modal-delete
- 배경 콘텐츠 위에 반투명 오버레이 (`rgba(27,28,28,0.6)` + blur 2px)
- 하단에서 올라오는 바텀시트 (border-radius top-left/right 16px)
- grabber bar (회색 40px × 4px)
- 삭제 아이콘 (pink 원형 `#ffdad6` 배경)
- 제목 + 설명 텍스트
- [삭제하기] (red primary) · [취소] (ghost, 텍스트만)

### screen-share
- 상단 앱바: ← · "레시피 공유하기" · 더보기 아이콘
- 레시피 미리보기 카드: 80px 섬네일 + 제목 + 설명 (border `#e6bdb8`)
- "공유 방법 선택" 섹션
- 공유 옵션 4개 (각각 흰 카드 with border):
  - 카카오톡 공유: 노란 원형 아이콘
  - 문자 메시지: 빨간 원형 아이콘
  - 링크 복사: 오렌지 원형 아이콘
  - 기타 공유: 회색 원형 아이콘
- 하단 탭 네비게이션

### screen-mypage
- 상단 앱바: ← · "마이페이지" · 설정 아이콘
- 프로필 섹션: 원형 프로필 사진 (96px, `#ffdad6` border 4px) + 수정 아이콘 뱃지 + 이름 + 이메일
- 통계 카드 2열: 등록한 레시피 · 공유한 레시피 (숫자 Poppins Bold, `#b70011`)
- 액션 목록 (연한 배경 카드 내):
  - 내 정보 수정 / 알림 설정 / 스크랩한 레시피 (각각 흰 row with 아이콘 + 화살표)
- [로그아웃] 버튼 (red border, pill)
- 하단 탭 네비게이션

---

## 4. 공통 컴포넌트 목록

| 컴포넌트 | 설명 |
|---------|------|
| `.top-app-bar` | 상단 고정 앱바 (56px, shadow) |
| `.bottom-nav` | 하단 탭 네비게이션 (64px, 4탭) |
| `.btn-primary` | 주요 CTA 버튼 (red pill, 48~56px) |
| `.btn-secondary` | 보조 버튼 (orange border, pill) |
| `.btn-ghost` | 고스트 버튼 (텍스트 only) |
| `.btn-social-google` | Google 소셜 버튼 |
| `.btn-social-kakao` | Kakao 소셜 버튼 (#fee500) |
| `.form-field` | 라벨 + input 묶음 |
| `.form-input` | 42px 입력창 (border `#e6bdb8`, radius 12px) |
| `.form-textarea` | 다행 입력 영역 |
| `.recipe-card` | 음식 사진 + 정보 카드 |
| `.filter-chip` | 선택/기본 상태 칩 |
| `.search-bar` | pill shape 검색창 |
| `.category-badge` | 카테고리 pill (이미지 위) |
| `.status-badge` | 저장됨/공유됨 상태 뱃지 |
| `.ingredient-item` | 재료 체크박스 행 |
| `.step-card` | 조리 단계 카드 (번호 원형 + 설명) |
| `.tip-card` | 셰프 팁 (amber border-left) |
| `.share-option-row` | 공유 방법 행 (아이콘 원형 + 라벨) |
| `.modal-overlay` | 삭제 확인 오버레이 + 바텀시트 |
| `.toast` | 완료 알림 토스트 (pill, dark bg) |
| `.profile-avatar` | 원형 프로필 사진 (border #ffdad6) |
| `.stat-card` | 통계 카드 (숫자 + 라벨) |

---

## 5. 파일 구조

```
recipe/
├── index.html              ← 전체 앱 (SPA)
├── css/
│   ├── reset.css           ← CSS 초기화
│   ├── tokens.css          ← 디자인 토큰 (CSS 변수)
│   ├── components.css      ← 공통 컴포넌트
│   ├── screens.css         ← 화면별 스타일
│   └── responsive.css      ← 반응형 미디어 쿼리
├── js/
│   ├── app.js              ← 화면 전환 · 탭 · 공통 이벤트
│   ├── auth.js             ← 인증 (추후 Supabase 연결)
│   ├── recipe.js           ← CRUD (추후 Supabase 연결)
│   ├── supabase.js         ← Supabase client (추후)
│   └── share.js            ← 공유 기능
├── assets/
│   ├── images/             ← 샘플 음식 사진
│   └── icons/              ← SVG 아이콘
└── IMPLEMENTATION_PLAN.md
```

> **CSS 분리 이유**: `tokens.css`를 독립시켜 색상·간격·그림자 변수를 한 곳에서 관리한다. 화면별 스타일과 컴포넌트 스타일을 분리해 유지보수를 쉽게 한다.

---

## 6. HTML section 구조

```html
<!DOCTYPE html>
<html lang="ko">
<head>
  <!-- CDN 폰트 -->
  <!-- CSS 연결 -->
</head>
<body>
  <div class="app" id="app">

    <!-- 화면들 -->
    <section id="screen-onboarding" class="screen is-active"></section>
    <section id="screen-signup"     class="screen"></section>
    <section id="screen-login"      class="screen"></section>
    <section id="screen-home"       class="screen has-bottom-nav"></section>
    <section id="screen-detail"     class="screen has-bottom-nav"></section>
    <section id="screen-create"     class="screen"></section>
    <section id="screen-edit"       class="screen"></section>
    <section id="screen-share"      class="screen has-bottom-nav"></section>
    <section id="screen-mypage"     class="screen has-bottom-nav"></section>

    <!-- 공통 오버레이 (화면 밖에 위치) -->
    <div id="modal-delete" class="modal-overlay" aria-hidden="true"></div>
    <div id="toast"        class="toast"         aria-live="polite"></div>

    <!-- 하단 탭 네비게이션 (공통) -->
    <nav id="bottom-nav" class="bottom-nav" hidden>
      <button class="nav-item" data-screen="screen-home">
        <span class="nav-icon"><!-- 홈 SVG --></span>
        <span class="nav-label">홈</span>
      </button>
      <button class="nav-item" data-screen="screen-home">
        <span class="nav-icon"><!-- 레시피 SVG --></span>
        <span class="nav-label">내 레시피</span>
      </button>
      <button class="nav-item nav-item--create" data-screen="screen-create">
        <span class="nav-icon nav-icon--plus"><!-- + SVG --></span>
        <span class="nav-label">등록</span>
      </button>
      <button class="nav-item" data-screen="screen-mypage">
        <span class="nav-icon"><!-- 사람 SVG --></span>
        <span class="nav-label">마이</span>
      </button>
    </nav>

  </div>
  <!-- JS 연결 -->
</body>
</html>
```

---

## 7. CSS 설계 방식

### 7.1 폰트 CDN

```css
/* tokens.css 최상단 */
@import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css");
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=swap");
```

### 7.2 디자인 토큰 (tokens.css)

Figma에서 추출한 실제 값 기준:

```css
:root {
  /* 폰트 */
  --font-ko: "Pretendard", sans-serif;
  --font-en: "Poppins", sans-serif;

  /* 색상 - Figma 실제값 */
  --color-primary:        #dc2626;
  --color-primary-dark:   #b70011;
  --color-secondary:      #fd651e;   /* orange — 회원가입 버튼 border */
  --color-kakao:          #fee500;
  --color-success:        #16a34a;
  --color-info:           #2563eb;
  --color-warning:        #d97706;
  --color-amber-bg:       rgba(217, 119, 6, 0.1);

  --color-text:           #1b1c1c;
  --color-text-sub:       #5c403c;
  --color-text-muted:     #916f6b;
  --color-text-amount:    #a73a00;   /* 재료 분량 */

  --color-bg:             #ffffff;
  --color-surface:        #f5f3f3;   /* 카드 배경, 검색창 */
  --color-surface-2:      #efeded;   /* 필터 칩 기본 */
  --color-border:         #e6bdb8;   /* 입력창, 카드 border (Figma 기준) */
  --color-line:           #efeded;
  --color-overlay:        rgba(27, 28, 28, 0.6);
  --color-primary-soft:   #ffdad6;   /* 프로필 border, 삭제 아이콘 bg */

  /* 간격 (6px 기반) */
  --space-xs:   3px;
  --space-sm:   6px;
  --space-md:   12px;
  --space-lg:   18px;
  --space-xl:   24px;
  --space-2xl:  32px;
  --space-3xl:  48px;

  /* 반지름 */
  --radius-sm:   6px;
  --radius-md:   12px;
  --radius-lg:   16px;
  --radius-pill: 9999px;

  /* 그림자 */
  --shadow-sm:       0 1px 3px rgba(0,0,0,0.08);
  --shadow-md:       0 4px 12px rgba(0,0,0,0.12);
  --shadow-card:     0 3px 6px rgba(183,0,17,0.08);  /* 레시피 카드 - Figma 기준 */
  --shadow-btn:      0 10px 15px -3px rgba(183,0,17,0.2), 0 4px 6px -4px rgba(183,0,17,0.2);
  --shadow-nav:      0 -2px 5px rgba(0,0,0,0.08);
  --shadow-top-bar:  0 1px 1px rgba(0,0,0,0.05);

  /* 레이아웃 */
  --max-width:        430px;
  --top-bar-height:   56px;
  --bottom-nav-height: 64px;
}
```

### 7.3 레이아웃 기준

```css
/* reset.css */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; font-family: var(--font-ko); background: #f0f0f0; }
button, input, textarea, select { font-family: inherit; }

/* 앱 컨테이너 */
.app {
  width: 100%;
  min-height: 100dvh;
  max-width: var(--max-width);
  margin: 0 auto;
  background: var(--color-bg);
  position: relative;
  overflow-x: hidden;
}

/* 화면 전환 */
.screen { display: none; min-height: 100dvh; }
.screen.is-active { display: flex; flex-direction: column; }

/* 하단 탭 여백 */
.screen.has-bottom-nav { padding-bottom: calc(var(--bottom-nav-height) + 24px); }

/* 영문 로고 */
.logo, .app-title { font-family: var(--font-en); }
```

### 7.4 주요 컴포넌트 스타일 방향

- **카드 (`.recipe-card`)**: `border-radius: var(--radius-md)`, `box-shadow: var(--shadow-card)`, 이미지 비율 고정 (199px)
- **입력창 (`.form-input`)**: `border: 1px solid var(--color-border)`, `height: 42px`, `border-radius: var(--radius-md)`
- **버튼 (`.btn-primary`)**: `background: var(--color-primary-dark)`, `border-radius: var(--radius-pill)`, `height: 48px~56px`, `box-shadow: var(--shadow-btn)`
- **필터 칩 (`.chip`)**: `border-radius: var(--radius-pill)`, 선택시 `background: var(--color-primary)`, 기본시 `background: var(--color-surface-2)`
- **바텀 탭 (`.bottom-nav`)**: `height: var(--bottom-nav-height)`, `position: fixed`, `bottom: 0`, `border-radius: 12px 12px 0 0`, `box-shadow: var(--shadow-nav)`
- **등록 탭 버튼**: `width: 40px; height: 40px; border-radius: 50%; background: var(--color-primary)`

---

## 8. JavaScript 모듈 설계

### app.js — 핵심 SPA 제어

```javascript
// 주요 역할
const App = {
  currentScreen: 'screen-onboarding',

  // 화면 전환 (히스토리 없이 클래스 토글)
  navigate(screenId) { ... },

  // 하단 탭 표시/숨김 제어
  updateBottomNav(screenId) { ... },

  // 탭 활성화 상태 업데이트
  setActiveTab(tabId) { ... },

  // 토스트 메시지 표시 (2초 후 자동 숨김)
  showToast(message) { ... },

  // 삭제 모달 열기/닫기
  openDeleteModal(recipeId) { ... },
  closeDeleteModal() { ... },

  // 로그인 상태에 따른 초기 화면 결정
  init() { ... }
};
```

### auth.js — 인증 (정적 단계에서는 더미 처리)

```javascript
const Auth = {
  currentUser: null,        // 나중에 Supabase user 객체

  // 이메일 회원가입
  async signUp(name, email, password) { ... },

  // 이메일 로그인
  async signIn(email, password) { ... },

  // Google 로그인
  async signInWithGoogle() { ... },

  // Kakao 로그인
  async signInWithKakao() { ... },

  // 로그아웃
  async signOut() { ... },

  // 현재 사용자 반환
  getUser() { return this.currentUser; },

  // 인증 상태 변경 감지 (Supabase onAuthStateChange)
  onAuthChange(callback) { ... }
};
```

### recipe.js — CRUD (정적 단계에서는 샘플 데이터 사용)

```javascript
const Recipe = {
  // 내 레시피 목록 조회 (필터, 검색 포함)
  async getMyRecipes(filter = 'all', query = '') { ... },

  // 레시피 상세 조회
  async getRecipe(id) { ... },

  // 레시피 등록
  async createRecipe(data, imageFile) { ... },

  // 레시피 수정
  async updateRecipe(id, data, imageFile) { ... },

  // 레시피 삭제
  async deleteRecipe(id) { ... },

  // 레시피 카드 HTML 생성
  renderCard(recipe) { ... },

  // 목록 렌더링
  renderList(recipes) { ... }
};
```

### share.js — 공유

```javascript
const Share = {
  // Web Share API (지원 시)
  async webShare(recipe) { ... },

  // 링크 클립보드 복사
  async copyLink(recipeId) { ... },

  // Kakao 공유 (Kakao JS SDK 준비)
  kakaoShare(recipe) { ... },

  // SMS 공유
  smsShare(recipe) { ... }
};
```

---

## 9. 화면 전환 방식

### 기본 원칙

- 모든 화면은 `display: none` 기본 상태
- `is-active` 클래스가 붙은 화면만 `display: flex` (flex-col)
- 전환 시 기존 화면에서 `is-active` 제거 → 새 화면에 `is-active` 추가
- URL hash 변경 없이 순수 JS class 토글로 처리 (정적 단계)
- 새로고침 시 → 로그인 상태 확인 후 기본 화면(온보딩 또는 홈) 표시

### 전환 트리거 매핑

| 트리거 | 이동 대상 |
|--------|----------|
| [시작하기] 버튼 | → screen-login |
| 온보딩 "로그인" 링크 | → screen-login |
| 로그인 성공 | → screen-home |
| 로그인 화면 "회원가입" | → screen-signup |
| 회원가입 성공 | → screen-login |
| 회원가입 "로그인" 링크 | → screen-login |
| 레시피 카드 클릭 | → screen-detail (with recipeId) |
| 상세 [수정하기] | → screen-edit (with recipeId) |
| 상세 [공유하기] | → screen-share (with recipeId) |
| 등록 탭 클릭 | → screen-create |
| 마이 탭 클릭 | → screen-mypage |
| 홈/레시피 탭 클릭 | → screen-home |
| 뒤로가기 (← 버튼) | → 이전 화면 (history 스택 직접 관리) |
| [저장하기] 완료 | → screen-home |
| [수정 완료] 완료 | → screen-detail |
| 삭제 완료 | → screen-home |
| [취소] | → 이전 화면 |

### 간단한 히스토리 스택 구현

```javascript
const history = [];

function navigate(to) {
  history.push(App.currentScreen);
  App.navigate(to);
}

function goBack() {
  const prev = history.pop() || 'screen-home';
  App.navigate(prev);
}
```

---

## 10. 하단 탭 메뉴 표시/숨김 규칙

### 표시 (show)

| 화면 |
|------|
| screen-home |
| screen-detail |
| screen-share |
| screen-mypage |

### 숨김 (hide)

| 화면 | 이유 |
|------|------|
| screen-onboarding | 인증 전 화면 |
| screen-login | 인증 전 화면 |
| screen-signup | 인증 전 화면 |
| screen-create | 하단에 저장/취소 고정 버튼 |
| screen-edit | 하단에 수정완료/취소 고정 버튼 |

### 구현 방법

```javascript
const SCREENS_WITH_NAV = ['screen-home', 'screen-detail', 'screen-share', 'screen-mypage'];

function updateBottomNav(screenId) {
  const nav = document.getElementById('bottom-nav');
  nav.hidden = !SCREENS_WITH_NAV.includes(screenId);
}
```

### 탭 활성화 매핑

| 화면 | 활성 탭 |
|------|--------|
| screen-home | 홈 탭 또는 내 레시피 탭 |
| screen-detail | 내 레시피 탭 |
| screen-create | 등록 탭 |
| screen-share | 내 레시피 탭 |
| screen-mypage | 마이 탭 |

---

## 11. 모달/바텀시트 처리 방식

### 삭제 확인 모달 (`modal-delete`)

- 화면 `<section>` 밖에 위치 (DOM 최상단)
- 기본: `display: none` + `aria-hidden="true"`
- 열기: `display: flex` + `aria-hidden="false"` + body scroll lock (`overflow: hidden`)
- 닫기: 원래 상태로 복구

```css
.modal-overlay {
  display: none;
  position: fixed;
  inset: 0;
  background: var(--color-overlay);
  backdrop-filter: blur(2px);
  z-index: 100;
  align-items: flex-end;
  justify-content: center;
}
.modal-overlay.is-open { display: flex; }

.modal-sheet {
  background: #fff;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  width: 100%;
  max-width: var(--max-width);
  padding: 24px;
  box-shadow: 0 -4px 24px rgba(0,0,0,0.12);
}
```

### 토스트 (`toast`)

- 화면 하단 중앙 위에 position: fixed
- 성공 메시지: 어두운 pill (`#1b1c1c`)
- 2000ms 후 자동 숨김
- `is-visible` 클래스로 slide-up 애니메이션

---

## 12. 샘플 데이터 구조

정적 UI 단계에서 사용할 더미 데이터 (Supabase 연결 전).

```javascript
// js/app.js 또는 별도 data.js
const SAMPLE_RECIPES = [
  {
    id: 'r001',
    user_id: 'u001',
    title: '지중해식 아보카도 샐러드',
    description: '아침 식사로 가볍게 즐기기 좋은 신선한 아보카도와 토마토의 만남.',
    category: '양식',
    ingredients: '아보카도 1개, 방울토마토 10개, 루콜라 한 줌, 올리브오일 2큰술, 레몬즙 1큰술, 소금 약간',
    steps: ['아보카도를 반으로 자른 뒤 씨를 제거하고 한입 크기로 자른다.', '방울토마토를 반으로 자른다.', '올리브오일, 레몬즙, 소금을 섞어 드레싱을 만든다.', '재료를 그릇에 담고 드레싱을 뿌린다.'],
    memo: '아보카도는 미리 잘라두면 갈변하므로 먹기 직전에 자르는 것이 좋다.',
    image_url: 'assets/images/salad.jpg',
    is_shared: false,
    cook_time: '15분',
    created_at: '2023-11-24T00:00:00Z'
  },
  {
    id: 'r002',
    user_id: 'u001',
    title: '매콤한 스팸 김치볶음밥',
    description: '잘 익은 김치와 짭조름한 스팸의 환상적인 조화. 간단하지만 확실한 맛.',
    category: '한식',
    ingredients: '밥 2공기, 스팸 1/2캔, 김치 1컵, 고추장 1큰술, 참기름 1큰술',
    steps: ['스팸을 작은 큐브 모양으로 자른다.', '김치를 적당한 크기로 썬다.', '팬에 기름을 두르고 스팸을 볶다가 김치를 추가한다.', '밥을 넣고 강불에 볶으면서 고추장을 넣는다.', '참기름을 뿌려 마무리한다.'],
    memo: '달걀 후라이를 얹으면 더 맛있다.',
    image_url: 'assets/images/kimchi-rice.jpg',
    is_shared: true,
    cook_time: '20분',
    created_at: '2023-11-22T00:00:00Z'
  },
  {
    id: 'r003',
    user_id: 'u001',
    title: '꾸덕한 다크 초코 브라우니',
    description: '진한 다크 초콜릿의 풍미를 느낄 수 있는 홈메이드 디저트.',
    category: '디저트',
    ingredients: '다크 초콜릿 100g, 버터 80g, 설탕 100g, 달걀 2개, 밀가루 60g, 코코아 파우더 20g',
    steps: ['초콜릿과 버터를 중탕으로 녹인다.', '달걀과 설탕을 섞은 후 초콜릿 믹스에 넣는다.', '밀가루와 코코아 파우더를 체쳐 넣고 섞는다.', '180도 오븐에서 20~25분 굽는다.'],
    memo: '오븐에서 꺼낸 후 완전히 식혀야 꾸덕한 식감이 살아난다.',
    image_url: 'assets/images/brownie.jpg',
    is_shared: false,
    cook_time: '45분',
    created_at: '2023-11-15T00:00:00Z'
  }
];

const SAMPLE_USER = {
  id: 'u001',
  nickname: '김지수',
  email: 'jisoo.chef@example.com',
  avatar_url: 'assets/images/profile.jpg',
  recipe_count: 24,
  shared_count: 12
};

const CATEGORIES = ['전체', '한식', '양식', '디저트', '간단요리', '일식', '중식'];
```

---

## 13. 이후 Supabase 연결을 고려한 구조

### supabase.js 설계 (추후 활성화)

```javascript
// anon key만 사용 — service_role key는 절대 프론트엔드에 넣지 않는다
const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
export default supabase;
```

### 함수 인터페이스 일치 전략

정적 단계에서 `auth.js`와 `recipe.js`의 함수 시그니처를 미리 Supabase 패턴으로 맞춰 작성한다.  
추후 함수 내부만 `supabase.auth.*`, `supabase.from('recipes').*`로 교체하면 된다.

```javascript
// 정적 단계 (더미)
async function getMyRecipes() {
  return { data: SAMPLE_RECIPES, error: null };
}

// Supabase 연결 후 (내부만 교체)
async function getMyRecipes() {
  const { data, error } = await supabase
    .from('recipes')
    .select('*')
    .eq('user_id', Auth.getUser().id)
    .order('created_at', { ascending: false });
  return { data, error };
}
```

### RLS(Row Level Security) 준비 사항

- 정적 단계에서 `user_id` 기반 필터링 로직을 프론트엔드에 미리 반영
- Supabase 연결 시 동일한 정책을 DB 레벨에서도 적용

### 이미지 업로드 흐름 (추후)

```
파일 선택 → FileReader로 미리보기 → Supabase Storage에 업로드
→ public URL 취득 → recipes.image_url에 저장
```

---

## 14. 구현 순서

### Phase 1 — 프로젝트 기반 구축
1. `css/reset.css` 작성
2. `css/tokens.css` 작성 (디자인 토큰)
3. `index.html` 기본 구조 작성 (section 뼈대 + CDN)
4. `css/components.css` 공통 컴포넌트 스타일 작성

### Phase 2 — 인증 화면 UI
5. 온보딩 화면 정적 UI
6. 로그인 화면 정적 UI
7. 회원가입 화면 정적 UI

### Phase 3 — 주요 기능 화면 UI
8. 홈/레시피 목록 화면 (샘플 카드 포함)
9. 레시피 상세보기 화면
10. 마이페이지 화면

### Phase 4 — 편집 화면 UI
11. 레시피 등록 화면
12. 레시피 수정 화면

### Phase 5 — 오버레이 및 부가 화면 UI
13. 삭제 확인 모달 (바텀시트)
14. 공유하기 화면
15. 토스트 컴포넌트

### Phase 6 — 화면 전환 (JavaScript)
16. `app.js` — navigate(), goBack(), 초기화
17. 하단 탭 전환 및 활성화
18. 모달 열기/닫기
19. 전체 화면 전환 연결

### Phase 7 — 샘플 데이터 연동
20. 홈 화면에 샘플 레시피 카드 렌더링
21. 상세 화면에 샘플 데이터 표시
22. 검색/필터 동작 구현

### Phase 8 — 이후 (Supabase 연결)
23. Supabase 프로젝트 생성 및 환경 변수 설정
24. 인증 (이메일/Google/Kakao)
25. 레시피 CRUD
26. 이미지 업로드
27. 공유 기능

---

## 15. 테스트 체크리스트

### UI 체크리스트

- [ ] 390px 화면에서 좌우 스크롤이 생기지 않는가?
- [ ] 하단 탭이 올바른 화면에서만 표시되는가?
- [ ] 온보딩/로그인/회원가입에서 탭이 숨겨지는가?
- [ ] 등록/수정 화면에서 탭이 숨겨지는가?
- [ ] 카드 음식 이미지가 찌그러지지 않는가? (object-fit: cover)
- [ ] Hero 이미지 그라디언트 오버레이가 표시되는가?
- [ ] 삭제 모달이 기존 화면 위에 올바르게 표시되는가?
- [ ] 모달 배경 blur 효과가 적용되는가?
- [ ] 버튼 높이가 42px 이상인가?
- [ ] 입력창 focus 시 primary red 테두리가 표시되는가?
- [ ] 선택된 필터 칩이 빨간색으로 강조되는가?
- [ ] 하단 탭의 등록 버튼이 원형 빨간 버튼으로 표시되는가?
- [ ] 폰트 — 로고는 Poppins, 본문은 Pretendard가 적용되는가?
- [ ] iOS Safari 하단 safe area와 겹치지 않는가? (env(safe-area-inset-bottom))
- [ ] 100dvh가 정상적으로 동작하는가?
- [ ] 토스트 메시지가 표시되고 2초 후 사라지는가?

### 화면 전환 체크리스트

- [ ] [시작하기] 클릭 → 로그인 화면으로 이동
- [ ] 로그인 화면 [회원가입] → 회원가입 화면으로 이동
- [ ] 뒤로가기(←) 버튼이 이전 화면으로 이동하는가?
- [ ] 레시피 카드 클릭 → 상세 화면으로 이동
- [ ] 상세 [수정하기] → 수정 화면으로 이동
- [ ] 상세 [공유하기] → 공유 화면으로 이동
- [ ] 하단 탭 클릭 시 해당 화면으로 이동
- [ ] 삭제 모달 [취소] 클릭 → 모달 닫힘
- [ ] 새로고침 시 온보딩 화면에서 시작

### 접근성 체크리스트

- [ ] 모달 open/close 시 `aria-hidden` 속성이 토글되는가?
- [ ] 토스트에 `aria-live="polite"` 속성이 있는가?
- [ ] 이미지에 적절한 `alt` 속성이 있는가?
- [ ] 입력창에 `label` 또는 `aria-label`이 연결되어 있는가?
- [ ] 버튼에 명확한 텍스트 또는 `aria-label`이 있는가?

---

*이 구현 계획서는 Figma 디자인(hpp83Fj0q0rEUiGXFBRYAI)과 CLAUDE.md를 기준으로 작성되었다.*
