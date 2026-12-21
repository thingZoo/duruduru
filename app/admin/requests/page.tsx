import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DoneButton } from "./done-button";

// 운영자: 작품 추가 요청 처리 (S18, D-13·D-14). 운영자가 아니면 "볼 수 없는 페이지".
// 처리 안 한 요청을 제목별로 묶어 요청이 많은 순서로 보여 준다.
export default function AdminRequestsPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        <AdminRequests />
      </Suspense>
    </main>
  );
}

type RequestRow = {
  title: string;
  created_at: string;
  platforms: { name: string } | null;
};

type Group = { title: string; count: number; platforms: string[]; latest: string };

async function AdminRequests() {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: isAdmin } = claims?.claims?.sub
    ? await supabase.rpc("is_admin")
    : { data: false };

  // 로그인 안 함·일반 계정 모두 같은 안내
  if (isAdmin !== true) {
    return (
      <div className="py-10 text-center">
        <h1 className="text-xl font-semibold">볼 수 없는 페이지</h1>
        <Link href="/" className="mt-4 inline-block text-sm text-point">
          첫 화면으로
        </Link>
      </div>
    );
  }

  const { data, error } = await supabase
    .from("work_requests")
    .select("title, created_at, platforms(name)")
    .eq("handled", false)
    .overrideTypes<RequestRow[], { merge: false }>();

  // 제목 글자가 같으면 한 묶음 (가정)
  const byTitle = new Map<string, Group>();
  for (const r of data ?? []) {
    const g = byTitle.get(r.title) ?? { title: r.title, count: 0, platforms: [], latest: r.created_at };
    g.count += 1;
    if (r.platforms && !g.platforms.includes(r.platforms.name)) g.platforms.push(r.platforms.name);
    if (r.created_at > g.latest) g.latest = r.created_at;
    byTitle.set(r.title, g);
  }
  // 요청 많은 순, 같으면 최근에 요청된 순
  const groups = [...byTitle.values()].sort(
    (a, b) => b.count - a.count || b.latest.localeCompare(a.latest),
  );

  return (
    <>
      <h1 className="text-xl font-semibold">작품 추가 요청</h1>
      <p className="mt-1 text-sm text-white/60">
        처리 안 한 요청 {data?.length ?? 0}개 · 제목 {groups.length}개
      </p>
      <p className="mt-1 text-xs text-white/50">
        대시보드에서 작품을 넣은 뒤 [처리함]을 눌러 주세요.
      </p>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-400">
          요청을 불러오지 못했어요.
        </p>
      ) : groups.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/60">처리할 요청이 없어요</p>
      ) : (
        <ul className="mt-6 divide-y divide-white/10">
          {groups.map((g) => (
            <li key={g.title} className="flex items-start gap-3 py-4 text-sm">
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium">{g.title}</p>
                <p className="mt-1 text-white/60">
                  <span className="text-point">요청 {g.count}</span>
                  {g.platforms.length > 0 && ` · ${g.platforms.join(", ")}`}
                </p>
              </div>
              <DoneButton title={g.title} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
