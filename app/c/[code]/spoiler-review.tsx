"use client";

import { useState } from "react";

// 한 줄 평 보여 주기 (S14). 스포일러 포함이면 흐리게 가려 두고, 누른 사람 화면에서만 펼친다.
// 펼친 상태는 저장하지 않아서 새로 열면 다시 가려진다 (D-09).
export function ReviewText({ body, hasSpoiler }: { body: string; hasSpoiler: boolean }) {
  const [open, setOpen] = useState(false);

  if (!hasSpoiler || open) {
    return <p className="whitespace-pre-wrap break-words text-sm text-white/90">“{body}”</p>;
  }
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="relative block w-full rounded border border-white/10 px-3 py-2 text-left text-sm"
    >
      <span aria-hidden className="block select-none blur-sm">
        {body}
      </span>
      <span className="absolute inset-0 flex items-center justify-center text-white/80">
        스포일러가 포함된 글 · 눌러서 보기
      </span>
    </button>
  );
}
