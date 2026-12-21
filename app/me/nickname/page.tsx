import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { NicknameEditForm } from "./nickname-edit-form";

// 닉네임 바꾸기 (S21). 로그인한 사람만.
export default function NicknamePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-6">
      <Link href="/me" className="text-sm text-point">← 내 서재</Link>
      <h1 className="text-xl font-semibold">닉네임 바꾸기</h1>
      <p className="text-sm text-white/60">
        바꿔도 이미 공유한 컬렉션 링크는 그대로이고, 닉네임만 새 이름으로 보여요.
      </p>
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        <CurrentNickname />
      </Suspense>
    </main>
  );
}

async function CurrentNickname() {
  await connection();
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();
  if (!profile) redirect("/onboarding?next=/me/nickname");

  return <NicknameEditForm current={profile.nickname} />;
}
