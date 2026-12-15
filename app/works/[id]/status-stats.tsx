import { createClient } from "@/lib/supabase/server";
import { StatusBars } from "./status-bars";

// 독자들의 상태 인원수(세로 막대)와 하차 구간 (S8)
// DB 함수 work_status_stats가 숫자만 돌려준다. 누가 남겼는지는 받지도 않는다.
// 기록이 3명 미만이면 숫자가 오지 않고 "아직 기록이 적어요"만 보여 준다.

type Stats = {
  enough: boolean;
  want: number | null;
  reading: number | null;
  completed: number | null;
  dropped: number | null;
  drop_early: number | null;
  drop_early_mid: number | null;
  drop_mid: number | null;
  drop_mid_late: number | null;
  drop_late: number | null;
};

export async function StatusStats({ workId }: { workId: number }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .rpc("work_status_stats", { p_work_id: workId })
    .maybeSingle()
    .overrideTypes<Stats, { merge: false }>();

  if (error) {
    return <p className="text-sm text-white/60">독자 기록을 불러오지 못했어요.</p>;
  }
  if (!data || !data.enough) {
    return <p className="text-sm text-white/60">아직 기록이 적어요</p>;
  }

  const bars = [
    { label: "볼거에요", n: data.want ?? 0 },
    { label: "보는 중", n: data.reading ?? 0 },
    { label: "봤어요", n: data.completed ?? 0 },
    { label: "하차", n: data.dropped ?? 0 },
  ];

  // 하차 구간: 가장 많은 구간 이름 ("중반부", 여럿이면 "초반부·중반부"). 데이터가 없으면 null
  const phases = [
    { label: "초반부", n: data.drop_early ?? 0 },
    { label: "초중반부", n: data.drop_early_mid ?? 0 },
    { label: "중반부", n: data.drop_mid ?? 0 },
    { label: "중후반부", n: data.drop_mid_late ?? 0 },
    { label: "후반부", n: data.drop_late ?? 0 },
  ];
  const topN = Math.max(...phases.map((p) => p.n));
  const dropPhase =
    topN > 0 ? phases.filter((p) => p.n === topN).map((p) => p.label).join("·") : null;

  return <StatusBars bars={bars} dropPhase={dropPhase} />;
}
