"use client";

import { useOptimistic, useState, useTransition } from "react";
import { deleteCollection, setWorkInCollection } from "../../actions";

// 전체 작품 목록에 체크 상자로 담기·빼기 (S10). 누르면 바로 저장된다.
export function WorkCheckboxes({
  collectionId,
  works,
  addedIds,
}: {
  collectionId: number;
  works: { id: number; title: string; kind: string }[];
  addedIds: number[];
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // 서버 저장을 기다리는 동안에도 체크 표시가 바로 바뀌게 한다
  const [checkedIds, setChecked] = useOptimistic(
    addedIds,
    (ids: number[], change: { id: number; checked: boolean }) =>
      change.checked ? [...ids, change.id] : ids.filter((id) => id !== change.id),
  );

  function toggle(workId: number, checked: boolean) {
    startTransition(async () => {
      setChecked({ id: workId, checked });
      const result = await setWorkInCollection(collectionId, workId, checked);
      setError(result.error);
    });
  }

  return (
    <div>
      <ul className="divide-y divide-white/10 text-sm">
        {works.map((w) => (
          <li key={w.id}>
            <label className="flex items-center gap-2 py-2">
              <input
                type="checkbox"
                checked={checkedIds.includes(w.id)}
                onChange={(e) => toggle(w.id, e.target.checked)}
                className="accent-[#FBA3DF]"
              />
              {w.title} <span className="text-white/50">({w.kind})</span>
            </label>
          </li>
        ))}
      </ul>
      {pending && <p className="mt-2 text-xs text-white/50">저장하는 중…</p>}
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

// [컬렉션 지우기]: 한 번 더 물어보고 지운다
export function DeleteCollectionButton({ collectionId }: { collectionId: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm("이 컬렉션을 지울까요? 되돌릴 수 없어요.")) return;
          startTransition(async () => {
            const result = await deleteCollection(collectionId);
            if (result?.error) setError(result.error);
          });
        }}
        className="rounded border border-red-400/60 px-3 py-1.5 text-sm text-red-400"
      >
        컬렉션 지우기
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
