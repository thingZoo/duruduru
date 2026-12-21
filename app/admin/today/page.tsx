import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { todayInSeoul } from "@/lib/serial-status";
import { AdminList, type AdminRow } from "./admin-list";
import { isWeekday, WEEK, weekdayOf, type Weekday } from "./weekdays";

// 운영자: 오늘의 연재 갱신 (S17, D-12·D-14). 운영자가 아니면 "볼 수 없는 페이지".
// 요일 탭(?day=화)으로 다른 요일도 본다. 처음에는 오늘 요일.
export default function AdminTodayPage({ searchParams }: PageProps<"/admin/today">) {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        {searchParams.then(({ day }) => (
          <AdminToday day={day} />
        ))}
      </Suspense>
    </main>
  );
}

type Row = {
  id: number;
  work_id: number;
  serial_days: string[];
  latest_episode_date: string | null;
  on_official_hiatus: boolean;
  hiatus_started_on: string | null;
  works: { title: string; kind: string } | null;
  platforms: { name: string } | null;
};

async function AdminToday({ day }: { day: string | string[] | undefined }) {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const { data: isAdmin } = claims?.claims?.sub
    ? await supabase.rpc("is_admin")
    : { data: false };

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

  const today = todayInSeoul();
  const todayWeekday = weekdayOf(today);
  const selectedDay: Weekday = isWeekday(day) ? day : todayWeekday;

  const { data } = await supabase
    .from("work_platforms")
    .select(
      "id, work_id, serial_days, latest_episode_date, on_official_hiatus, hiatus_started_on, works(title, kind), platforms(name)",
    )
    .contains("serial_days", [selectedDay])
    .eq("is_completed", false)
    .overrideTypes<Row[], { merge: false }>();
  const rows: AdminRow[] = (data ?? [])
    .map((r) => ({
      id: r.id,
      work_id: r.work_id,
      serial_days: r.serial_days,
      latest_episode_date: r.latest_episode_date,
      on_official_hiatus: r.on_official_hiatus,
      hiatus_started_on: r.hiatus_started_on,
      title: r.works?.title ?? "",
      kind: r.works?.kind ?? "",
      platform: r.platforms?.name ?? "",
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "ko") || a.platform.localeCompare(b.platform, "ko"));

  return (
    <>
      <h1 className="text-xl font-semibold">연재 갱신</h1>
      <p className="mt-1 text-sm text-white/60">오늘 {today} ({todayWeekday})</p>

      <nav aria-label="연재 요일" className="mt-4 flex gap-1.5">
        {WEEK.map((d) => (
          <Link
            key={d}
            href={d === todayWeekday ? "/admin/today" : `/admin/today?day=${d}`}
            aria-current={d === selectedDay ? "page" : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm ${
              d === selectedDay
                ? "border-point bg-point font-medium text-[#111111]"
                : "border-white/20 text-white/70"
            }`}
          >
            {d}
          </Link>
        ))}
      </nav>
      <p className="mt-3 text-sm text-white/60">
        {selectedDay}요일 연재 · {rows.length}줄
      </p>

      {rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-white/60">
          {selectedDay}요일에 연재하는 작품이 없어요
        </p>
      ) : (
        <AdminList key={selectedDay} rows={rows} today={today} />
      )}
    </>
  );
}
