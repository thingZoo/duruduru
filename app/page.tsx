import Form from "next/form";
import { genreText, type WorkGenreRow } from "@/lib/genres";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 첫 화면: 작품 목록 + 제목 검색 (S3)
// 로그인 없이도 볼 수 있다 (D-01).
export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <h1 className="mb-4 text-xl font-semibold">작품 찾기</h1>
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        {searchParams.then(({ q }) => (
          <WorkList q={typeof q === "string" ? q.trim() : ""} />
        ))}
      </Suspense>
    </main>
  );
}

type WorkRow = {
  id: number;
  title: string;
  kind: string;
  work_genres: WorkGenreRow[];
  work_authors: { role: string; authors: { name: string } | null }[];
};

// 검색어에 든 %, _ 는 "아무 글자" 뜻이 되지 않게 글자 그대로 찾도록 바꾼다
function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, (c) => `\\${c}`);
}

async function WorkList({ q }: { q: string }) {
  // 요청이 올 때마다 새로 그린다 (Supabase가 현재 시각을 쓰기 때문에 미리 만들어 둘 수 없음)
  await connection();
  const supabase = await createClient();
  let query = supabase
    .from("works")
    .select("id, title, kind, work_genres(position, genres(name)), work_authors(role, authors(name))")
    .order("title")
    .order("kind");
  if (q) query = query.ilike("title", `%${escapeLike(q)}%`);

  const { data, error } = await query.overrideTypes<WorkRow[], { merge: false }>();

  return (
    <>
      <Form action="/" className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="제목으로 찾기"
          aria-label="제목으로 찾기"
          className="min-w-0 flex-1 rounded border border-white/20 bg-transparent px-3 py-2 text-sm"
        />
        <button type="submit" className="rounded bg-point px-4 py-2 text-sm font-medium text-[#111111]">
          찾기
        </button>
      </Form>

      {error ? (
        <p role="alert" className="text-sm text-red-400">작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
      ) : data.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/60">
          {q ? "아직 없는 작품이에요" : "아직 등록된 작품이 없어요"}
        </p>
      ) : (
        <ul className="divide-y divide-white/10">
          {data.map((work) => (
            <li key={work.id}>
              <Link href={`/works/${work.id}`} className="block py-3">
                <p className="font-medium">{work.title}</p>
                <p className="mt-1 text-sm text-white/60">
                  {work.kind} · {genreText(work.work_genres)} · {authorText(work.work_authors)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// 작가 이름과 역할을 한 줄로: "시험작가A(원작), 시험그림C(그림)"
function authorText(rows: WorkRow["work_authors"]) {
  const byName = new Map<string, string[]>();
  for (const row of rows) {
    const name = row.authors?.name;
    if (!name) continue;
    byName.set(name, [...(byName.get(name) ?? []), row.role]);
  }
  if (byName.size === 0) return "작가 정보 없음";
  return [...byName].map(([name, roles]) => `${name}(${roles.join("·")})`).join(", ");
}
