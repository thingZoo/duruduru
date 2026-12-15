"use client";

import { useState, useTransition } from "react";
import { saveCollectionKeywords } from "../../actions";
import { KEYWORD_LIMIT_MESSAGE, KEYWORD_MAX } from "../../rules";

// 키워드 고르기 (S12): 정해 둔 목록에서 최대 3개. [키워드 저장]을 눌러야 저장된다.
export function KeywordPicker({
  collectionId,
  keywords,
  selectedIds,
}: {
  collectionId: number;
  keywords: { id: number; name: string }[];
  selectedIds: number[];
}) {
  const [chosen, setChosen] = useState(selectedIds);
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle(id: number, checked: boolean) {
    if (checked && chosen.length >= KEYWORD_MAX) {
      // 4개째는 체크되지 않는다
      setMessage({ text: KEYWORD_LIMIT_MESSAGE, isError: true });
      return;
    }
    setMessage(null);
    setChosen(checked ? [...chosen, id] : chosen.filter((k) => k !== id));
  }

  function save() {
    startTransition(async () => {
      const result = await saveCollectionKeywords(collectionId, chosen);
      setMessage(
        result.error ? { text: result.error, isError: true } : { text: "저장했어요", isError: false },
      );
    });
  }

  if (keywords.length === 0) {
    return <p className="text-sm text-white/60">아직 고를 수 있는 키워드가 없어요</p>;
  }

  return (
    <div>
      <p className="mb-2 text-xs text-white/50">
        {KEYWORD_MAX}개까지 고를 수 있어요 ({chosen.length}/{KEYWORD_MAX})
      </p>
      <ul className="flex flex-wrap gap-2 text-sm">
        {keywords.map((k) => (
          <li key={k.id}>
            <label className="flex items-center gap-1.5 rounded border border-white/20 px-2 py-1">
              <input
                type="checkbox"
                checked={chosen.includes(k.id)}
                onChange={(e) => toggle(k.id, e.target.checked)}
                className="accent-[#FBA3DF]"
              />
              {k.name}
            </label>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={save}
        disabled={pending}
        className="mt-3 rounded bg-point px-3 py-1.5 text-sm font-medium text-[#111111] disabled:opacity-50"
      >
        {pending ? "저장하는 중…" : "키워드 저장"}
      </button>
      {message && (
        <p
          role={message.isError ? "alert" : "status"}
          className={`mt-2 text-sm ${message.isError ? "text-red-400" : "text-white/70"}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
