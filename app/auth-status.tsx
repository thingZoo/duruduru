import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";

// 화면 위쪽 로그인 상태 표시: 로그인 전 [로그인], 로그인 후 [로그아웃]
// 쿠키를 읽기 때문에 layout에서 <Suspense> 안에 넣어 쓴다.
export async function AuthStatus() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims) {
    return (
      <Link href="/login" className="text-sm text-point">
        로그인
      </Link>
    );
  }

  return (
    <form action={signOut}>
      <button type="submit" className="text-sm text-point">
        로그아웃
      </button>
    </form>
  );
}
