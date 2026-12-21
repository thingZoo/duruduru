"use client";

import { useActionState } from "react";
import { changeNickname } from "./actions";
import { NICKNAME_MAX, NICKNAME_MIN, type NicknameEditState } from "./rules";

// 닉네임 바꾸기 입력 칸 (S21). S2와 같은 칸, 지금 닉네임이 미리 들어가 있다.
export function NicknameEditForm({ current }: { current: string }) {
  const [state, formAction, pending] = useActionState<NicknameEditState, FormData>(changeNickname, {
    error: null,
    nickname: current,
  });

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <label htmlFor="nickname" className="text-sm text-white/70">
        닉네임 ({NICKNAME_MIN}~{NICKNAME_MAX}자)
      </label>
      <input
        id="nickname"
        name="nickname"
        defaultValue={state.nickname}
        key={state.nickname}
        autoComplete="off"
        className="rounded-lg border border-white/20 bg-transparent px-3 py-3"
      />
      <p role={state.error ? "alert" : "status"} aria-live="polite" className="min-h-5 text-sm text-point">
        {state.error ?? (state.saved ? "닉네임을 바꿨어요" : "")}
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
