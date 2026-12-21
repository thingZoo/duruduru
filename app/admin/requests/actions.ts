"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// [처리함] (S18): 같은 제목의 처리 안 한 요청을 모두 처리함으로 바꾼다.
// 제목 글자가 같으면 같은 요청으로 본다 (가정).
export async function markRequestsHandled(title: string) {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) return { error: "운영자만 바꿀 수 있어요." };
  if (!title.trim()) return { error: "잘못된 요청이에요." };

  // 운영자가 아니면 DB 권한(RLS)도 막는다
  const { data, error } = await supabase
    .from("work_requests")
    .update({ handled: true })
    .eq("title", title)
    .eq("handled", false)
    .select("id");
  if (error || !data?.length) return { error: "바꾸지 못했어요. 새로 고침해 보세요." };
  refresh();
  return { error: null };
}
