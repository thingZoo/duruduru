"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// [탈퇴] (S22, D-17): 본인 계정과 모든 기록·컬렉션을 지우고, 로그아웃된 첫 화면으로 보낸다.
// 실제로 지우는 일은 DB 기능 delete_my_account()가 한다 (언제나 로그인한 본인만).
export async function deleteMyAccount(): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login");

  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { error: "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요." };

  // 계정이 없어졌으니 이 브라우저의 로그인 정보(쿠키)도 지운다
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}
