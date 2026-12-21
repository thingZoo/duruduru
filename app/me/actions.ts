"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type RecordKind = "status" | "review";

// 내 서재에서 상태 기록 또는 한 줄 평 지우기 (S20, D-17).
// 둘은 따로 지워진다: 상태 기록을 지워도 한 줄 평은 남고, 그 반대도 같다 (D-08).
export async function deleteMyRecord(kind: RecordKind, workId: number) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  if (!Number.isInteger(workId) || workId <= 0) return { error: "잘못된 요청이에요." };

  const table = kind === "status" ? "reading_statuses" : kind === "review" ? "reviews" : null;
  if (!table) return { error: "잘못된 요청이에요." };

  // 본인 것만 지운다 (DB 권한(RLS)도 본인 줄만 지우게 막는다)
  const { data: deleted, error } = await supabase
    .from(table)
    .delete()
    .eq("user_id", userId)
    .eq("work_id", workId)
    .select("work_id");
  if (error || !deleted?.length) return { error: "지우지 못했어요. 새로 고침해 보세요." };
  refresh();
  return { error: null };
}
