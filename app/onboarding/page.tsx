import { Suspense } from "react";
import { NicknameForm } from "./nickname-form";

// /onboarding: 처음 로그인한 독자가 닉네임을 정하는 화면
export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-10">
      <h1 className="text-xl font-semibold">닉네임을 정해 주세요</h1>
      <p className="text-sm text-white/60">
        컬렉션을 공유하면 이 닉네임으로 보여요. 카카오 이름은 보이지 않아요.
      </p>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Form({
  searchParams,
}: {
  searchParams: PageProps<"/onboarding">["searchParams"];
}) {
  const { next } = await searchParams;
  return <NicknameForm next={typeof next === "string" ? next : "/"} />;
}
