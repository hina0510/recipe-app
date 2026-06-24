# Supabase Setup Guide — My Recipe Book

> 작성일: 2026-06-23
> 대상: 새 Supabase 프로젝트 초기 설정
> 주의: 이 문서의 SQL은 Supabase SQL Editor에 직접 붙여넣어 실행한다.

---

## 실행 순서

| 단계 | 작업 | 방법 |
|------|------|------|
| Step 1 | 테이블 생성 SQL | SQL Editor |
| Step 2 | 트리거 SQL | SQL Editor |
| Step 3 | RLS 정책 SQL | SQL Editor |
| Step 4 | Storage 버킷 생성 | Dashboard |
| Step 5 | Storage 정책 SQL | SQL Editor |
| Step 6 | 실행 후 확인 | Dashboard |

---

## Step 1 — 테이블 생성 SQL

Supabase Dashboard → SQL Editor → New query에 아래 SQL을 붙여넣고 실행한다.

```sql
-- ============================================================
-- My Recipe Book — 테이블 생성
-- 실행: Supabase Dashboard > SQL Editor
-- 주의: DROP TABLE 없음. 중복 실행해도 안전.
-- ============================================================

-- 1. profiles 테이블
-- auth.users row가 생성된 후 트리거가 자동으로 row를 삽입한다.
CREATE TABLE IF NOT EXISTS profiles (
  id          uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       text,
  nickname    text,
  avatar_url  text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

-- 2. recipes 테이블
-- ingredients : 텍스트로 저장 (예: "아보카도 1개, 방울토마토 10개")
-- steps       : JSON.stringify된 문자열 배열을 text로 저장
--               frontend에서 JSON.stringify / JSON.parse를 직접 처리하므로
--               jsonb가 아닌 text 사용 (frontend 코드 변경 불필요)
-- image_path  : Storage 내부 경로 (삭제 시 Storage.remove에 사용)
-- share_slug  : 공유 URL용 고유 슬러그 (공유 기능 구현 시 활용)
CREATE TABLE IF NOT EXISTS recipes (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title       text        NOT NULL,
  description text,
  category    text,
  ingredients text,
  steps       text,
  memo        text,
  image_url   text,
  image_path  text,
  is_shared   boolean     DEFAULT false,
  share_slug  text        UNIQUE,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);
```

---

## Step 2 — 트리거 SQL

테이블 생성 후 아래 SQL을 실행한다.

```sql
-- ============================================================
-- My Recipe Book — 트리거
-- ============================================================

-- 1. updated_at 자동 갱신 함수
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. profiles updated_at 트리거
DROP TRIGGER IF EXISTS set_profiles_updated_at ON profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- 3. recipes updated_at 트리거
DROP TRIGGER IF EXISTS set_recipes_updated_at ON recipes;
CREATE TRIGGER set_recipes_updated_at
  BEFORE UPDATE ON recipes
  FOR EACH ROW EXECUTE PROCEDURE public.set_updated_at();

-- 4. 회원가입 시 profiles row 자동 생성 함수
--    이메일 가입: raw_user_meta_data에 full_name 없으면 email 앞부분을 nickname으로 사용
--    Google/Kakao 소셜 가입: full_name 또는 name 필드에서 닉네임 추출
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, nickname, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. auth.users INSERT 시 트리거 실행
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
```

---

## Step 3 — RLS 정책 SQL

트리거 실행 후 아래 SQL을 실행한다.
`DROP POLICY IF EXISTS` 구문이 포함되어 있으므로 중복 실행해도 안전하다.

```sql
-- ============================================================
-- My Recipe Book — RLS 정책
-- ============================================================

-- ──────────────────────────────────────────────
-- profiles 테이블 RLS
-- ──────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 본인 프로필만 조회 가능
DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
CREATE POLICY "profiles_select_own"
  ON profiles
  FOR SELECT
  USING (auth.uid() = id);

-- 본인 프로필만 수정 가능
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
  ON profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- 본인 id로만 INSERT 가능 (트리거에서 SECURITY DEFINER로 처리하지만 명시적 정책 추가)
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own"
  ON profiles
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ──────────────────────────────────────────────
-- recipes 테이블 RLS
-- ──────────────────────────────────────────────
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

-- 본인 레시피 조회 (로그인한 사용자)
DROP POLICY IF EXISTS "recipes_select_own" ON recipes;
CREATE POLICY "recipes_select_own"
  ON recipes
  FOR SELECT
  USING (auth.uid() = user_id);

-- is_shared = true 레시피는 누구나(anon 포함) 조회 가능
-- 공유 링크 기능, 소셜 공유 미리보기 등에 사용
DROP POLICY IF EXISTS "recipes_select_shared" ON recipes;
CREATE POLICY "recipes_select_shared"
  ON recipes
  FOR SELECT
  TO public
  USING (is_shared = true);

-- 로그인한 사용자만 INSERT 가능 + user_id는 반드시 본인 uid
DROP POLICY IF EXISTS "recipes_insert_own" ON recipes;
CREATE POLICY "recipes_insert_own"
  ON recipes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 본인 레시피만 수정 가능
DROP POLICY IF EXISTS "recipes_update_own" ON recipes;
CREATE POLICY "recipes_update_own"
  ON recipes
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- 본인 레시피만 삭제 가능
DROP POLICY IF EXISTS "recipes_delete_own" ON recipes;
CREATE POLICY "recipes_delete_own"
  ON recipes
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
```

---

## Step 4 — Storage 버킷 생성 (Dashboard)

SQL로 버킷을 생성하면 설정 불일치가 발생할 수 있으므로
**반드시 Dashboard에서 직접 생성**한다.

### 버킷 생성 절차

1. Supabase Dashboard → **Storage** → **New bucket** 클릭
2. 아래 값으로 설정:

| 항목 | 값 |
|------|-----|
| Bucket name | `recipe-images` |
| Public bucket | **체크 (Public)** |
| File size limit | 5 MB (권장) |
| Allowed MIME types | `image/jpeg, image/png, image/webp, image/gif` |

3. **Save** 클릭

> Public bucket으로 설정하면 업로드된 이미지 파일의 공개 URL을 `getPublicUrl()`로 즉시 얻을 수 있다.
> 이 URL이 `recipes.image_url`에 저장된다.

---

## Step 5 — Storage 정책 SQL

버킷 생성 후 아래 SQL을 실행한다.

이미지 경로 패턴은 `{userId}/{timestamp}.{ext}` 형식이다 (recipe.js 기준).
정책은 첫 번째 폴더명(userId)과 `auth.uid()`를 비교해 소유자를 판별한다.

```sql
-- ============================================================
-- My Recipe Book — Storage 정책
-- 버킷: recipe-images
-- 경로 패턴: {userId}/{timestamp}.{ext}
-- ============================================================

-- Public read: 누구나 이미지 조회 가능 (public bucket 기본 동작 보강)
DROP POLICY IF EXISTS "recipe-images public read" ON storage.objects;
CREATE POLICY "recipe-images public read"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'recipe-images');

-- 로그인한 사용자만 업로드 가능 + 본인 userId 폴더에만 업로드
DROP POLICY IF EXISTS "recipe-images upload authenticated" ON storage.objects;
CREATE POLICY "recipe-images upload authenticated"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'recipe-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- 본인이 업로드한 이미지만 삭제 가능
DROP POLICY IF EXISTS "recipe-images delete own" ON storage.objects;
CREATE POLICY "recipe-images delete own"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'recipe-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- 본인이 업로드한 이미지만 수정 가능 (덮어쓰기)
DROP POLICY IF EXISTS "recipe-images update own" ON storage.objects;
CREATE POLICY "recipe-images update own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'recipe-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
```

---

## Step 6 — 실행 후 확인 체크리스트

### 테이블 확인

- [ ] Dashboard → **Table Editor** → `profiles` 테이블이 보이는가?
- [ ] Dashboard → **Table Editor** → `recipes` 테이블이 보이는가?
- [ ] `recipes` 테이블에 `share_slug` 컬럼이 있고 UNIQUE 제약이 걸려 있는가?
- [ ] `recipes` 테이블에 `image_path` 컬럼이 있는가?

### 트리거 확인

- [ ] Dashboard → **Database** → **Functions** → `handle_new_user` 함수가 있는가?
- [ ] Dashboard → **Database** → **Triggers** → `on_auth_user_created` 트리거가 있는가?
- [ ] Dashboard → **Database** → **Triggers** → `set_profiles_updated_at`, `set_recipes_updated_at` 트리거가 있는가?

### RLS 확인

- [ ] Dashboard → **Table Editor** → `profiles` → **RLS** 탭 → RLS 활성화 상태인가?
- [ ] Dashboard → **Table Editor** → `recipes` → **RLS** 탭 → RLS 활성화 상태인가?
- [ ] `recipes` 테이블에 5개 정책이 모두 있는가? (select_own, select_shared, insert_own, update_own, delete_own)

### Storage 확인

- [ ] Dashboard → **Storage** → `recipe-images` 버킷이 있는가?
- [ ] 버킷이 **Public** 상태인가?
- [ ] Dashboard → **Storage** → **Policies** → 4개 정책이 있는가?

### 트리거 동작 확인

테스트 계정으로 회원가입 후 아래 SQL로 profiles row가 자동 생성되었는지 확인한다.

```sql
SELECT * FROM profiles;
```

---

## 키(Key) 사용 규칙

### 절대 사용하면 안 되는 키

```
service_role key
```

- 이 키는 RLS 정책을 완전히 우회한다.
- 브라우저(프론트엔드) 코드에 절대 넣지 않는다.
- .env 파일에도 커밋하지 않는다.
- Supabase Dashboard → Settings → API에서 **절대 복사하지 않는다**.

### 브라우저에서 사용하는 키

```
anon public key (= API key)
```

- Supabase Dashboard → **Settings** → **API** → **Project API keys** → `anon` `public` 항목
- 이 키는 RLS 정책의 보호 아래 작동하므로 프론트엔드에서 사용해도 안전하다.
- `js/supabase.js` 파일의 `SUPABASE_ANON_KEY` 변수에 이 키를 입력한다.

### Project URL 위치

- Supabase Dashboard → **Settings** → **API** → **Project URL**
- `js/supabase.js` 파일의 `SUPABASE_URL` 변수에 입력한다.

```javascript
// js/supabase.js
const SUPABASE_URL     = 'https://YOUR_PROJECT_ID.supabase.co';  // Project URL
const SUPABASE_ANON_KEY = 'eyJ...';                              // anon public key만 사용
```

---

## 데이터 타입 설계 결정 메모

### ingredients — `text` 선택 이유

recipe.js에서 `ingredients`는 단순 문자열로 처리된다.

```javascript
// 저장 시
ingredients: recipeData.ingredients || ''   // 그대로 text 저장

// 검색 시
r.ingredients.toLowerCase().includes(q)    // 문자열 검색
```

문자열로 충분하므로 `text`를 사용한다.

### steps — `text` 선택 이유

recipe.js에서 `steps`는 JavaScript 배열을 JSON.stringify한 문자열로 저장한다.

```javascript
// 저장 시
steps: JSON.stringify(Array.isArray(recipeData.steps) ? recipeData.steps : [])
// DB에 저장되는 값 예시: '["1단계 설명","2단계 설명","3단계 설명"]'

// 조회 후 파싱 시
steps = JSON.parse(row.steps || '[]')
```

DB 컬럼이 `jsonb`이면 Supabase JS 클라이언트가 자동으로 JavaScript 배열로 변환해 반환하므로
`JSON.parse(row.steps)`가 TypeError를 발생시킨다.
따라서 프론트엔드 코드 변경 없이 동작하도록 `text`를 사용한다.

---

*이 문서는 recipe.js, CLAUDE.md, IMPLEMENTATION_PLAN.md를 기준으로 작성되었다.*
