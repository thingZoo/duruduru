import Link from "next/link";
import { genreText, type WorkGenreRow } from "@/lib/genres";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ReviewForm } from "./review-form";
import { StatusButtons } from "./status-buttons";
import { StatusStats } from "./status-stats";
import { CollectionPicker } from "./collection-picker";
import { Synopsis } from "./synopsis";
import { WorkCover } from "../../work-cover";
import { authorText } from "@/lib/authors";
import { serialStatusText, todayInSeoul, type SerialInfo } from "@/lib/serial-status";

// 작품 페이지: 작품 정보와 연재처별 완결 여부·총 회차·최신화 (S5)
// 로그인 없이도 볼 수 있다 (D-01). 총 금액은 보여 주지 않는다 (D-11).
export default function WorkPage({ params }: PageProps<"/works/[id]">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Link href="/" className="text-sm text-point">← 작품 목록</Link>
      <Suspense fallback={<p className="mt-4 text-sm text-white/60">불러오는 중…</p>}>
        {params.then(({ id }) => <WorkDetail id={id} />)}
      </Suspense>
    </main>
  );
}

type WorkDetailRow = {
  title: string;
  kind: string;
  cover_url: string | null;
  cover_platform: { name: string } | null;
  synopsis: string | null;
  synopsis_platform: { name: string } | null;
  work_genres: WorkGenreRow[];
  work_authors: { role: string; authors: { name: string } | null }[];
  work_platforms: (SerialInfo & {
    id: number;
    url: string;
    total_episodes: number | null;
    platforms: { name: string } | null;
  })[];
};

async function WorkDetail({ id }: { id: string }) {
  if (!/^\d+$/.test(id)) notFound();
  // 요청이 올 때마다 새로 그린다 (오늘 날짜로 "○일 전"을 계산하고, Supabase도 현재 시각을 씀)
  await connection();
  const supabase = await createClient();
  // 확인일·운영자 메모는 고르지 않는다 (DB에서도 앱에 읽기 권한이 없음)
  const { data: work, error } = await supabase
    .from("works")
    .select(
      `title, kind, cover_url, cover_platform:platforms!cover_platform_id(name), synopsis, synopsis_platform:platforms!synopsis_platform_id(name),
       work_genres(position, genres(name)), work_authors(role, authors(name)),
       work_platforms(id, url, is_completed, total_episodes, latest_episode_date, serial_days,
         on_official_hiatus, hiatus_started_on, hiatus_ends_on, platforms(name))`,
    )
    .eq("id", id)
    .maybeSingle()
    .overrideTypes<WorkDetailRow, { merge: false }>();

  if (error) {
    return (
      <p role="alert" className="mt-4 text-sm text-red-400">
        작품 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
      </p>
    );
  }
  if (!work) notFound();

  const today = todayInSeoul();
  const platforms = [...work.work_platforms].sort((a, b) =>
    (a.platforms?.name ?? "").localeCompare(b.platforms?.name ?? "", "ko"),
  );

  return (
    <>
      <div className="mt-4">
        <WorkCover url={work.cover_url} title={work.title} size="lg" source={work.cover_platform?.name} />
      </div>
      <h1 className="mt-4 text-xl font-semibold">{work.title}</h1>
      <p className="mt-1 text-sm text-white/60">
        {work.kind} · {genreText(work.work_genres)}
      </p>
      <p className="mt-1 text-sm text-white/60">{authorText(work.work_authors)}</p>

      {work.synopsis && (
        <>
          <h2 className="mt-8 mb-2 text-sm font-semibold">줄거리</h2>
          <Synopsis text={work.synopsis} source={work.synopsis_platform?.name ?? null} />
        </>
      )}

      <h2 className="mt-8 mb-2 text-sm font-semibold">내 상태</h2>
      <MyStatus workId={Number(id)} />

      <h2 className="mt-8 mb-2 text-sm font-semibold">내 한 줄 평</h2>
      <MyReview workId={Number(id)} />

      <h2 className="mt-8 mb-2 text-sm font-semibold">컬렉션</h2>
      <MyCollections workId={Number(id)} />

      <h2 className="mt-8 mb-2 text-sm font-semibold">연재처</h2>
      {platforms.length === 0 ? (
        <p className="py-4 text-sm text-white/60">연재처 정보가 아직 없어요</p>
      ) : (
        <ul className="divide-y divide-white/10">
          {platforms.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <PlatformLine p={p} today={today} />
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded bg-point px-3 py-1.5 font-medium text-[#111111]"
              >
                보러 가기
              </a>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-8 mb-2 text-sm font-semibold">독자들의 기록</h2>
      <StatusStats workId={Number(id)} />
    </>
  );
}

// 내 상태 기록 (S7). 로그인했으면 내 기록만 가져온다 (다른 사람 기록은 DB 권한으로 안 보임)
async function MyStatus({ workId }: { workId: number }) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return <StatusButtons workId={workId} loggedIn={false} current={null} />;

  const { data: current } = await supabase
    .from("reading_statuses")
    .select("status, dropped_episode")
    .eq("user_id", userId)
    .eq("work_id", workId)
    .maybeSingle();
  return <StatusButtons workId={workId} loggedIn current={current} />;
}

// 내 한 줄 평 (S9). 내 글만 가져온다. 다른 독자들의 한 줄 평 모음은 보여 주지 않는다 (D-15).
// 내 컬렉션 목록과 이 작품이 담겼는지 (S11). 내 컬렉션만 가져온다 (주인 확인 + DB 권한)
async function MyCollections({ workId }: { workId: number }) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return <CollectionPicker workId={workId} loggedIn={false} collections={[]} />;

  const { data } = await supabase
    .from("collections")
    .select("id, title, collection_works(work_id)")
    .eq("owner_id", userId)
    .eq("collection_works.work_id", workId)
    .order("created_at", { ascending: false })
    .overrideTypes<{ id: number; title: string; collection_works: { work_id: number }[] }[], { merge: false }>();
  const collections = (data ?? []).map((c) => ({
    id: c.id,
    title: c.title,
    hasWork: c.collection_works.length > 0,
  }));
  return <CollectionPicker workId={workId} loggedIn collections={collections} />;
}

async function MyReview({ workId }: { workId: number }) {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return <ReviewForm workId={workId} loggedIn={false} mine={null} />;

  const { data: mine } = await supabase
    .from("reviews")
    .select("body, is_public, has_spoiler")
    .eq("user_id", userId)
    .eq("work_id", workId)
    .maybeSingle();
  return <ReviewForm workId={workId} loggedIn mine={mine} />;
}

// "카카오페이지 · 완결 · 120화" / "네이버 시리즈 · 연재 중 · 85화 · D-5" / "… · 85화 [N]"
// 최신화 표시는 연재 요일·휴재 기준으로 고른다 (S6, lib/serial-status.ts)
function PlatformLine({ p, today }: { p: WorkDetailRow["work_platforms"][number]; today: string }) {
  const parts = [p.platforms?.name ?? "연재처", p.is_completed ? "완결" : "연재 중"];
  if (p.total_episodes != null) parts.push(`${p.total_episodes}화`);
  const status = serialStatusText(p, today);
  if (status === "N") {
    return (
      <span>
        {parts.join(" · ")}{" "}
        <span
          aria-label="새 회차"
          className="ml-1 rounded bg-point px-1.5 py-0.5 text-xs font-bold text-[#111111]"
        >
          N
        </span>
      </span>
    );
  }
  if (status) parts.push(status);
  return <span>{parts.join(" · ")}</span>;
}
