import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { CollectionTextForm } from "../collection-text-form";

// 새 컬렉션 만들기 (S10). 로그인한 사람만.
export default function NewCollectionPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 p-6">
      <Link href="/me" className="text-sm text-point">← 내 서재</Link>
      <h1 className="mt-4 mb-4 text-xl font-semibold">새 컬렉션</h1>
      <Suspense fallback={<p className="text-sm text-white/60">불러오는 중…</p>}>
        <LoggedInOnly />
      </Suspense>
    </main>
  );
}

async function LoggedInOnly() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login");
  return <CollectionTextForm />;
}
