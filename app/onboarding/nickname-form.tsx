"use client";

import { useActionState } from "react";
import { saveNickname, type NicknameState } from "./actions";

const initialState: NicknameState = { error: null, nickname: "" };

// 닉네임 입력 칸. 빈칸으로 시작한다 (카카오 이름으로 미리 채우지 않음, D-03).
export function NicknameForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(saveNickname, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="next" value={next} />
      <label htmlFor="nickname" className="text-sm text-white/70">
        닉네임 (2~12자)
      </label>
      <input
        id="nickname"
        name="nickname"
        defaultValue={state.nickname}
        key={state.nickname}
        autoComplete="off"
        className="rounded-lg border border-white/20 bg-transparent px-3 py-3"
      />
      <p role="alert" aria-live="polite" className="min-h-5 text-sm text-point">
        {state.error}
      </p>
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-point px-4 py-3 font-semibold text-[#111111] disabled:opacity-50"
      >
        {pending ? "저장 중…" : "저장"}
      </button>
    </form>
  );
}
