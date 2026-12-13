"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveReview } from "./actions";
import { REVIEW_MAX, type ReviewState } from "./statuses";

type MyReview = { body: string; is_public: boolean; has_spoiler: boolean };

// 내 한 줄 평 (S9). 작품 페이지에서 나에게만 보인다. 다른 독자들의 한 줄 평 모음은 없다 (D-15).
export function ReviewForm({
  workId,
  loggedIn,
  mine,
}: {
  workId: number;
  loggedIn: boolean;
  mine: MyReview | null;
}) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState<ReviewState, FormData>(
    async (prev, formData) => {
      const result = await saveReview(prev, formData);
      if (!result.error) setEditing(false); // 저장되면 글 칸을 닫는다
      return result;
    },
    {
      error: null,
      body: mine?.body ?? "",
      isPublic: mine?.is_public ?? true,
      hasSpoiler: mine?.has_spoiler ?? false,
    },
  );

  // 로그인 안 함: 누르면 로그인 화면으로
  if (!loggedIn) {
    return (
      <Link href="/login" className="inline-block rounded border border-white/20 px-3 py-1.5 text-sm">
        한 줄 평 쓰기
      </Link>
    );
  }

  if (!editing) {
    return mine ? (
      <div className="text-sm">
        <p className="whitespace-pre-wrap break-words text-white/90">{mine.body}</p>
        <p className="mt-2 flex gap-2 text-xs">
          <span className="rounded border border-white/20 px-2 py-0.5">
            {mine.is_public ? "공개" : "비공개"}
          </span>
          {mine.has_spoiler && (
            <span className="rounded border border-point px-2 py-0.5 text-point">스포일러 포함</span>
          )}
        </p>
        <button type="button" onClick={() => setEditing(true)} className="mt-3 text-point">
          고치기
        </button>
      </div>
    ) : (
      <div className="text-sm">
        <p className="mb-3 text-white/60">아직 한 줄 평을 쓰지 않았어요</p>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="rounded border border-white/20 px-3 py-1.5"
        >
          한 줄 평 쓰기
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-3 text-sm">
      <input type="hidden" name="workId" value={workId} />
      <BodyField defaultValue={state.body} />

      <fieldset className="flex gap-4">
        <legend className="sr-only">공개 범위</legend>
        <label className="flex items-center gap-1.5">
          <input type="radio" name="visibility" value="public" defaultChecked={state.isPublic} className="accent-[#FBA3DF]" />
          공개
        </label>
        <label className="flex items-center gap-1.5">
          <input type="radio" name="visibility" value="private" defaultChecked={!state.isPublic} className="accent-[#FBA3DF]" />
          비공개
        </label>
      </fieldset>

      <label className="flex items-center gap-1.5">
        <input type="checkbox" name="hasSpoiler" defaultChecked={state.hasSpoiler} className="accent-[#FBA3DF]" />
        스포일러 포함
      </label>

      {state.error && (
        <p role="alert" className="text-red-400">
          {state.error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-point px-4 py-1.5 font-medium text-[#111111]"
        >
          저장
        </button>
        <button type="button" onClick={() => setEditing(false)} className="rounded border border-white/20 px-4 py-1.5">
          취소
        </button>
      </div>
    </form>
  );
}

// 글 칸 + 글자 수 표시 (200자를 넘으면 빨간색)
function BodyField({ defaultValue }: { defaultValue: string }) {
  const [length, setLength] = useState(Array.from(defaultValue).length);
  return (
    <div>
      <textarea
        name="body"
        rows={3}
        defaultValue={defaultValue}
        onChange={(e) => setLength(Array.from(e.target.value.trim()).length)}
        aria-label="한 줄 평"
        placeholder="이 작품 어땠나요?"
        className="w-full rounded border border-white/20 bg-transparent px-3 py-2"
      />
      <p className={`text-right text-xs ${length > REVIEW_MAX ? "text-red-400" : "text-white/50"}`}>
        {length}/{REVIEW_MAX}
      </p>
    </div>
  );
}
