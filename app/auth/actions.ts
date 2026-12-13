"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// [카카오로 시작하기]: Supabase에 카카오 로그인 주소를 받아 그쪽으로 보낸다.
export async function signInWithKakao() {
  const supabase = await createClient();
  const headerList = await headers();
  const origin =
    headerList.get("origin") ??
    `${headerList.get("x-forwarded-proto") ?? "http"}://${headerList.get("host")}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "kakao",
    options: {
      // 카카오 로그인을 마치면 돌아올 주소. Supabase의 Redirect URLs에 등록돼 있어야 한다.
      redirectTo: `${origin}/auth/callback`,
    },
  });

  if (error || !data.url) {
    redirect("/login?error=1");
  }
  redirect(data.url);
}

// [로그아웃]: 로그인 쿠키를 지우고 첫 화면으로 보낸다.
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
