"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { todayInSeoul } from "@/lib/serial-status";
import { isWeekday, WEEK } from "./weekdays";

export type TodayAction = "uploaded" | "hiatus_start" | "hiatus_end";

// 운영자인지 확인하고 Supabase 연결을 돌려준다. 아니면 null
async function adminClient() {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin === true ? supabase : null;
}

function validIds(ids: number[]) {
  return ids.length > 0 && ids.length <= 200 && ids.every((id) => Number.isInteger(id) && id > 0);
}

// 운영자가 누른 버튼에 맞춰 연재처 줄들을 고친다 (S17). 한 줄도, 여러 줄(일괄)도 된다.
// 확인일은 늘 오늘로.
export async function updateRows(workPlatformIds: number[], action: TodayAction) {
  const supabase = await adminClient();
  if (!supabase) return { error: "운영자만 고칠 수 있어요." };
  const ids = [...new Set(workPlatformIds)];
  if (!validIds(ids)) return { error: "잘못된 요청이에요." };

  const today = todayInSeoul();
  const changes =
    action === "uploaded"
      ? // 회차가 올라왔으면 휴재도 끝난 것으로 본다
        { latest_episode_date: today, on_official_hiatus: false }
      : action === "hiatus_start"
        ? // 예전 휴재의 종료일이 남아 있으면 비운다 (새 종료일은 대시보드에서)
          { on_official_hiatus: true, hiatus_started_on: today, hiatus_ends_on: null }
        : action === "hiatus_end"
          ? { on_official_hiatus: false }
          : null;
  if (!changes) return { error: "잘못된 요청이에요." };

  // 운영자가 아니면 DB 권한(RLS)도 막는다
  const { data, error } = await supabase
    .from("work_platforms")
    .update({ ...changes, checked_on: today })
    .in("id", ids)
    .select("id");
  if (error || data?.length !== ids.length) {
    return { error: "고치지 못했어요. 다시 시도해 주세요." };
  }
  refresh();
  return { error: null };
}

// 연재 요일 바꾸기 (휴재 뒤에 요일이 바뀌는 경우). 비우면 연재 요일이 없는 작품이 된다.
export async function updateSerialDays(workPlatformId: number, days: string[]) {
  const supabase = await adminClient();
  if (!supabase) return { error: "운영자만 고칠 수 있어요." };
  if (!validIds([workPlatformId]) || !days.every(isWeekday)) {
    return { error: "잘못된 요청이에요." };
  }
  // 월요일부터 순서대로, 같은 요일은 한 번만
  const sorted = WEEK.filter((d) => days.includes(d));

  const { data, error } = await supabase
    .from("work_platforms")
    .update({ serial_days: sorted, checked_on: todayInSeoul() })
    .eq("id", workPlatformId)
    .select("id");
  if (error || !data?.length) return { error: "저장하지 못했어요. 다시 시도해 주세요." };
  refresh();
  return { error: null };
}
