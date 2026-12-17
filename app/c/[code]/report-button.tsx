"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { reportSpoiler } from "./actions";

// 한 줄 평 아래 [스포 신고] (S16). 내 글이면 아예 보이지 않는다(부모에서 거름).
export function ReportButton({
  reviewId,
  loggedIn,
  reported,
}: {
  reviewId: number;
  loggedIn: boolean;
  reported: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!loggedIn) {
    return (
      <Link href="/login" className="text-xs text-white/50 underline">
        스포 신고
      </Link>
    );
  }
  if (reported) return <p className="text-xs text-white/50">신고했어요</p>;

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm("이 한 줄 평을 스포일러로 신고할까요?")) return;
          startTransition(async () => {
            const result = await reportSpoiler(reviewId);
            setError(result.error);
          });
        }}
        className="text-xs text-white/50 underline disabled:opacity-50"
      >
        {pending ? "신고하는 중…" : "스포 신고"}
      </button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
