import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 카카오 로그인을 마치고 돌아오는 주소. 화면 없이 처리만 하고 다른 곳으로 보낸다.
// - 성공: 받은 code로 로그인 쿠키(세션)를 만들고 첫 화면(/)으로
// - 실패나 취소: /login?error=1 ("다시 시도해 주세요")
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL("/", origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=1", origin));
}
