import Link from "next/link";
import { Suspense } from "react";
import { signInWithKakao } from "@/app/auth/actions";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-10">
      <h1 className="text-xl font-semibold">로그인</h1>
      <Suspense fallback={null}>
        <LoginError searchParams={searchParams} />
      </Suspense>
      <form action={signInWithKakao}>
        {/* 카카오 로그인 디자인 가이드 색: 노란 바탕 #FEE500, 검은 글자(85%) */}
        <button
          type="submit"
          className="w-full rounded-lg bg-[#FEE500] px-4 py-3 font-semibold text-black/85"
        >
          카카오로 시작하기
        </button>
      </form>
      <p className="text-xs text-white/60">
        카카오로 시작하면{" "}
        <Link href="/privacy" className="underline">
          개인정보 처리방침
        </Link>
        에 따라 정보를 처리해요.
      </p>
    </main>
  );
}

// 로그인 실패나 취소로 /login?error=1 에 오면 안내를 보여 준다.
async function LoginError({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <p role="alert" className="rounded-lg border border-point/40 p-3 text-sm text-point">
      로그인하지 못했어요. 다시 시도해 주세요.
    </p>
  );
}
