"use server";

import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  KAKAO_AUTHORIZE_URL,
  KAKAO_COOKIE,
  kakaoEnv,
  type KakaoCookie,
} from "@/lib/kakao";

// [카카오로 시작하기]: 카카오 로그인 화면으로 바로 보낸다.
// scope를 붙이지 않아서 카카오 앱 설정(닉네임·프로필 사진·이메일 모두 선택 동의)을 그대로 따른다.
export async function signInWithKakao() {
  const env = kakaoEnv();
  if (!env) redirect("/login?error=1");

  const headerList = await headers();
  const origin =
    headerList.get("origin") ??
    `${headerList.get("x-forwarded-proto") ?? "http"}://${headerList.get("host")}`;
  // 카카오 앱의 "카카오 로그인 리다이렉트 URI"에 등록돼 있어야 한다.
  const redirectUri = `${origin}/auth/callback`;

  // state: 다른 사이트가 끼어든 요청이 아닌지 확인하는 값
  // nonce: 받은 ID 토큰이 이번 로그인 것인지 확인하는 값 (카카오에는 해시를 보내고, Supabase에는 원래 값을 준다)
  const state = randomBytes(16).toString("base64url");
  const nonce = randomBytes(16).toString("base64url");
  const hashedNonce = createHash("sha256").update(nonce).digest("hex");

  const saved: KakaoCookie = { state, nonce, redirectUri };
  (await cookies()).set(KAKAO_COOKIE, JSON.stringify(saved), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/auth/callback",
    maxAge: 60 * 10, // 10분
  });

  const url = new URL(KAKAO_AUTHORIZE_URL);
  url.search = new URLSearchParams({
    client_id: env.clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    state,
    nonce: hashedNonce,
  }).toString();
  redirect(url.toString());
}

// [로그아웃]: 로그인 쿠키를 지우고 첫 화면으로 보낸다.
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
