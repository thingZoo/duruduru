import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { KAKAO_COOKIE, KAKAO_TOKEN_URL, kakaoEnv, type KakaoCookie } from "@/lib/kakao";

// 카카오 로그인을 마치고 돌아오는 주소. 화면 없이 처리만 하고 다른 곳으로 보낸다.
// 1. 카카오가 준 code로 카카오에서 ID 토큰을 받는다 (비밀 키는 서버에서만 씀)
// 2. ID 토큰을 Supabase에 넘겨 로그인 쿠키(세션)를 만든다
// - 성공: 첫 화면(/)으로
// - 실패나 취소: /login?error=1 ("다시 시도해 주세요")
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const cookieStore = await cookies();
  const raw = cookieStore.get(KAKAO_COOKIE)?.value;
  cookieStore.delete({ name: KAKAO_COOKIE, path: "/auth/callback" });

  const fail = (reason: string) => {
    console.error("카카오 로그인 실패:", reason);
    return NextResponse.redirect(new URL("/login?error=1", origin));
  };

  const code = searchParams.get("code");
  if (!code) return fail(searchParams.get("error") ?? "code 없음");

  let saved: KakaoCookie;
  try {
    saved = JSON.parse(raw ?? "");
  } catch {
    return fail("확인용 쿠키 없음");
  }
  if (searchParams.get("state") !== saved.state) return fail("state 불일치");

  const env = kakaoEnv();
  if (!env) return fail("카카오 키 없음");

  const tokenRes = await fetch(KAKAO_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: env.clientId,
      client_secret: env.clientSecret,
      redirect_uri: saved.redirectUri,
      code,
    }),
  });
  const token = await tokenRes.json();
  if (!tokenRes.ok || !token.id_token) {
    return fail(`토큰 요청 실패 ${token.error ?? tokenRes.status}`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithIdToken({
    provider: "kakao",
    token: token.id_token,
    access_token: token.access_token,
    nonce: saved.nonce,
  });
  if (error) return fail(`Supabase 로그인 실패 ${error.message}`);

  return NextResponse.redirect(new URL("/", origin));
}
