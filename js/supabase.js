// ============================================================
// Supabase Client — My Recipe Book
// ============================================================
// 키 위치: Supabase Dashboard → Settings → API
//
// SUPABASE_URL
//   → "Project URL" 항목 (https://xxxxxx.supabase.co)
//   → /rest/v1/ 등 경로를 절대 붙이지 않는다.
//
// SUPABASE_PUBLISHABLE_KEY
//   → "Project API keys" → anon / public 항목
//   → service_role key는 절대 이 파일에 넣지 않는다.
// ============================================================

const SUPABASE_URL = 'https://cwocveqcqiogjtoesnai.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_NGPgimv007UWhlyXblEQFQ_FqjZVmVy';

// CDN이 전역에 var supabase(= window.supabase)를 생성하는 경우
// 'const supabase' 재선언 시 "Identifier already been declared" SyntaxError 발생.
// 따라서 const/let을 사용하지 않고 window 프로퍼티로만 클라이언트를 관리한다.
//
//   window.supabase      : CDN 라이브러리 → createClient 호출 후 클라이언트로 교체
//   window.supabaseClient: 이 앱 전용 클라이언트 인스턴스 (명시적 접근용)
window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

// auth.js · recipe.js · share.js 에서 'supabase' 식별자로 접근하므로
// window.supabase를 클라이언트로 교체한다 (createClient 이후라 라이브러리 불필요).
window.supabase = window.supabaseClient;

// ============================================================
// 브라우저 콘솔 연결 테스트
// 사용법: checkSupabaseConnection()
// ============================================================
window.checkSupabaseConnection = async function () {
  console.log('[Supabase] 연결 테스트 시작...');
  console.log('[Supabase] URL :', SUPABASE_URL);

  try {
    const { data, error } = await window.supabaseClient.auth.getSession();

    if (error) {
      console.error('[Supabase] ❌ 연결 실패:', error.message);
      if (typeof App !== 'undefined') App.showToast('Supabase 연결 실패: ' + error.message);
      return false;
    }

    const sessionState = data.session ? '로그인 세션 있음' : '로그아웃 상태';
    console.log('[Supabase] ✅ 연결 성공! 세션 상태:', sessionState);
    if (typeof App !== 'undefined') App.showToast('Supabase 연결 성공!');
    return true;
  } catch (err) {
    console.error('[Supabase] ❌ 예외 발생:', err.message);
    if (typeof App !== 'undefined') App.showToast('Supabase 연결 오류: ' + err.message);
    return false;
  }
};

console.log('[Supabase] 클라이언트 초기화 완료 | 테스트: checkSupabaseConnection()');
