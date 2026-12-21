"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NICKNAME_MAX, NICKNAME_MIN, type NicknameEditState } from "./rules";

// [저장]: S2와 같은 길이·중복 확인 후 내 닉네임만 바꾼다 (S21, D-03).
// 컬렉션 주소(/c/[코드])는 닉네임과 상관없어서 이미 공유한 링크는 그대로다 (D-07).
export async function changeNickname(
  _prev: NicknameEditState,
  formData: FormData,
): Promise<NicknameEditState> {
  const nickname = String(formData.get("nickname") ?? "").trim();
  const length = Array.from(nickname).length;
  if (length === 0) return { error: "닉네임을 입력해 주세요.", nickname };
  if (length < NICKNAME_MIN || length > NICKNAME_MAX) {
    return { error: `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 정해 주세요.`, nickname };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  // 본인 줄만 바꾼다 (DB 권한(RLS)도 본인 줄만 고치게 막는다)
  const { data: updated, error } = await supabase
    .from("profiles")
    .update({ nickname })
    .eq("id", userId)
    .select("id");

  if (error) {
    // 23505 = 겹치는 값 (대소문자만 다른 이름도 같은 이름으로 본다)
    if (error.code === "23505") return { error: "이미 쓰는 이름이에요.", nickname };
    return { error: "저장하지 못했어요. 다시 시도해 주세요.", nickname };
  }
  // 아직 닉네임을 정하지 않은 사람은 S2 화면에서 먼저 정한다
  if (!updated?.length) redirect("/onboarding?next=/me");

  // 위쪽 로그인 표시(공통 layout)에도 새 닉네임이 바로 보이게 다시 그린다
  revalidatePath("/", "layout");
  return { error: null, nickname, saved: true };
}
