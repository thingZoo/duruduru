import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 작품 페이지 자리. S3에서는 목록에서 눌러 들어올 주소만 만든다.
// 연재처별 정보 등 내용은 S5에서 채운다.
export default function WorkPage({ params }: PageProps<"/works/[id]">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Link href="/" className="text-sm text-point">← 작품 목록</Link>
      <Suspense fallback={<p className="mt-4 text-sm text-white/60">불러오는 중…</p>}>
        {params.then(({ id }) => <WorkTitle id={id} />)}
      </Suspense>
    </main>
  );
}

async function WorkTitle({ id }: { id: string }) {
  if (!/^\d+$/.test(id)) notFound();
  // 요청이 올 때마다 새로 그린다 (Supabase가 현재 시각을 쓰기 때문에 미리 만들어 둘 수 없음)
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("works").select("title, kind").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <>
      <h1 className="mt-4 text-xl font-semibold">{data.title}</h1>
      <p className="mt-1 text-sm text-white/60">{data.kind}</p>
      <p className="mt-6 text-sm text-white/60">작품 정보는 곧 보여 드릴게요.</p>
    </>
  );
}
