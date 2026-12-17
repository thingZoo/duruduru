"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// [스포 신고] (S16, D-09): 남의 공개 한 줄 평을 한 번만 신고한다.
// 자기 글·비공개 글은 DB 권한(RLS)이 막는다.
export async function reportSpoiler(reviewId: number) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  if (!Number.isInteger(reviewId) || reviewId <= 0) return { error: "잘못된 요청이에요." };

  const { error } = await supabase
    .from("spoiler_reports")
    .insert({ review_id: reviewId, reporter_id: userId });
  // 이미 신고한 글(23505)은 성공으로 본다
  if (error && error.code !== "23505") {
    return { error: "신고하지 못했어요. 다시 시도해 주세요." };
  }
  refresh();
  return { error: null };
}
