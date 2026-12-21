"use client";

import { useState, useTransition } from "react";
import { resolveReports } from "./actions";

// 글마다 [신고 풀기] (S19). 누르면 목록에서 사라진다.
export function ResolveButton({ reviewId }: { reviewId: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="shrink-0 text-right">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm("이 글의 신고를 모두 풀까요?")) return;
          startTransition(async () => {
            const result = await resolveReports(reviewId);
            setError(result.error);
          });
        }}
        className="rounded bg-point px-3 py-1 text-xs font-medium text-[#111111] disabled:opacity-50"
      >
        {pending ? "푸는 중…" : "신고 풀기"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
