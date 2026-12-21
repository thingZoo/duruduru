"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { REQUEST_TITLE_MAX, type RequestState } from "./request-rules";

// [보내기]: 작품 추가 요청을 저장한다 (S4, D-13). 로그인한 사람만.
export async function sendWorkRequest(_prev: RequestState, formData: FormData): Promise<RequestState> {
  const title = String(formData.get("title") ?? "").trim();
  const platformRaw = String(formData.get("platformId") ?? "");

  const length = Array.from(title).length;
  if (length === 0) return { error: "작품 제목을 입력해 주세요.", sent: false, title };
  if (length > REQUEST_TITLE_MAX) {
    return { error: `제목은 ${REQUEST_TITLE_MAX}자까지 쓸 수 있어요.`, sent: false, title };
  }
  if (platformRaw && !/^\d+$/.test(platformRaw)) {
    return { error: "잘못된 요청이에요.", sent: false, title };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  // 저장만 하고 돌려받지 않는다 (요청 목록은 운영자만 볼 수 있음)
  const { error } = await supabase.from("work_requests").insert({
    user_id: userId,
    title,
    platform_id: platformRaw ? Number(platformRaw) : null,
  });
  if (error) return { error: "요청을 보내지 못했어요. 잠시 후 다시 시도해 주세요.", sent: false, title };
  return { error: null, sent: true, title };
}
