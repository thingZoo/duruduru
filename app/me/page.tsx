import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 내 서재: 내 컬렉션 목록 + [새 컬렉션] (S10). 로그인한 사람만.
export default function MyPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">내 서재</h1>
        <Link
          href="/me/collections/new"
          className="rounded bg-point px-3 py-1.5 text-sm font-medium text-[#111111]"
        >
          새 컬렉션
        </Link>
      </div>
      <h2 className="mb-2 text-sm font-semibold">내 컬렉션</h2>
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        <MyCollections />
      </Suspense>
    </main>
  );
}

type Row = {
  id: number;
  title: string;
  is_public: boolean;
  collection_works: { count: number }[];
};

async function MyCollections() {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data, error } = await supabase
    .from("collections")
    .select("id, title, is_public, collection_works(count)")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false })
    .overrideTypes<Row[], { merge: false }>();

  if (error) {
    return <p role="alert" className="text-sm text-red-400">컬렉션을 불러오지 못했어요.</p>;
  }
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-white/60">아직 컬렉션이 없어요</p>;
  }

  return (
    <ul className="divide-y divide-white/10">
      {data.map((c) => (
        <li key={c.id}>
          <Link href={`/me/collections/${c.id}/edit`} className="block py-3 text-sm">
            {c.title} · 작품 {c.collection_works[0]?.count ?? 0}개 · {c.is_public ? "공개" : "비공개"}
          </Link>
        </li>
      ))}
    </ul>
  );
}
