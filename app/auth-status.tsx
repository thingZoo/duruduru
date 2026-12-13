import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";

// 닉네임이 없어도 갈 수 있는 주소 (닉네임 화면 자체와 로그인 처리)
const NO_NICKNAME_OK = ["/onboarding", "/login", "/auth"];

// 화면 위쪽 로그인 상태 표시: 로그인 전 [로그인], 로그인 후 내 닉네임과 [로그아웃]
// 로그인했는데 닉네임이 없으면 /onboarding으로 보낸다 (S2).
// 쿠키를 읽기 때문에 layout에서 <Suspense> 안에 넣어 쓴다.
export async function AuthStatus() {
  // 로그인 상태는 요청마다 달라서 미리 그려 두지 않고 요청 때 그린다.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId) {
    return (
      <Link href="/login" className="text-sm text-point">
        로그인
      </Link>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) {
    // proxy.ts가 지금 주소를 x-pathname에 담아 준다.
    const path = (await headers()).get("x-pathname") ?? "/";
    const pathOnly = path.split("?")[0];
    if (!NO_NICKNAME_OK.some((p) => pathOnly === p || pathOnly.startsWith(`${p}/`))) {
      redirect(`/onboarding?next=${encodeURIComponent(path)}`);
    }
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      {profile && <span className="text-white/80">{profile.nickname}</span>}
      {profile && (
        <Link href="/me" className="text-point">
          내 서재
        </Link>
      )}
      <form action={signOut}>
        <button type="submit" className="text-point">
          로그아웃
        </button>
      </form>
    </div>
  );
}
