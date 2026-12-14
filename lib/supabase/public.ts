import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// 로그인 정보(쿠키) 없이 "로그인 안 한 사람"으로 읽는 Supabase 연결.
// 공개된 것만 읽혀야 하는 곳(예: 링크 미리보기)에 쓴다. 주소와 공개용 키는 .env.local에서만 읽는다.
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
