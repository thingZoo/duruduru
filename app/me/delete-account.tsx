"use client";

import { useState, useTransition } from "react";
import { deleteMyAccount } from "./account-actions";

// /me 맨 아래 [탈퇴하기] (S22). 누르면 한 번 더 확인한 뒤 [탈퇴]로 지운다.
export function DeleteAccount() {
  const [asking, setAsking] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="text-sm text-white/50 underline">
        탈퇴하기
      </button>
    );
  }

  return (
    <div role="alertdialog" aria-labelledby="leave-title" className="rounded-lg border border-red-400/60 p-4 text-sm">
      <p id="leave-title" className="font-semibold">정말 탈퇴할까요?</p>
      <p className="mt-1 text-white/70">
        모든 기록과 컬렉션이 지워지고 되돌릴 수 없어요. 공유했던 링크도 더 이상 볼 수 없어요.
      </p>
      {error && (
        <p role="alert" className="mt-2 text-red-400">
          {error}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await deleteMyAccount();
              setError(result.error);
            })
          }
          className="rounded bg-red-500 px-3 py-1.5 font-medium text-white disabled:opacity-50"
        >
          {pending ? "탈퇴하는 중…" : "탈퇴"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => setAsking(false)}
          className="rounded border border-white/20 px-3 py-1.5"
        >
          취소
        </button>
      </div>
    </div>
  );
}
