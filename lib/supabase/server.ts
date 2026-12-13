import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

// 서버(서버 컴포넌트·서버 액션·Route Handler)에서 쓰는 Supabase 연결.
// 주소와 공개용 키는 .env.local에서만 읽는다. 비밀 키는 쓰지 않는다.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // 서버 컴포넌트에서는 쿠키를 쓸 수 없다.
            // 만료된 로그인 쿠키는 proxy.ts가 대신 새로 고친다.
          }
        },
      },
    },
  );
}
