"use client";

import { useState, useTransition } from "react";
import { deleteMyRecord, type RecordKind } from "./actions";

// [지우기] (S20): "지울까요?"를 한 번 더 묻고 지운다
export function DeleteRecordButton({
  kind,
  workId,
  title,
}: {
  kind: RecordKind;
  workId: number;
  title: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const what = kind === "status" ? "상태 기록" : "한 줄 평";

  return (
    <div className="shrink-0 text-right">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(`"${title}"의 ${what}을 지울까요? 되돌릴 수 없어요.`)) return;
          startTransition(async () => {
            const result = await deleteMyRecord(kind, workId);
            setError(result.error);
          });
        }}
        className="rounded border border-red-400/60 px-2.5 py-1 text-xs text-red-400 disabled:opacity-50"
      >
        {pending ? "지우는 중…" : "지우기"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
