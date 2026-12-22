import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ReviewForm } from "../works/[id]/review-form";
import { statusLabel } from "../works/[id]/statuses";
import { DeleteAccount } from "./delete-account";
import { DeleteRecordButton } from "./delete-button";
import { WorkCover } from "../work-cover";

// 내 서재 (S10, S20, S21, S22). 로그인한 사람만.
// 탭 3개: [상태 기록] [한 줄 평] [컬렉션]. 주소는 /me?tab=status|reviews|collections
const TABS = [
  { key: "status", label: "상태 기록" },
  { key: "reviews", label: "한 줄 평" },
  { key: "collections", label: "컬렉션" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export default function MyPage({ searchParams }: PageProps<"/me">) {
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
      <Suspense fallback={null}>
        <MyNickname />
      </Suspense>
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        {searchParams.then(({ tab }) => {
          const current: TabKey = TABS.some((t) => t.key === tab) ? (tab as TabKey) : "status";
          return (
            <>
              <nav aria-label="내 서재 탭" className="mb-4 flex border-b border-white/10 text-sm">
                {TABS.map((t) => (
                  <Link
                    key={t.key}
                    href={t.key === "status" ? "/me" : `/me?tab=${t.key}`}
                    aria-current={t.key === current ? "page" : undefined}
                    className={`-mb-px flex-1 border-b-2 py-2 text-center ${
                      t.key === current
                        ? "border-point font-semibold text-point"
                        : "border-transparent text-white/60"
                    }`}
                  >
                    {t.label}
                  </Link>
                ))}
              </nav>
              <MyTab tab={current} />
            </>
          );
        })}
      </Suspense>
      <div className="mt-12 border-t border-white/10 pt-6">
        <DeleteAccount />
      </div>
    </main>
  );
}

// 내 닉네임 + [닉네임 바꾸기] (S21)
async function MyNickname() {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();
  return (
    <p className="mb-4 flex items-center gap-2 text-sm text-white/70">
      닉네임: <span className="font-medium text-white">{profile?.nickname ?? "없음"}</span>
      <Link href="/me/nickname" className="text-point underline">
        닉네임 바꾸기
      </Link>
    </p>
  );
}

async function MyTab({ tab }: { tab: TabKey }) {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  if (tab === "status") return <MyStatuses userId={userId} />;
  if (tab === "reviews") return <MyReviews userId={userId} />;
  return <MyCollections userId={userId} />;
}

type StatusRow = {
  work_id: number;
  status: string;
  dropped_episode: number | null;
  works: { title: string; kind: string; cover_url: string | null } | null;
};

// [상태 기록]: 작품별 "하차 · 45화" + [지우기]. 고치기는 작품 페이지에서.
async function MyStatuses({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reading_statuses")
    .select("work_id, status, dropped_episode, works(title, kind, cover_url)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .overrideTypes<StatusRow[], { merge: false }>();

  if (error) return <p role="alert" className="text-sm text-red-400">상태 기록을 불러오지 못했어요.</p>;
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-white/60">아직 상태 기록이 없어요</p>;
  }
  return (
    <>
      <p className="mb-2 text-xs text-white/50">작품을 누르면 작품 페이지에서 상태를 고칠 수 있어요.</p>
      <ul className="divide-y divide-white/10">
        {data.map((r) => (
          <li key={r.work_id} className="flex items-center gap-3 py-3 text-sm">
            <Link href={`/works/${r.work_id}`} className="flex min-w-0 flex-1 items-center gap-3">
              <WorkCover url={r.works?.cover_url ?? null} title={r.works?.title ?? ""} size="sm" />
              <div className="min-w-0">
                <p className="font-medium">
                  {r.works?.title} <span className="text-white/50">({r.works?.kind})</span>
                </p>
                <p className="mt-1 text-white/70">
                  {statusLabel(r.status)}
                  {r.dropped_episode != null && ` · ${r.dropped_episode}화`}
                </p>
              </div>
            </Link>
            <DeleteRecordButton kind="status" workId={r.work_id} title={r.works?.title ?? ""} />
          </li>
        ))}
      </ul>
    </>
  );
}

type ReviewRow = {
  work_id: number;
  body: string;
  is_public: boolean;
  has_spoiler: boolean;
  works: { title: string; kind: string; cover_url: string | null } | null;
};

// [한 줄 평]: 작품별 글·공개 여부·스포 표시 + [고치기] [지우기]
async function MyReviews({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("work_id, body, is_public, has_spoiler, works(title, kind, cover_url)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false })
    .overrideTypes<ReviewRow[], { merge: false }>();

  if (error) return <p role="alert" className="text-sm text-red-400">한 줄 평을 불러오지 못했어요.</p>;
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-white/60">아직 한 줄 평이 없어요</p>;
  }
  return (
    <ul className="divide-y divide-white/10">
      {data.map((r) => (
        <li key={r.work_id} className="py-4">
          <div className="mb-2 flex items-center gap-3">
            <Link
              href={`/works/${r.work_id}`}
              className="flex min-w-0 flex-1 items-center gap-3 text-sm font-medium"
            >
              <WorkCover url={r.works?.cover_url ?? null} title={r.works?.title ?? ""} size="sm" />
              <span className="min-w-0">
                {r.works?.title} <span className="text-white/50">({r.works?.kind})</span>
              </span>
            </Link>
            <DeleteRecordButton kind="review" workId={r.work_id} title={r.works?.title ?? ""} />
          </div>
          {/* 작품 페이지와 같은 한 줄 평 칸: 글·공개 여부·스포 표시 + [고치기] */}
          <ReviewForm
            key={`${r.body}|${r.is_public}|${r.has_spoiler}`}
            workId={r.work_id}
            loggedIn
            mine={{ body: r.body, is_public: r.is_public, has_spoiler: r.has_spoiler }}
          />
        </li>
      ))}
    </ul>
  );
}

type CollectionRow = {
  id: number;
  title: string;
  is_public: boolean;
  collection_works: {
    work_id: number;
    added_at: string;
    works: { title: string; cover_url: string | null } | null;
  }[];
};

// [컬렉션]: 내 컬렉션 목록 (S10)
async function MyCollections({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("collections")
    .select("id, title, is_public, collection_works(work_id, added_at, works(title, cover_url))")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false })
    .overrideTypes<CollectionRow[], { merge: false }>();

  if (error) {
    return <p role="alert" className="text-sm text-red-400">컬렉션을 불러오지 못했어요.</p>;
  }
  if (data.length === 0) {
    return <p className="py-6 text-center text-sm text-white/60">아직 컬렉션이 없어요</p>;
  }

  return (
    <ul className="divide-y divide-white/10">
      {data.map((c) => {
        // 담은 순서대로 앞쪽 3개의 표지를 겹쳐 보여 준다 (S25)
        const first = [...c.collection_works]
          .sort((a, b) => a.added_at.localeCompare(b.added_at))
          .slice(0, 3);
        return (
          <li key={c.id}>
            <Link href={`/me/collections/${c.id}/edit`} className="flex items-center gap-3 py-3 text-sm">
              {first.length > 0 && (
                <div className="flex shrink-0" aria-hidden="true">
                  {first.map((cw, i) => (
                    <div key={cw.work_id} className={`rounded ring-2 ring-[#111111] ${i > 0 ? "-ml-4" : ""}`}>
                      <WorkCover url={cw.works?.cover_url ?? null} title={cw.works?.title ?? ""} size="xs" />
                    </div>
                  ))}
                </div>
              )}
              <span className="min-w-0">
                {c.title} · 작품 {c.collection_works.length}개 · {c.is_public ? "공개" : "비공개"}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
