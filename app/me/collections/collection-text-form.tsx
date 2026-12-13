"use client";

import { useActionState } from "react";
import { createCollection, updateCollection } from "./actions";
import { DESCRIPTION_MAX, TITLE_MAX, type CollectionFormState } from "./rules";

// 제목(필수, 30자) + 소개 한 줄(선택, 100자). 새로 만들 때와 고칠 때 함께 쓴다 (S10)
export function CollectionTextForm({
  collectionId,
  title = "",
  description = "",
}: {
  collectionId?: number;
  title?: string;
  description?: string;
}) {
  const isNew = collectionId === undefined;
  const [state, action, pending] = useActionState<CollectionFormState, FormData>(
    isNew ? createCollection : updateCollection,
    { error: null, title, description },
  );

  return (
    <form action={action} className="space-y-3 text-sm">
      {!isNew && <input type="hidden" name="collectionId" value={collectionId} />}
      <label className="block">
        <span className="mb-1 block text-white/80">제목 (필수, {TITLE_MAX}자까지)</span>
        <input
          name="title"
          defaultValue={state.title}
          placeholder="예: 로판 입문"
          className="w-full rounded border border-white/20 bg-transparent px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-white/80">소개 한 줄 (선택, {DESCRIPTION_MAX}자까지)</span>
        <input
          name="description"
          defaultValue={state.description}
          className="w-full rounded border border-white/20 bg-transparent px-3 py-2"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-red-400">
          {state.error}
        </p>
      )}
      {state.saved && !state.error && <p className="text-white/60">저장했어요</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-point px-4 py-1.5 font-medium text-[#111111]"
      >
        {isNew ? "만들기" : "저장"}
      </button>
    </form>
  );
}
