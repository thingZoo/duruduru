"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type NicknameState = { error: string | null; nickname: string };

// 원래 가려던 주소가 우리 사이트 안의 주소일 때만 그쪽으로 보낸다.
function safeNext(next: FormDataEntryValue | null) {
  if (typeof next === "string" && next.startsWith("/") && !next.startsWith("//")) {
    return next;
  }
  return "/";
}

// [저장]: 길이 확인 → 중복 확인 → 저장 → 원래 가려던 화면(없으면 첫 화면)으로
export async function saveNickname(
  _prev: NicknameState,
  formData: FormData,
): Promise<NicknameState> {
  const nickname = String(formData.get("nickname") ?? "").trim();
  const length = Array.from(nickname).length;

  if (length === 0) {
    return { error: "닉네임을 입력해 주세요.", nickname };
  }
  if (length < 2 || length > 12) {
    return { error: "닉네임은 2~12자로 정해 주세요.", nickname };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) {
    redirect("/login");
  }

  const { error } = await supabase
    .from("profiles")
    .insert({ id: userId, nickname });

  if (error) {
    // 23505 = 겹치는 값 (같은 닉네임이 이미 있음)
    if (error.code === "23505" && error.message.includes("nickname")) {
      return { error: "이미 쓰는 이름이에요.", nickname };
    }
    // 이미 닉네임을 정한 사람이면 그냥 넘어간다.
    if (error.code === "23505") {
      redirect(safeNext(formData.get("next")));
    }
    return { error: "저장하지 못했어요. 다시 시도해 주세요.", nickname };
  }

  // 위쪽 로그인 표시(공통 layout)에 새 닉네임이 바로 보이도록 다시 그린다.
  revalidatePath("/", "layout");
  redirect(safeNext(formData.get("next")));
}
