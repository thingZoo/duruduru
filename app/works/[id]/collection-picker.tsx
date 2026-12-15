"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { createCollectionWithWork, setWorkInCollection } from "@/app/me/collections/actions";
import { TITLE_MAX } from "@/app/me/collections/rules";

// 작품 페이지에서 내 컬렉션에 담기 (S11)
// [컬렉션에 담기] → 내 컬렉션 목록(이미 담긴 곳은 체크) → 체크하면 바로 담김, 풀면 빠짐
// 목록 아래에서 새 컬렉션을 만들면서 바로 담을 수도 있다.

type MyCollection = { id: number; title: string; hasWork: boolean };

export function CollectionPicker({
  workId,
  loggedIn,
  collections,
}: {
  workId: number;
  loggedIn: boolean;
  collections: MyCollection[];
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  // 서버 저장을 기다리는 동안에도 체크 표시가 바로 바뀌게 한다
  const [list, setOptimistic] = useOptimistic(
    collections,
    (cur: MyCollection[], change: { id: number; hasWork: boolean }) =>
      cur.map((c) => (c.id === change.id ? { ...c, hasWork: change.hasWork } : c)),
  );

  const buttonClass = "rounded border border-white/20 px-3 py-1.5 text-sm";

  if (!loggedIn) {
    return (
      <Link href="/login" className={`inline-block ${buttonClass}`}>
        컬렉션에 담기
      </Link>
    );
  }

  const addedCount = list.filter((c) => c.hasWork).length;

  function toggle(c: MyCollection, checked: boolean) {
    setError(null);
    setMessage(null);
    startTransition(async () => {
      setOptimistic({ id: c.id, hasWork: checked });
      const result = await setWorkInCollection(c.id, workId, checked);
      if (result.error) setError(result.error);
      else setMessage(checked ? `"${c.title}"에 담았어요` : `"${c.title}"에서 뺐어요`);
    });
  }

  function createAndAdd() {
    const title = newTitle.trim();
    setError(null);
    setMessage(null);
    startTransition(async () => {
      const result = await createCollectionWithWork(title, workId);
      if (result.error) {
        setError(result.error);
        return;
      }
      setNewTitle("");
      setMessage(`새 컬렉션 "${title}"을 만들고 담았어요`);
    });
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`${buttonClass} ${addedCount > 0 ? "border-point text-point" : ""}`}
      >
        {addedCount > 0 ? `컬렉션 ${addedCount}곳에 담김` : "컬렉션에 담기"}
      </button>

      {open && (
        <div className="mt-3 rounded border border-white/10 p-3">
          {list.length === 0 ? (
            <p className="text-sm text-white/60">아직 컬렉션이 없어요. 아래에서 새로 만들어 담아요.</p>
          ) : (
            <ul className="divide-y divide-white/10 text-sm">
              {list.map((c) => (
                <li key={c.id}>
                  <label className="flex items-center gap-2 py-2">
                    <input
                      type="checkbox"
                      checked={c.hasWork}
                      onChange={(e) => toggle(c, e.target.checked)}
                      className="accent-[#FBA3DF]"
                    />
                    <span className="flex-1">{c.title}</span>
                    {c.hasWork && <span className="text-xs text-point">담김</span>}
                  </label>
                </li>
              ))}
            </ul>
          )}

          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              createAndAdd();
            }}
          >
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              maxLength={TITLE_MAX}
              placeholder="새 컬렉션 이름"
              aria-label="새 컬렉션 이름"
              className="min-w-0 flex-1 rounded border border-white/20 bg-transparent px-2 py-1.5 text-sm"
            />
            <button
              type="submit"
              disabled={pending || newTitle.trim() === ""}
              className="shrink-0 rounded bg-point px-3 py-1.5 text-sm font-medium text-[#111111] disabled:opacity-50"
            >
              만들고 담기
            </button>
          </form>

          {pending && <p className="mt-2 text-xs text-white/50">저장하는 중…</p>}
          {message && !pending && <p className="mt-2 text-sm text-point">{message}</p>}
          {error && (
            <p role="alert" className="mt-2 text-sm text-red-400">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
