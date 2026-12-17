"use client";

import { useEffect, useState, useTransition } from "react";
import { saveCollectionKeywords } from "../../actions";
import { KEYWORD_LIMIT_MESSAGE, KEYWORD_MAX } from "../../rules";

type Keyword = { id: number; name: string; category: string };

// 키워드 고르기 (S12): [키워드 고르기]를 누르면 아래에서 시트가 올라온다.
// 묶음별 칩을 눌러 최대 3개를 고르고 [저장]을 눌러야 저장된다.
export function KeywordPicker({
  collectionId,
  keywords,
  selectedIds,
}: {
  collectionId: number;
  keywords: Keyword[];
  selectedIds: number[];
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(selectedIds);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  const byId = new Map(keywords.map((k) => [k.id, k]));
  const chosen = selectedIds.flatMap((id) => byId.get(id) ?? []);
  // 받은 순서(묶음 순서 → 넣은 순서)를 그대로 지키며 묶음별로 나눈다
  const groups = new Map<string, Keyword[]>();
  for (const k of keywords) groups.set(k.category, [...(groups.get(k.category) ?? []), k]);

  function openSheet() {
    setDraft(selectedIds);
    setSheetError(null);
    setSaved(false);
    setOpen(true);
  }

  // 빠르게 여러 번 눌러도 가장 최근 선택을 기준으로 바꾼다
  function toggle(id: number) {
    setDraft((prev) => {
      if (prev.includes(id)) {
        setSheetError(null);
        return prev.filter((k) => k !== id);
      }
      if (prev.length >= KEYWORD_MAX) {
        // 4개째는 골라지지 않는다
        setSheetError(KEYWORD_LIMIT_MESSAGE);
        return prev;
      }
      setSheetError(null);
      return [...prev, id];
    });
  }

  function save() {
    startTransition(async () => {
      const result = await saveCollectionKeywords(collectionId, draft);
      if (result.error) {
        setSheetError(result.error);
      } else {
        setOpen(false);
        setSaved(true);
      }
    });
  }

  // 시트가 열려 있는 동안: 뒤 화면 스크롤 막기, Esc로 닫기
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = before;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div>
      {chosen.length > 0 ? (
        <ul className="mb-3 flex flex-wrap gap-2" aria-label="고른 키워드">
          {chosen.map((k) => (
            <li key={k.id} className="rounded-full border border-point/60 px-2.5 py-0.5 text-xs text-point">
              #{k.name}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-3 text-sm text-white/60">아직 고른 키워드가 없어요</p>
      )}
      <button
        type="button"
        onClick={openSheet}
        disabled={keywords.length === 0}
        className="rounded border border-white/20 px-3 py-1.5 text-sm disabled:opacity-50"
      >
        {chosen.length > 0 ? "키워드 바꾸기" : "키워드 고르기"}
      </button>
      {saved && (
        <p role="status" className="mt-2 text-sm text-white/70">
          저장했어요
        </p>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <button
            type="button"
            aria-label="닫기"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/60"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="keyword-sheet-title"
            className="relative flex max-h-[80vh] w-full max-w-md flex-col rounded-t-2xl bg-[#1c1c1c]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h2 id="keyword-sheet-title" className="font-semibold">
                키워드 고르기{" "}
                <span className="text-sm font-normal text-white/50">
                  ({draft.length}/{KEYWORD_MAX})
                </span>
              </h2>
              <button type="button" onClick={() => setOpen(false)} className="text-sm text-white/60">
                닫기
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              {[...groups].map(([category, items]) => (
                <section key={category}>
                  <h3 className="mb-2 text-xs font-semibold text-white/50">{category}</h3>
                  <ul className="flex flex-wrap gap-2">
                    {items.map((k) => {
                      const on = draft.includes(k.id);
                      return (
                        <li key={k.id}>
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggle(k.id)}
                            className={`rounded-full border px-3 py-1 text-sm ${
                              on
                                ? "border-point bg-point font-medium text-[#111111]"
                                : "border-white/20 text-white/80"
                            }`}
                          >
                            {k.name}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>

            <div className="border-t border-white/10 px-5 py-3">
              {sheetError && (
                <p role="alert" className="mb-2 text-sm text-red-400">
                  {sheetError}
                </p>
              )}
              <button
                type="button"
                onClick={save}
                disabled={pending}
                className="w-full rounded bg-point py-2.5 text-sm font-medium text-[#111111] disabled:opacity-50"
              >
                {pending ? "저장하는 중…" : "저장"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
