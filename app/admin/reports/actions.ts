"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// [신고 풀기] (S19): 그 글의 풀리지 않은 신고를 모두 resolved로 바꾼다.
// 작성자가 직접 체크한 스포 표시와 글 내용은 건드리지 않는다.
export async function resolveReports(reviewId: number) {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) return { error: "운영자만 풀 수 있어요." };
  if (!Number.isInteger(reviewId) || reviewId <= 0) return { error: "잘못된 요청이에요." };

  // 운영자가 아니면 DB 권한(RLS)도 막는다
  const { data, error } = await supabase
    .from("spoiler_reports")
    .update({ resolved: true })
    .eq("review_id", reviewId)
    .eq("resolved", false)
    .select("review_id");
  if (error || !data?.length) return { error: "풀지 못했어요. 새로 고침해 보세요." };
  refresh();
  return { error: null };
}
