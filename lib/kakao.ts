import "server-only";

// 카카오 로그인을 우리 서버가 직접 처리할 때 쓰는 값과 도구.
// Supabase의 카카오 로그인은 이메일(account_email)을 항상 요청해서, 이메일을 거절한 사람도
// 다음 로그인부터 이메일 동의를 강요받는다. 그래서 카카오에 직접 요청하고(scope 없이 → 앱 설정의
// 선택 동의를 따름), 받은 ID 토큰을 Supabase에 넘겨 로그인한다 (D-02).

export const KAKAO_AUTHORIZE_URL = "https://kauth.kakao.com/oauth/authorize";
export const KAKAO_TOKEN_URL = "https://kauth.kakao.com/oauth/token";

// 카카오에 다녀오는 동안 위조를 막는 일회용 값을 잠깐 담아 두는 쿠키
export const KAKAO_COOKIE = "kakao_oauth";
export type KakaoCookie = { state: string; nonce: string; redirectUri: string };

// .env.local(배포 시 Vercel 환경 변수)에서만 읽는다. 코드에 키를 쓰지 않는다.
export function kakaoEnv() {
  const clientId = process.env.KAKAO_REST_API_KEY;
  const clientSecret = process.env.KAKAO_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    console.error("KAKAO_REST_API_KEY 또는 KAKAO_CLIENT_SECRET이 비어 있어요.");
    return null;
  }
  return { clientId, clientSecret };
}
