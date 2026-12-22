import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { CollectionTextForm } from "../../collection-text-form";
import { KeywordPicker } from "./keyword-picker";
import { ShareControls } from "./share-controls";
import { DeleteCollectionButton, WorkCheckboxes } from "./work-checkboxes";
import { WorkCover } from "../../../../work-cover";

// 컬렉션 고치기: 제목·소개, 키워드(S12), 작품 담기·빼기, 지우기 (S10). 주인만.
export default function EditCollectionPage({ params }: PageProps<"/me/collections/[id]/edit">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Link href="/me" className="text-sm text-point">← 내 서재</Link>
      <Suspense fallback={<p className="mt-4 text-sm text-white/60">불러오는 중…</p>}>
        {params.then(({ id }) => <EditCollection id={id} />)}
      </Suspense>
    </main>
  );
}

type CollectionRow = {
  id: number;
  short_code: string;
  owner_id: string;
  title: string;
  description: string | null;
  is_public: boolean;
  collection_keywords: { keyword_id: number }[];
  collection_works: {
    work_id: number;
    added_at: string;
    works: { title: string; kind: string; cover_url: string | null } | null;
  }[];
};

async function EditCollection({ id }: { id: string }) {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const collection = /^\d+$/.test(id)
    ? (
        await supabase
          .from("collections")
          .select(
            "id, short_code, owner_id, title, description, is_public, collection_keywords(keyword_id), collection_works(work_id, added_at, works(title, kind, cover_url))",
          )
          .eq("id", id)
          .maybeSingle()
          .overrideTypes<CollectionRow, { merge: false }>()
      ).data
    : null;

  // 없는 번호, 남의 비공개 컬렉션(권한으로 안 보임), 남의 공개 컬렉션 모두 고칠 수 없다
  if (!collection || collection.owner_id !== userId) {
    return (
      <div className="mt-6">
        <h1 className="text-xl font-semibold">고칠 수 없는 컬렉션이에요</h1>
        <p className="mt-2 text-sm text-white/60">내가 만든 컬렉션만 고칠 수 있어요.</p>
      </div>
    );
  }

  const added = [...collection.collection_works].sort((a, b) =>
    a.added_at.localeCompare(b.added_at),
  );
  const [{ data: works }, { data: keywords }] = await Promise.all([
    supabase.from("works").select("id, title, kind").order("title").order("kind"),
    supabase
      .from("keywords")
      .select("id, name, category")
      .order("sort_order")
      .order("id"),
  ]);

  return (
    <>
      <div className="mt-4 mb-4 flex items-center gap-2">
        <h1 className="text-xl font-semibold">컬렉션 고치기</h1>
        <span className="rounded border border-white/20 px-2 py-0.5 text-xs">
          {collection.is_public ? "공개" : "비공개"}
        </span>
      </div>

      <CollectionTextForm
        key={`${collection.title}|${collection.description ?? ""}`}
        collectionId={collection.id}
        title={collection.title}
        description={collection.description ?? ""}
      />

      <h2 className="mt-8 mb-2 text-sm font-semibold">키워드</h2>
      <KeywordPicker
        collectionId={collection.id}
        keywords={keywords ?? []}
        selectedIds={collection.collection_keywords.map((k) => k.keyword_id)}
      />

      <h2 className="mt-8 mb-2 text-sm font-semibold">공개·공유</h2>
      <ShareControls
        collectionId={collection.id}
        shortCode={collection.short_code}
        title={collection.title}
        isPublic={collection.is_public}
        workCount={added.length}
      />

      <h2 className="mt-8 mb-2 text-sm font-semibold">담은 작품 ({added.length}개)</h2>
      {added.length === 0 ? (
        <p className="text-sm text-white/60">아직 담은 작품이 없어요</p>
      ) : (
        <ol className="space-y-2 text-sm">
          {added.map((cw, index) => (
            <li key={cw.work_id} className="flex items-center gap-3">
              <WorkCover url={cw.works?.cover_url ?? null} title={cw.works?.title ?? ""} size="sm" />
              <span className="min-w-0">
                {index + 1}. {cw.works?.title} <span className="text-white/50">({cw.works?.kind})</span>
              </span>
            </li>
          ))}
        </ol>
      )}

      <h2 className="mt-8 mb-2 text-sm font-semibold">작품 담기·빼기</h2>
      <WorkCheckboxes
        collectionId={collection.id}
        works={works ?? []}
        addedIds={added.map((cw) => cw.work_id)}
      />

      <div className="mt-10">
        <DeleteCollectionButton collectionId={collection.id} />
      </div>
    </>
  );
}
