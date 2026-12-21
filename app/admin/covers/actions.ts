"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { coverUrlProblem } from "./rules";

// 운영자인지 확인하고 Supabase 연결을 돌려준다. 아니면 null
async function adminClient() {
  const supabase = await createClient();
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return isAdmin === true ? supabase : null;
}

// 표지 주소 저장 (S23). 표지 연재처는 그 작품의 연재처여야 한다.
export async function saveCover(workId: number, url: string, platformId: number) {
  const supabase = await adminClient();
  if (!supabase) return { error: "운영자만 고칠 수 있어요." };
  if (!Number.isInteger(workId) || workId <= 0 || !Number.isInteger(platformId) || platformId <= 0) {
    return { error: "잘못된 요청이에요." };
  }
  const coverUrl = url.trim();
  const problem = coverUrlProblem(coverUrl);
  if (problem) return { error: problem };

  const { data: wp } = await supabase
    .from("work_platforms")
    .select("id")
    .eq("work_id", workId)
    .eq("platform_id", platformId)
    .maybeSingle();
  if (!wp) return { error: "이 작품의 연재처에서 골라 주세요." };

  // 운영자가 아니면 DB 권한(RLS)도 막는다. 표지 두 칸만 고칠 수 있다.
  const { data, error } = await supabase
    .from("works")
    .update({ cover_url: coverUrl, cover_platform_id: platformId })
    .eq("id", workId)
    .select("id");
  if (error || data?.length !== 1) return { error: "저장하지 못했어요. 다시 시도해 주세요." };
  refresh();
  return { error: null };
}

// 표지 지우기 (S23)
export async function clearCover(workId: number) {
  const supabase = await adminClient();
  if (!supabase) return { error: "운영자만 고칠 수 있어요." };
  if (!Number.isInteger(workId) || workId <= 0) return { error: "잘못된 요청이에요." };

  const { data, error } = await supabase
    .from("works")
    .update({ cover_url: null, cover_platform_id: null })
    .eq("id", workId)
    .select("id");
  if (error || data?.length !== 1) return { error: "지우지 못했어요. 다시 시도해 주세요." };
  refresh();
  return { error: null };
}
