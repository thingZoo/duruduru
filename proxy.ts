import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// 페이지를 열 때마다 로그인 쿠키를 확인하고, 만료됐으면 새로 고친다.
// (Next.js 16에서는 middleware 대신 proxy라는 이름을 쓴다.)
// 여기서는 로그인 여부로 페이지를 막지 않는다. 쿠키 새로 고침만 한다.
export async function proxy(request: NextRequest) {
  // 화면 쪽(로그인 상태 표시)에서 지금 주소를 알 수 있게 담아 둔다 (S2 닉네임 화면 이동용).
  request.headers.set("x-pathname", request.nextUrl.pathname + request.nextUrl.search);

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // 로그인 쿠키가 담긴 응답은 다른 사람에게 캐시되면 안 된다.
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // 이 호출이 만료된 쿠키를 새로 고친다. 결과는 여기서 쓰지 않는다.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: [
    // 정적 파일과 이미지는 건너뛴다.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
