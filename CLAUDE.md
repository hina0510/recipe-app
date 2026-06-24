# CLAUDE.md

## 1. Project Overview

이 프로젝트는 **My Recipe Book 레시피 관리 모바일 웹앱**이다.

사용자는 회원가입과 로그인을 통해 서비스를 이용하며, 로그인 후 자신만의 레시피를 등록, 조회, 상세보기, 수정, 삭제, 공유할 수 있다.

전체 앱은 **HTML, CSS, Vanilla JavaScript**만 사용해서 구현한다.

React, Vue, Next.js, jQuery는 사용하지 않는다.

백엔드는 **Supabase**를 사용한다.

Supabase는 인증, 데이터베이스, 이미지 스토리지 용도로 사용한다.

프로젝트는 모바일 화면을 기준으로 하는 **모바일 우선 웹앱**으로 구현한다.

디자인 기준은 Figma에서 최종 수정된 모바일 앱 디자인을 따른다.

---

## 2. Tech Stack

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript

### Backend / BaaS

- Supabase Auth
- Supabase Database
- Supabase Storage

### External Features

- Google Login via Supabase Auth Provider
- Kakao Login via Supabase Auth Provider 또는 Kakao OAuth 연동
- Kakao Share API 또는 Web Share API
- Clipboard API for link copy

---

## 3. Implementation Style

이 프로젝트는 여러 HTML 파일로 나누지 않고, 가능하면 **index.html 하나에서 동작하는 SPA 구조**로 구현한다.

각 화면은 `section` 단위로 나누고, JavaScript로 필요한 화면만 보여준다.

예시는 다음과 같다.

```html
<section id="screen-onboarding" class="screen is-active"></section>
<section id="screen-signup" class="screen"></section>
<section id="screen-login" class="screen"></section>
<section id="screen-home" class="screen"></section>
<section id="screen-recipes" class="screen"></section>
<section id="screen-detail" class="screen"></section>
<section id="screen-create" class="screen"></section>
<section id="screen-edit" class="screen"></section>
<section id="screen-share" class="screen"></section>
<section id="screen-mypage" class="screen"></section>
```

화면 전환은 `is-active` 클래스를 기준으로 처리한다.

브라우저 새로고침 시에도 기본 화면 또는 로그인 상태에 맞는 화면으로 이동하도록 처리한다.

---

## 4. Design Reference

Figma 최종 디자인에는 다음 화면들이 포함되어 있다.

1. 온보딩 / 시작 화면
2. 회원가입 화면
3. 로그인 화면
4. 홈 / 내 레시피 목록 화면
5. 레시피 상세보기 화면
6. 새 레시피 등록 화면
7. 레시피 수정 화면
8. 삭제 확인 모달 화면
9. 레시피 공유하기 화면
10. 마이페이지 화면

디자인은 음식 사진 중심의 카드형 모바일 UI이다.

Primary CTA는 강한 레드 컬러를 사용한다.

하단 탭 메뉴는 앱처럼 고정된 형태로 사용한다.

전체 분위기는 깔끔하고 직관적인 레시피 관리 앱 느낌을 유지한다.

---

## 5. Font Rules

프로젝트 전체에서 사용하는 폰트는 **Pretendard**와 **Poppins**이다.

폰트는 CDN 방식으로 연결한다.

한글 UI에는 **Pretendard**를 사용한다.

영문 로고와 주요 영문 타이틀에는 **Poppins**를 사용한다.

### CDN Import Example

CSS 최상단에 다음 CDN을 추가한다.

```css
@import url("https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css");
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&display=swap");
```

### Font CSS Variables

```css
:root {
  --font-ko: "Pretendard", sans-serif;
  --font-en: "Poppins", sans-serif;
}
```

### Base Font Rule

```css
html,
body {
  font-family: var(--font-ko);
}

button,
input,
textarea,
select {
  font-family: inherit;
}
```

### English Logo / Main Title Rule

```css
.logo,
.app-title,
.hero-title,
.screen-title.en {
  font-family: var(--font-en), var(--font-ko);
}
```

### Important Font Rule

- 한글 본문은 Pretendard를 사용한다.
- 하단 탭 메뉴는 Pretendard를 사용한다.
- 입력창, 버튼, 카드 텍스트는 Pretendard를 사용한다.
- `My Recipe Book` 같은 영문 로고는 Poppins를 사용한다.
- 불필요한 다른 폰트는 추가하지 않는다.

---

## 6. Color System

Figma 디자인을 기준으로 다음 색상을 사용한다.

```css
:root {
  --color-primary: #dc2626;
  --color-primary-dark: #b91c1c;
  --color-secondary: #ea580c;
  --color-success: #16a34a;
  --color-warning: #d97706;
  --color-error: #ef4444;
  --color-info: #2563eb;

  --color-text: #171717;
  --color-text-sub: #525252;
  --color-text-muted: #737373;
  --color-border: #e5e5e5;
  --color-line: #f5f5f5;

  --color-bg: #ffffff;
  --color-surface: #ffffff;
  --color-soft: #fafafa;
  --color-primary-soft: #fef2f2;
}
```

Primary red `#dc2626`은 주요 CTA와 선택 상태에만 사용한다.

삭제, 실패, 경고 등에는 semantic color를 사용한다.

단순 장식 요소에 primary color를 과도하게 사용하지 않는다.

---

## 7. Layout Rules

모바일 기준 레이아웃으로 구현한다.

기본 디자인 폭은 `390px` 안팎을 기준으로 한다.

실제 브라우저에서는 전체 화면에 맞게 늘어나되, 앱 컨테이너의 최대 폭을 제한할 수 있다.

```css
.app {
  width: 100%;
  min-height: 100dvh;
  max-width: 430px;
  margin: 0 auto;
  background: var(--color-bg);
  position: relative;
  overflow-x: hidden;
}
```

각 화면은 모바일 앱처럼 세로 스크롤이 가능해야 한다.

하단 탭 메뉴가 있는 화면은 하단 공간이 가려지지 않도록 `padding-bottom`을 충분히 준다.

```css
.screen.has-bottom-nav {
  padding-bottom: 88px;
}
```

등록 화면과 수정 화면에서는 하단 탭 메뉴를 숨기고, 저장/취소 버튼을 하단에 배치한다.

---

## 8. Spacing / Radius / Shadow

### Spacing

6px 기반 spacing을 사용한다.

```css
:root {
  --space-xs: 3px;
  --space-sm: 6px;
  --space-md: 12px;
  --space-lg: 18px;
  --space-xl: 24px;
  --space-2xl: 36px;
  --space-3xl: 48px;
}
```

### Radius

```css
:root {
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-pill: 9999px;
}
```

버튼은 pill radius를 사용한다.

카드와 입력창은 12px radius를 사용한다.

모달과 바텀시트는 16px radius를 사용한다.

### Shadow

```css
:root {
  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.12);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.16);
  --shadow-xl: 0 12px 32px rgba(0, 0, 0, 0.2);
}
```

---

## 9. Screen Structure

### 9.1 Onboarding Screen

온보딩 화면은 첫 진입 화면이다.

음식 사진을 크게 보여주고, 앱 이름과 간단한 소개 문구를 표시한다.

주요 버튼은 다음과 같다.

- 시작하기
- 가입하기
- 공유하기 또는 소개 버튼

온보딩 화면에는 하단 탭 메뉴를 표시하지 않는다.

---

### 9.2 Signup Screen

회원가입 화면에는 다음 요소를 포함한다.

- 상단 뒤로가기 버튼
- `My Recipe Book` 로고
- 음식 이미지 배너
- 이름 입력창
- 이메일 입력창
- 비밀번호 입력창
- 가입하기 버튼
- Google 회원가입 버튼
- Kakao 회원가입 버튼
- 로그인 이동 링크

회원가입 화면에는 하단 탭 메뉴를 표시하지 않는다.

---

### 9.3 Login Screen

로그인 화면에는 다음 요소를 포함한다.

- 상단 음식 이미지 배너
- `My Recipe Book` 로고
- 이메일 입력창
- 비밀번호 입력창
- 비밀번호 찾기 링크
- 로그인 버튼
- Google 로그인 버튼
- Kakao 로그인 버튼
- 회원가입 이동 버튼

로그인 화면에는 하단 탭 메뉴를 표시하지 않는다.

---

### 9.4 Home / Recipe List Screen

홈 또는 내 레시피 목록 화면은 로그인 후 가장 중요한 화면이다.

다음 요소를 포함한다.

- 상단 앱바
- `My Recipe Book` 로고
- 사용자 인사말
- 검색창
- 카테고리 필터 칩
- 레시피 카드 목록
- 좋아요 또는 즐겨찾기 아이콘
- 하단 탭 메뉴

검색창은 pill radius를 사용한다.

필터 칩은 선택 상태와 기본 상태를 구분한다.

레시피 카드는 음식 사진, 제목, 설명, 날짜, 상태 정보를 포함한다.

---

### 9.5 Recipe Detail Screen

레시피 상세보기 화면에는 다음 요소를 포함한다.

- 상단 뒤로가기 버튼
- 앱 이름
- 음식 대표 이미지
- 카테고리 칩
- 레시피 제목
- 필요한 재료 리스트
- 조리 단계 리스트
- 쉐프의 팁 또는 메모 영역
- 수정하기 버튼
- 공유하기 버튼
- 하단 탭 메뉴

상세보기 화면에서만 수정, 삭제, 공유 기능으로 이동한다.

삭제 버튼은 너무 강하게 노출하지 않고, 필요한 경우 더보기 메뉴 또는 보조 액션으로 둔다.

---

### 9.6 Create Recipe Screen

새 레시피 등록 화면에는 다음 요소를 포함한다.

- 상단 뒤로가기 버튼
- 화면 제목 `새 레시피 등록`
- 사진 찍기 / 이미지 업로드 영역
- 레시피 제목 입력창
- 재료 입력 영역
- 조리 순서 입력 영역
- 팁 / 메모 입력 영역
- 취소 버튼
- 저장하기 버튼

등록 화면에는 하단 탭 메뉴를 표시하지 않는다.

대신 화면 하단에 고정된 액션 영역을 둔다.

```text
[취소] [저장하기]
```

---

### 9.7 Edit Recipe Screen

레시피 수정 화면은 등록 화면과 유사한 구조를 사용한다.

다음 요소를 포함한다.

- 기존 음식 사진
- 사진 변경 버튼
- 기존 제목
- 기존 재료
- 기존 조리 순서
- 기존 메모
- 취소 버튼
- 수정 완료 버튼

수정 화면에는 하단 탭 메뉴를 표시하지 않는다.

---

### 9.8 Delete Confirm Modal

삭제 확인은 별도 페이지가 아니라 모달 또는 바텀시트로 처리한다.

다음 문구를 포함한다.

```text
정말 이 레시피를 삭제하시겠어요?
삭제된 레시피는 복구할 수 없어요.
```

버튼은 다음과 같다.

- 삭제하기
- 취소

삭제하기 버튼은 destructive 스타일로 구현한다.

---

### 9.9 Share Screen / Share Bottom Sheet

공유 기능은 상세보기 화면에서 실행한다.

공유 화면 또는 바텀시트에는 다음 요소를 포함한다.

- 레시피 공유하기 제목
- 공유할 레시피 미리보기 카드
- Kakao 공유
- 문자 메시지
- 링크 복사
- 기타 공유

하단 탭 메뉴는 공유 화면에서 표시할 수 있지만, 바텀시트 형태라면 기존 상세보기 화면 위에 띄운다.

---

### 9.10 My Page Screen

마이페이지에는 다음 요소를 포함한다.

- 프로필 이미지
- 사용자 이름
- 이메일
- 등록한 레시피 수
- 공유한 레시피 수
- 내 정보 수정
- 알림 설정
- 스크랩한 레시피
- 로그아웃 버튼
- 하단 탭 메뉴

---

## 10. Bottom Tab Navigation

하단 탭 메뉴는 주요 탐색 화면에만 표시한다.

탭 구성은 다음과 같다.

```text
홈 | 내 레시피 | 등록 | 마이
```

각 탭에는 아이콘과 라벨을 함께 표시한다.

현재 선택된 탭은 primary red로 강조한다.

등록 탭은 중앙의 primary 원형 버튼 또는 강조 버튼으로 표현할 수 있다.

### Show Bottom Navigation

다음 화면에서는 하단 탭 메뉴를 표시한다.

- 홈 화면
- 내 레시피 목록 화면
- 레시피 상세보기 화면
- 마이페이지 화면

### Hide Bottom Navigation

다음 화면에서는 하단 탭 메뉴를 숨긴다.

- 온보딩 화면
- 로그인 화면
- 회원가입 화면
- 레시피 등록 화면
- 레시피 수정 화면

삭제 확인 모달과 공유 바텀시트는 기존 화면 위에 표시한다.

---

## 11. Component Rules

### Buttons

Primary button은 다음 스타일을 기준으로 한다.

```css
.btn-primary {
  background: var(--color-primary);
  color: #fff;
  border: 0;
  border-radius: var(--radius-pill);
  min-height: 42px;
  padding: 0 20px;
  font-weight: 600;
}
```

Secondary button은 white background와 primary border를 사용한다.

Ghost button은 연한 회색 배경 또는 투명 배경을 사용한다.

Destructive button은 삭제 기능에만 사용한다.

---

### Inputs

입력창은 42px 이상 높이를 사용한다.

```css
.form-input {
  width: 100%;
  min-height: 42px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 10px 14px;
  background: #fff;
  box-shadow: var(--shadow-sm);
}
```

focus 상태에서는 primary color를 사용한다.

```css
.form-input:focus {
  border-color: var(--color-primary);
  outline: none;
  box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.25);
}
```

---

### Recipe Cards

레시피 카드는 음식 사진 중심으로 구성한다.

카드에는 다음 요소가 들어간다.

- 음식 이미지
- 카테고리 또는 상태 칩
- 레시피 제목
- 간단 설명
- 등록 날짜
- 좋아요 또는 공유 아이콘

이미지 비율은 카드에서는 16:9 또는 1:1을 일관되게 사용한다.

---

### Chips

필터 칩은 pill 형태로 만든다.

선택된 필터는 primary background와 white text를 사용한다.

---

### Modal / Bottom Sheet

모달과 바텀시트는 16px radius를 사용한다.

모달 배경에는 반투명 overlay를 사용한다.

삭제 확인 모달은 사용자 실수를 방지하기 위해 명확한 문구를 포함한다.

---

## 12. JavaScript Module Structure

권장 파일 구조는 다음과 같다.

```text
recipe-mobile-app/
├─ index.html
├─ css/
│  ├─ reset.css
│  ├─ style.css
│  └─ responsive.css
├─ js/
│  ├─ app.js
│  ├─ auth.js
│  ├─ recipe.js
│  ├─ supabase.js
│  └─ share.js
├─ assets/
│  ├─ images/
│  └─ icons/
├─ docs/
│  └─ DESIGN.md
└─ README.md
```

### app.js

앱의 전체 화면 전환과 초기화를 담당한다.

역할은 다음과 같다.

- 화면 전환
- 하단 탭 활성화
- 로그인 상태 확인
- 공통 이벤트 연결
- toast 표시
- modal 열기/닫기

### auth.js

인증 관련 기능을 담당한다.

역할은 다음과 같다.

- 이메일 회원가입
- 이메일 로그인
- Google 로그인
- Kakao 로그인
- 로그아웃
- 현재 사용자 조회
- 로그인 상태 감지

### recipe.js

레시피 CRUD 기능을 담당한다.

역할은 다음과 같다.

- 레시피 등록
- 이미지 업로드
- 내 레시피 목록 조회
- 레시피 상세 조회
- 레시피 수정
- 레시피 삭제
- 카테고리 필터
- 검색

### supabase.js

Supabase client 설정을 담당한다.

프론트엔드에는 절대 `service_role key`를 넣지 않는다.

반드시 `anon public key`만 사용한다.

### share.js

공유 기능을 담당한다.

역할은 다음과 같다.

- 링크 복사
- Web Share API
- Kakao Share API 준비
- 공유 완료 toast 표시

---

## 13. Supabase Data Model

### profiles table

```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  nickname text,
  avatar_url text,
  created_at timestamp with time zone default now()
);
```

### recipes table

```sql
create table recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  category text,
  ingredients text,
  steps text,
  memo text,
  image_url text,
  is_shared boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);
```

음식 사진은 Supabase Storage에 저장하고, 저장된 이미지 URL을 `recipes.image_url`에 저장한다.

---

## 14. Auth Rules

로그인하지 않은 사용자는 다음 화면에 접근할 수 없다.

- 홈
- 내 레시피 목록
- 레시피 등록
- 레시피 상세보기
- 레시피 수정
- 마이페이지

로그인하지 않은 사용자가 위 화면에 접근하면 로그인 화면으로 이동시킨다.

로그인한 사용자는 자신이 생성한 레시피만 수정하고 삭제할 수 있다.

프론트엔드에서도 `user_id`를 확인하고, Supabase RLS에서도 한 번 더 제한한다.

---

## 15. Recipe CRUD Flow

### Create

```text
등록 탭 클릭
↓
새 레시피 등록 화면
↓
음식 사진 업로드
↓
제목, 재료, 조리 순서, 메모 입력
↓
저장하기
↓
Supabase Storage에 이미지 업로드
↓
recipes 테이블에 데이터 저장
↓
내 레시피 목록으로 이동
```

### Read

```text
내 레시피 목록
↓
현재 로그인 사용자의 recipes 조회
↓
레시피 카드 렌더링
↓
카드 클릭
↓
상세보기 화면 이동
```

### Update

```text
상세보기
↓
수정하기 클릭
↓
수정 화면
↓
내용 수정
↓
수정 완료
↓
recipes 테이블 업데이트
↓
상세보기 또는 목록으로 이동
```

### Delete

```text
상세보기
↓
삭제 클릭
↓
삭제 확인 모달
↓
삭제하기 클릭
↓
recipes 테이블 삭제
↓
내 레시피 목록으로 이동
```

### Share

```text
상세보기
↓
공유하기 클릭
↓
공유 바텀시트 열기
↓
Kakao 공유 / 링크 복사 / 기타 공유 선택
↓
공유 완료 toast 표시
```

---

## 16. Accessibility / UX Rules

모든 버튼은 모바일에서 누르기 쉬운 크기로 만든다.

주요 버튼의 높이는 최소 42px 이상으로 한다.

클릭 가능한 요소에는 `cursor: pointer`를 적용한다.

이미지에는 적절한 `alt`를 넣는다.

입력창에는 `label`을 연결한다.

에러 메시지는 사용자가 이해하기 쉬운 한국어로 표시한다.

예시는 다음과 같다.

```text
이메일을 입력해주세요.
비밀번호를 입력해주세요.
레시피 제목을 입력해주세요.
사진 업로드에 실패했습니다.
레시피가 저장되었습니다.
```

---

## 17. Mobile Interaction Rules

모바일 웹앱이므로 다음 사항을 지킨다.

- 화면 좌우 스크롤이 생기지 않게 한다.
- 하단 탭 메뉴가 iOS Safari 하단 영역과 겹치지 않게 한다.
- `100vh` 대신 가능하면 `100dvh`를 사용한다.
- 입력 화면에서는 키보드가 올라와도 저장 버튼이 너무 심하게 가려지지 않게 한다.
- 모달과 바텀시트는 터치하기 쉬운 크기로 만든다.
- 이미지 업로드 버튼은 명확하게 보이게 한다.

---

## 18. Image Upload Rules

음식 사진 업로드는 다음 방식으로 구현한다.

- `<input type="file" accept="image/*" capture="environment">` 사용 가능
- 모바일에서 카메라 촬영과 갤러리 업로드를 모두 고려한다.
- 업로드 전 미리보기를 제공한다.
- 이미지가 없으면 기본 placeholder를 보여준다.
- Supabase Storage 업로드 후 URL을 recipes 테이블에 저장한다.

---

## 19. Security Rules

프론트엔드 코드에는 Supabase `service_role key`를 절대 넣지 않는다.

브라우저에서 사용하는 키는 Supabase `anon public key`만 사용한다.

사용자별 데이터 접근 제한은 반드시 RLS 정책으로 처리한다.

수정과 삭제는 프론트엔드 확인뿐 아니라 Supabase 정책에서도 제한한다.

---

## 20. Development Rules for Claude Code

Claude Code는 작업할 때 다음 규칙을 반드시 지킨다.

1. 한 번에 너무 많은 기능을 구현하지 않는다.
2. 먼저 파일 구조와 정적 UI를 만든다.
3. 그 다음 화면 전환을 구현한다.
4. 그 다음 Supabase 인증을 연결한다.
5. 그 다음 레시피 CRUD를 구현한다.
6. 그 다음 이미지 업로드를 연결한다.
7. 그 다음 공유 기능을 구현한다.
8. 작업 후 변경한 파일과 핵심 변경 내용을 설명한다.
9. 기존 디자인과 다른 방향으로 임의 변경하지 않는다.
10. Figma 디자인의 화면 구성, 색상, 간격, 버튼 스타일을 최대한 유지한다.
11. jQuery는 사용하지 않는다.
12. React, Vue, Next.js는 사용하지 않는다.
13. 불필요한 라이브러리를 추가하지 않는다.
14. HTML, CSS, Vanilla JavaScript 기준으로 구현한다.

---

## 21. Suggested Implementation Order

Claude Code는 다음 순서로 작업하는 것을 권장한다.

```text
1. 프로젝트 파일 구조 생성
2. reset.css 작성
3. style.css에 디자인 토큰 작성
4. index.html에 화면 section 구조 작성
5. 공통 컴포넌트 UI 작성
6. 온보딩 / 로그인 / 회원가입 정적 UI 구현
7. 홈 / 내 레시피 목록 / 마이페이지 정적 UI 구현
8. 등록 / 상세 / 수정 화면 정적 UI 구현
9. 삭제 모달 / 공유 바텀시트 구현
10. app.js로 화면 전환 구현
11. auth.js로 인증 구현
12. recipe.js로 CRUD 구현
13. storage 이미지 업로드 구현
14. share.js로 공유 기능 구현
15. 모바일 테스트
16. 오류 수정
17. README 작성
18. Vercel 배포 준비
```

---

## 22. Testing Checklist

완성 후 다음 항목을 확인한다.

### UI Test

- 모바일 390px 기준으로 화면이 깨지지 않는가?
- 하단 탭이 화면 하단에 잘 고정되는가?
- 등록/수정 화면에서 하단 탭이 숨겨지는가?
- 버튼이 충분히 크고 누르기 쉬운가?
- 음식 이미지가 찌그러지지 않는가?
- 모달과 바텀시트가 디자인과 유사한가?

### Auth Test

- 회원가입이 되는가?
- 로그인이 되는가?
- 로그아웃이 되는가?
- 로그인하지 않은 사용자가 보호 화면에 접근하면 로그인 화면으로 이동하는가?
- Google 로그인 버튼이 동작하는가?
- Kakao 로그인 버튼이 동작하는가?

### Recipe Test

- 새 레시피 등록이 되는가?
- 음식 사진 업로드가 되는가?
- 내 레시피 목록에 등록한 레시피가 표시되는가?
- 레시피 상세보기로 이동되는가?
- 레시피 수정이 되는가?
- 레시피 삭제 전 확인 모달이 뜨는가?
- 삭제 후 목록에서 사라지는가?
- 본인 레시피만 수정/삭제할 수 있는가?

### Share Test

- 공유 버튼 클릭 시 공유 바텀시트가 열리는가?
- 링크 복사가 되는가?
- Web Share API가 지원되는 환경에서 공유가 되는가?
- 공유 완료 메시지가 표시되는가?

---

## 23. Final Notes

이 프로젝트는 수업 또는 팀 프로젝트에서 구현 가능한 수준을 유지한다.

디자인 완성도를 유지하되, 기능 구현이 지나치게 복잡해지지 않도록 한다.

우선순위는 다음과 같다.

```text
1순위: 모바일 UI 완성도
2순위: 로그인 / 회원가입
3순위: 레시피 등록 / 목록 / 상세 / 수정 / 삭제
4순위: 이미지 업로드
5순위: 공유 기능
6순위: 추가 편의 기능
```

최종 구현 기준은 Figma 디자인과 이 `CLAUDE.md` 파일이다.
