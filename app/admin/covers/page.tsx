import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { CoverForm } from "./cover-form";

// 운영자: 작품 표지 주소 넣기 (S23, D-10). 운영자가 아니면 "볼 수 없는 페이지".
// 표지가 없는 작품이 먼저 보인다. 많이 넣을 때는 엑셀(CSV)로 (docs/works_input_guide.md).
export default function AdminCoversPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        <AdminCovers />
      </Suspense>
    </main>
  );
}

type Row = {
  id: number;
  title: string;
  kind: string;
  cover_url: string | null;
  cover_platform_id: number | null;
  work_platforms: { url: string; platforms: { id: number; name: string } | null }[];
};

async function AdminCovers() {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: isAdmin } = claims?.claims?.sub ? await supabase.rpc("is_admin") : { data: false };

  // 로그인 안 함·일반 계정 모두 같은 안내 (운영자 화면이 있는지도 드러내지 않는다)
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
    .from("works")
    .select("id, title, kind, cover_url, cover_platform_id, work_platforms(url, platforms(id, name))")
    .order("title")
    .overrideTypes<Row[], { merge: false }>();
  if (error) return <p role="alert" className="text-sm text-red-400">작품을 불러오지 못했어요.</p>;

  // 표지 없는 작품 먼저
  const rows = [...data].sort((a, b) => Number(!!a.cover_url) - Number(!!b.cover_url));
  const missing = rows.filter((r) => !r.cover_url).length;

  return (
    <>
      <h1 className="text-xl font-semibold">작품 표지</h1>
      <p className="mt-1 text-sm text-white/60">
        표지 없는 작품 {missing}개 · 전체 {rows.length}개
      </p>
      <p className="mt-2 text-xs text-white/50">
        연재처 링크를 눌러 작품 페이지를 열고, 표지를 길게 누르거나 오른쪽 클릭 → &quot;이미지 주소 복사&quot;로
        주소를 가져와요. 미리보기에 그림이 보여야 저장할 수 있어요.
      </p>

      <ul className="mt-4 divide-y divide-white/10">
        {rows.map((w) => {
          const platforms = w.work_platforms
            .filter((wp) => wp.platforms)
            .map((wp) => ({ id: wp.platforms!.id, name: wp.platforms!.name, url: wp.url }))
            .sort((a, b) => a.name.localeCompare(b.name, "ko"));
          return (
            <li key={w.id} className="py-4">
              <p className="text-sm font-medium">
                {w.title} <span className="text-white/50">({w.kind})</span>
                {w.cover_url ? (
                  <span className="ml-2 text-xs text-white/50">
                    저장됨 · 표지: {platforms.find((p) => p.id === w.cover_platform_id)?.name ?? "연재처 없음"}
                  </span>
                ) : (
                  <span className="ml-2 text-xs text-point">표지 없음</span>
                )}
              </p>
              <p className="mt-1 flex flex-wrap gap-x-3 text-xs">
                {platforms.map((p) => (
                  <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="text-white/60 underline">
                    {p.name} ↗
                  </a>
                ))}
              </p>
              {platforms.length === 0 ? (
                <p className="mt-2 text-xs text-white/50">연재처가 없어 표지를 넣을 수 없어요.</p>
              ) : (
                <CoverForm
                  key={`${w.cover_url}|${w.cover_platform_id}`}
                  workId={w.id}
                  platforms={platforms}
                  savedUrl={w.cover_url}
                  savedPlatformId={w.cover_platform_id}
                />
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
