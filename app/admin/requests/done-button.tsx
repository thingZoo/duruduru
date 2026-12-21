"use client";

import { useState, useTransition } from "react";
import { markRequestsHandled } from "./actions";

// 묶음마다 [처리함] (S18). 누르면 목록에서 사라진다.
export function DoneButton({ title }: { title: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="shrink-0 text-right">
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await markRequestsHandled(title);
            setError(result.error);
          })
        }
        className="rounded bg-point px-3 py-1 text-xs font-medium text-[#111111] disabled:opacity-50"
      >
        {pending ? "바꾸는 중…" : "처리함"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
