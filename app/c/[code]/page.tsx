import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { after, connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { ReportButton } from "./report-button";
import { ReviewText } from "./spoiler-review";
import { authorText } from "@/lib/authors";
import { WorkCover } from "../../work-cover";

// 컬렉션 공유 페이지 (S14). 공개 컬렉션은 로그인 없이 누구나 본다 (지킬 것 3).
// 비공개거나 없는 코드면 "볼 수 없는 컬렉션이에요". 주인이 열면 비공개여도 보인다.
// 공개 컬렉션이 열리면 방문 수를 하나 센다 (S15). 주인이 연 것·비공개·없는 코드는 세지 않는다.

const CODE_PATTERN = /^[a-z0-9]{6}$/;

// 미리보기(X·카카오톡): 컬렉션 제목과 닉네임 글자만.
// 로그인 정보 없이 읽어서 공개 컬렉션만 보인다 → 비공개 제목이 미리보기로 새지 않는다.
export async function generateMetadata({ params }: PageProps<"/c/[code]">): Promise<Metadata> {
  const { code } = await params;
  const fallback = { title: "볼 수 없는 컬렉션이에요 · 두루두루" };
  if (!CODE_PATTERN.test(code)) return fallback;

  const supabase = createPublicClient();
  const { data: collection } = await supabase
    .from("collections")
    .select("title, owner_id")
    .eq("short_code", code)
    .eq("is_public", true)
    .maybeSingle();
  if (!collection) return fallback;

  const { data: owner } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", collection.owner_id)
    .maybeSingle();
  const title = owner ? `${collection.title} · ${owner.nickname}의 컬렉션` : collection.title;
  return {
    title,
    description: title,
    openGraph: { title, description: title },
    twitter: { card: "summary", title, description: title },
  };
}

export default function SharedCollectionPage({ params }: PageProps<"/c/[code]">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        {params.then(({ code }) => <SharedCollection code={code} />)}
      </Suspense>
    </main>
  );
}

type CollectionRow = {
  id: number;
  owner_id: string;
  title: string;
  description: string | null;
  is_public: boolean;
  collection_keywords: { keywords: { id: number; name: string; sort_order: number } | null }[];
  collection_works: {
    work_id: number;
    added_at: string;
    works: {
      title: string;
      kind: string;
      cover_url: string | null;
      work_authors: { role: string; authors: { name: string } | null }[];
    } | null;
  }[];
};

async function SharedCollection({ code }: { code: string }) {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const viewerId = claims?.claims?.sub ?? null;

  // DB 권한(RLS)이 "공개이거나 내가 주인"인 컬렉션만 돌려준다
  const collection = CODE_PATTERN.test(code)
    ? (
        await supabase
          .from("collections")
          .select(
            "id, owner_id, title, description, is_public, collection_keywords(keywords(id, name, sort_order)), collection_works(work_id, added_at, works(title, kind, cover_url, work_authors(role, authors(name))))",
          )
          .eq("short_code", code)
          .maybeSingle()
          .overrideTypes<CollectionRow, { merge: false }>()
      ).data
    : null;

  if (!collection) {
    return (
      <div className="py-10 text-center">
        <h1 className="text-xl font-semibold">볼 수 없는 컬렉션이에요</h1>
        <p className="mt-2 text-sm text-white/60">비공개로 바뀌었거나 지워진 컬렉션이에요.</p>
        <MakeMyOwn loggedIn={viewerId !== null} />
      </div>
    );
  }

  // 방문 기록 (S15): 화면을 다 보낸 뒤에 남겨서 페이지가 느려지지 않게 한다.
  // 누가 열었는지는 넘기지 않는다 (로그인 정보 없는 연결로 컬렉션 번호만 보낸다).
  if (collection.is_public && collection.owner_id !== viewerId) {
    const collectionId = collection.id;
    after(async () => {
      const { error } = await createPublicClient().rpc("record_collection_visit", {
        p_collection_id: collectionId,
      });
      if (error) console.error("방문 기록 실패:", error.message);
    });
  }

  const items = [...collection.collection_works].sort((a, b) =>
    a.added_at.localeCompare(b.added_at),
  );

  type ReviewRow = { id: number; work_id: number; body: string; has_spoiler: boolean };
  const [{ data: owner }, { data: reviews }] = await Promise.all([
    supabase.from("profiles").select("nickname").eq("id", collection.owner_id).maybeSingle(),
    // 주인이 쓴 한 줄 평 중 공개인 것만 (주인 본인이 봐도 비공개 글은 붙이지 않는다)
    items.length
      ? supabase
          .from("reviews")
          .select("id, work_id, body, has_spoiler")
          .eq("user_id", collection.owner_id)
          .eq("is_public", true)
          .in("work_id", items.map((i) => i.work_id))
      : Promise.resolve({ data: [] as ReviewRow[] }),
  ]);
  const reviewByWork = new Map((reviews ?? []).map((r) => [r.work_id, r]));

  // 스포 신고 (S16): 신고 2회 이상으로 가려진 글, 내가 이미 신고한 글
  const reviewIds = (reviews ?? []).map((r) => r.id);
  const [{ data: hidden }, { data: myReports }] = await Promise.all([
    reviewIds.length
      ? supabase.rpc("hidden_review_ids", { p_review_ids: reviewIds })
      : Promise.resolve({ data: [] as number[] }),
    reviewIds.length && viewerId
      ? supabase
          .from("spoiler_reports")
          .select("review_id")
          .eq("reporter_id", viewerId)
          .in("review_id", reviewIds)
      : Promise.resolve({ data: [] as { review_id: number }[] }),
  ]);
  const hiddenIds = new Set((hidden ?? []) as number[]);
  const reportedIds = new Set((myReports ?? []).map((r) => r.review_id));
  // 한 줄 평은 모두 컬렉션 주인의 글이다 → 주인이 보면 [스포 신고]를 보이지 않는다
  const isAuthor = viewerId === collection.owner_id;
  // 키워드 태그 (S12): 키워드 목록 순서대로 (묶음 순서 → 넣은 순서)
  const tags = collection.collection_keywords
    .flatMap((k) => (k.keywords ? [k.keywords] : []))
    .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);

  return (
    <>
      <h1 className="text-xl font-semibold">{collection.title}</h1>
      {collection.description && (
        <p className="mt-1 text-sm text-white/80">{collection.description}</p>
      )}
      <p className="mt-1 text-sm text-white/60">{owner?.nickname ?? "알 수 없음"}의 컬렉션</p>
      {tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="키워드">
          {tags.map((t) => (
            <li key={t.id} className="rounded-full border border-point/60 px-2.5 py-0.5 text-xs text-point">
              #{t.name}
            </li>
          ))}
        </ul>
      )}

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/60">아직 담긴 작품이 없어요</p>
      ) : (
        <ol className="mt-6 divide-y divide-white/10">
          {items.map((item, index) => {
            const review = reviewByWork.get(item.work_id);
            return (
              <li key={item.work_id} className="space-y-2 py-4">
                <Link href={`/works/${item.work_id}`} className="flex items-center gap-3">
                  <WorkCover url={item.works?.cover_url ?? null} title={item.works?.title ?? ""} size="sm" />
                  <div className="min-w-0">
                    <p className="font-medium">
                      {index + 1}. {item.works?.title}
                    </p>
                    <p className="mt-1 text-sm text-white/60">
                      {item.works?.kind} · {authorText(item.works?.work_authors ?? [])}
                    </p>
                  </div>
                </Link>
                {review && (
                  <>
                    <ReviewText
                      body={review.body}
                      hasSpoiler={review.has_spoiler || hiddenIds.has(review.id)}
                    />
                    {!isAuthor && (
                      <ReportButton
                        reviewId={review.id}
                        loggedIn={viewerId !== null}
                        reported={reportedIds.has(review.id)}
                      />
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <MakeMyOwn loggedIn={viewerId !== null} />
    </>
  );
}

// [나도 컬렉션 만들기]: 로그인 안 했으면 로그인 화면, 했으면 새 컬렉션 만들기
function MakeMyOwn({ loggedIn }: { loggedIn: boolean }) {
  return (
    <Link
      href={loggedIn ? "/me/collections/new" : "/login"}
      className="mt-10 inline-block rounded bg-point px-4 py-2 text-sm font-medium text-[#111111]"
    >
      나도 컬렉션 만들기
    </Link>
  );
}

