"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { STATUSES, type ReadingStatus, type StatusState } from "./statuses";


// 상태 버튼 저장 (S7)
// - 한 사람이 한 작품에 하나. 이미 있으면 덮어쓴다.
// - 하차 회차는 선택. 적으면 1 이상, 연재처들 총 회차 중 가장 큰 값 이하 (D-10). 하차가 아니면 비운다.
export async function saveReadingStatus(
  _prev: StatusState,
  formData: FormData,
): Promise<StatusState> {
  const workId = String(formData.get("workId") ?? "");
  const status = String(formData.get("status") ?? "") as ReadingStatus;
  if (!/^\d+$/.test(workId) || !STATUSES.includes(status)) {
    return { error: "잘못된 요청이에요. 새로 고침 후 다시 시도해 주세요." };
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  let droppedEpisode: number | null = null;
  if (status === "하차") {
    const raw = String(formData.get("droppedEpisode") ?? "").trim();
    if (raw !== "") {
      if (!/^\d+$/.test(raw) || Number(raw) < 1) {
        return { error: "회차는 1 이상의 숫자로 적어 주세요." };
      }
      droppedEpisode = Number(raw);
      const { data: platforms } = await supabase
        .from("work_platforms")
        .select("total_episodes")
        .eq("work_id", workId);
      const max = Math.max(0, ...(platforms ?? []).map((p) => p.total_episodes ?? 0));
      // 총 회차 정보가 없으면 최댓값은 확인하지 않는다 (가정)
      if (max > 0 && droppedEpisode > max) {
        return { error: `회차는 1~${max}화 사이로 적어 주세요.` };
      }
    }
  }

  // 먼저 고쳐 보고, 고칠 줄이 없으면 새로 만든다
  const { data: updated, error: updateError } = await supabase
    .from("reading_statuses")
    .update({ status, dropped_episode: droppedEpisode })
    .eq("user_id", userId)
    .eq("work_id", workId)
    .select("work_id");
  if (updateError) return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };

  if (!updated || updated.length === 0) {
    const { error: insertError } = await supabase
      .from("reading_statuses")
      .insert({ user_id: userId, work_id: Number(workId), status, dropped_episode: droppedEpisode });
    if (insertError) return { error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }

  refresh();
  return { error: null };
}
