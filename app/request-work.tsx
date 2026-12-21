"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { sendWorkRequest } from "./request-actions";
import { REQUEST_TITLE_MAX, type RequestState } from "./request-rules";

// 검색 결과가 없을 때 [작품 추가 요청] (S4, D-13).
// 로그인 안 했으면 로그인 화면으로, 했으면 제목(필수)·연재처(선택)를 넣고 [보내기].
export function RequestWork({
  query,
  loggedIn,
  platforms,
}: {
  query: string;
  loggedIn: boolean;
  platforms: { id: number; name: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<RequestState, FormData>(sendWorkRequest, {
    error: null,
    sent: false,
    title: query,
  });

  const buttonClass = "rounded bg-point px-4 py-2 text-sm font-medium text-[#111111]";

  if (!loggedIn) {
    return (
      <Link href="/login" className={`inline-block ${buttonClass}`}>
        작품 추가 요청
      </Link>
    );
  }
  if (state.sent) {
    return (
      <p role="status" className="text-sm text-point">
        요청을 보냈어요. 운영자가 확인하고 작품을 추가해요.
      </p>
    );
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={buttonClass}>
        작품 추가 요청
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-3 rounded border border-white/10 p-4 text-left text-sm">
      <label className="block">
        <span className="mb-1 block text-white/70">작품 제목 (필수)</span>
        <input
          name="title"
          defaultValue={state.title}
          required
          maxLength={REQUEST_TITLE_MAX}
          className="w-full rounded border border-white/20 bg-transparent px-3 py-2"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-white/70">연재처 (선택)</span>
        <select
          name="platformId"
          defaultValue=""
          className="w-full rounded border border-white/20 bg-[#111111] px-3 py-2"
        >
          <option value="">모르겠어요 / 고르지 않음</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      {state.error && (
        <p role="alert" className="text-red-400">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${buttonClass} disabled:opacity-50`}>
        {pending ? "보내는 중…" : "보내기"}
      </button>
    </form>
  );
}
