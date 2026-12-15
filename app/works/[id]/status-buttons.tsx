"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveReadingStatus } from "./actions";
import { STATUSES, statusLabel, type StatusState } from "./statuses";

const buttonBase = "rounded border px-3 py-1.5 text-sm";
const selected = "border-point bg-point font-medium text-[#111111]";
const normal = "border-white/20";

// 상태 버튼 4개 (S7)
// [볼거에요]·[보는 중]·[봤어요]: 누르면 바로 저장 / [하차]: 회차 칸(선택)과 [저장]이 나온다
export function StatusButtons({
  workId,
  loggedIn,
  current,
}: {
  workId: number;
  loggedIn: boolean;
  current: { status: string; dropped_episode: number | null } | null;
}) {
  const [state, action, pending] = useActionState<StatusState, FormData>(saveReadingStatus, {
    error: null,
  });
  const [droppingOpen, setDroppingOpen] = useState(false);

  // 로그인 안 함: 버튼을 누르면 로그인 화면으로
  if (!loggedIn) {
    return (
      <div className="flex flex-wrap gap-2">
        {STATUSES.map((s) => (
          <Link key={s} href="/login" className={`${buttonBase} ${normal}`}>
            {statusLabel(s)}
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm text-white/80">
        {current
          ? `내 상태: ${statusLabel(current.status)}${current.dropped_episode ? ` · ${current.dropped_episode}화` : ""}`
          : "아직 기록이 없어요"}
      </p>

      <div className="flex flex-wrap gap-2">
        {STATUSES.filter((s) => s !== "하차").map((s) => (
          <form key={s} action={action}>
            <input type="hidden" name="workId" value={workId} />
            <input type="hidden" name="status" value={s} />
            <button
              type="submit"
              disabled={pending}
              onClick={() => setDroppingOpen(false)}
              className={`${buttonBase} ${current?.status === s ? selected : normal}`}
            >
              {statusLabel(s)}
            </button>
          </form>
        ))}
        <button
          type="button"
          disabled={pending}
          onClick={() => setDroppingOpen((open) => !open)}
          className={`${buttonBase} ${current?.status === "하차" || droppingOpen ? selected : normal}`}
        >
          하차
        </button>
      </div>

      {droppingOpen && (
        <form action={action} className="mt-3 flex items-center gap-2">
          <input type="hidden" name="workId" value={workId} />
          <input type="hidden" name="status" value="하차" />
          <input
            name="droppedEpisode"
            inputMode="numeric"
            placeholder="몇 화에서? (선택)"
            aria-label="하차한 회차"
            defaultValue={current?.dropped_episode ?? ""}
            className="w-36 rounded border border-white/20 bg-transparent px-3 py-1.5 text-sm"
          />
          <button
            type="submit"
            disabled={pending}
            className="rounded bg-point px-4 py-1.5 text-sm font-medium text-[#111111]"
          >
            저장
          </button>
        </form>
      )}

      {state.error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
    </div>
  );
}
