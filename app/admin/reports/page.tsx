import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ResolveButton } from "./resolve-button";

// 운영자: 스포 신고 처리 (S19, D-09·D-14). 운영자가 아니면 "볼 수 없는 페이지".
// 풀리지 않은 신고가 있는 한 줄 평을 신고 많은 순으로 보여 준다.
export default function AdminReportsPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        <AdminReports />
      </Suspense>
    </main>
  );
}

type ReportedReview = {
  review_id: number;
  body: string;
  has_spoiler: boolean;
  is_public: boolean;
  work_id: number;
  work_title: string;
  work_kind: string;
  report_count: number;
};

async function AdminReports() {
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

  const { data, error } = await supabase.rpc("admin_reported_reviews");
  const rows = (data ?? []) as ReportedReview[];

  return (
    <>
      <h1 className="text-xl font-semibold">스포 신고</h1>
      <p className="mt-1 text-sm text-white/60">풀리지 않은 신고가 있는 한 줄 평 {rows.length}개</p>
      <p className="mt-1 text-xs text-white/50">신고가 2개 이상이면 공유 페이지에서 가려져 있어요.</p>

      {error ? (
        <p role="alert" className="mt-6 text-sm text-red-400">
          신고를 불러오지 못했어요.
        </p>
      ) : rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/60">풀 신고가 없어요</p>
      ) : (
        <ul className="mt-6 divide-y divide-white/10">
          {rows.map((r) => (
            <li key={r.review_id} className="flex items-start gap-3 py-4 text-sm">
              <div className="min-w-0 flex-1">
                <p className="whitespace-pre-wrap break-words">“{r.body}”</p>
                <p className="mt-1 text-white/60">
                  <Link href={`/works/${r.work_id}`} className="underline">
                    {r.work_title}
                  </Link>{" "}
                  ({r.work_kind}) · <span className="text-point">신고 {r.report_count}</span>
                  {r.report_count >= 2 && " · 가려짐"}
                </p>
                {(r.has_spoiler || !r.is_public) && (
                  <p className="mt-1 text-xs text-white/50">
                    {r.has_spoiler && "작성자가 스포 표시함 (신고를 풀어도 계속 가려져요)"}
                    {r.has_spoiler && !r.is_public && " · "}
                    {!r.is_public && "지금은 비공개 글"}
                  </p>
                )}
              </div>
              <ResolveButton reviewId={r.review_id} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
