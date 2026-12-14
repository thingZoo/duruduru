import Link from "next/link";
import { genreText, type WorkGenreRow } from "@/lib/genres";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ReviewForm } from "./review-form";
import { StatusButtons } from "./status-buttons";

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
  work_genres: WorkGenreRow[];
  work_authors: { role: string; authors: { name: string } | null }[];
  work_platforms: {
    id: number;
    url: string;
    is_completed: boolean;
    total_episodes: number | null;
    latest_episode_date: string | null;
    platforms: { name: string } | null;
  }[];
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
      `title, kind, work_genres(position, genres(name)), work_authors(role, authors(name)),
       work_platforms(id, url, is_completed, total_episodes, latest_episode_date, platforms(name))`,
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
      <h1 className="mt-4 text-xl font-semibold">{work.title}</h1>
      <p className="mt-1 text-sm text-white/60">
        {work.kind} · {genreText(work.work_genres)}
      </p>
      <p className="mt-1 text-sm text-white/60">{authorText(work.work_authors)}</p>

      <h2 className="mt-8 mb-2 text-sm font-semibold">내 상태</h2>
      <MyStatus workId={Number(id)} />

      <h2 className="mt-8 mb-2 text-sm font-semibold">내 한 줄 평</h2>
      <MyReview workId={Number(id)} />

      <h2 className="mt-8 mb-2 text-sm font-semibold">연재처</h2>
      {platforms.length === 0 ? (
        <p className="py-4 text-sm text-white/60">연재처 정보가 아직 없어요</p>
      ) : (
        <ul className="divide-y divide-white/10">
          {platforms.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span>{platformLine(p, today)}</span>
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

// "카카오페이지 · 완결 · 120화" / "네이버 시리즈 · 연재 중 · 85화 · 최신화 3일 전"
function platformLine(p: WorkDetailRow["work_platforms"][number], today: string) {
  const parts = [p.platforms?.name ?? "연재처", p.is_completed ? "완결" : "연재 중"];
  if (p.total_episodes != null) parts.push(`${p.total_episodes}화`);
  // 완결작은 최신화를 보여 주지 않는다 (D-12: 완결이면 "완결")
  if (!p.is_completed && p.latest_episode_date) {
    const days = daysBetween(p.latest_episode_date, today);
    parts.push(days <= 0 ? "최신화 오늘" : `최신화 ${days}일 전`);
  }
  return parts.join(" · ");
}

// 서버가 어느 나라 시간으로 돌든 한국 날짜 기준 오늘 (YYYY-MM-DD)
function todayInSeoul() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(new Date());
}

// 날짜 두 개(YYYY-MM-DD) 사이의 날수
function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

// 작가 이름과 역할: "시험작가A(원작), 시험그림C(그림)"
function authorText(rows: WorkDetailRow["work_authors"]) {
  const byName = new Map<string, string[]>();
  for (const row of rows) {
    const name = row.authors?.name;
    if (!name) continue;
    byName.set(name, [...(byName.get(name) ?? []), row.role]);
  }
  if (byName.size === 0) return "작가 정보 없음";
  return [...byName].map(([name, roles]) => `${name}(${roles.join("·")})`).join(", ");
}
