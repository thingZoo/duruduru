"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { updateRows, updateSerialDays, type TodayAction } from "./actions";
import { WEEK } from "./weekdays";

export type AdminRow = {
  id: number;
  work_id: number;
  serial_days: string[];
  latest_episode_date: string | null;
  on_official_hiatus: boolean;
  hiatus_started_on: string | null;
  title: string;
  kind: string;
  platform: string;
};

type Message = { text: string; isError: boolean } | null;

const ROW_BUTTONS: { action: TodayAction; label: string }[] = [
  { action: "uploaded", label: "오늘 올라옴" },
  { action: "hiatus_start", label: "휴재 시작" },
  { action: "hiatus_end", label: "휴재 끝" },
];

// 한 요일의 연재처 줄 목록 (S17): 체크해서 일괄 올라옴, 줄마다 버튼과 연재 요일 바꾸기
export function AdminList({ rows, today }: { rows: AdminRow[]; today: string }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<Message>(null);

  // 목록에 없는 줄(요일을 바꿔서 빠진 줄)은 선택에서 뺀다
  const ids = rows.map((r) => r.id);
  const chosen = selected.filter((id) => ids.includes(id));
  const allChosen = rows.length > 0 && chosen.length === rows.length;

  function bulkUploaded() {
    startTransition(async () => {
      const result = await updateRows(chosen, "uploaded");
      setMessage(
        result.error
          ? { text: result.error, isError: true }
          : { text: `${chosen.length}줄을 오늘 올라옴으로 고쳤어요`, isError: false },
      );
      if (!result.error) setSelected([]);
    });
  }

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3 rounded border border-white/10 px-3 py-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={allChosen}
            onChange={(e) => setSelected(e.target.checked ? ids : [])}
            className="accent-[#FBA3DF]"
          />
          전체 선택
        </label>
        <button
          type="button"
          disabled={pending || chosen.length === 0}
          onClick={bulkUploaded}
          className="rounded bg-point px-3 py-1 text-xs font-medium text-[#111111] disabled:opacity-40"
        >
          {pending ? "고치는 중…" : `선택한 ${chosen.length}줄 오늘 올라옴`}
        </button>
      </div>
      {message && <MessageText message={message} />}

      <ul className="mt-2 divide-y divide-white/10">
        {rows.map((r) => (
          <AdminRowItem
            key={r.id}
            row={r}
            today={today}
            checked={chosen.includes(r.id)}
            onCheck={(on) =>
              setSelected((prev) => (on ? [...prev, r.id] : prev.filter((id) => id !== r.id)))
            }
          />
        ))}
      </ul>
    </div>
  );
}

function AdminRowItem({
  row,
  today,
  checked,
  onCheck,
}: {
  row: AdminRow;
  today: string;
  checked: boolean;
  onCheck: (on: boolean) => void;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<Message>(null);
  const [days, setDays] = useState<string[]>(row.serial_days);
  const daysChanged = days.join() !== WEEK.filter((d) => row.serial_days.includes(d)).join();

  function run(label: string, task: () => Promise<{ error: string | null }>) {
    startTransition(async () => {
      const result = await task();
      setMessage(
        result.error ? { text: result.error, isError: true } : { text: `고쳤어요 (${label})`, isError: false },
      );
    });
  }

  return (
    <li className="py-4 text-sm">
      <div className="flex items-start gap-2">
        <input
          type="checkbox"
          aria-label={`${row.title} ${row.platform} 선택`}
          checked={checked}
          onChange={(e) => onCheck(e.target.checked)}
          className="mt-1 accent-[#FBA3DF]"
        />
        <div className="flex-1">
          <Link href={`/works/${row.work_id}`} className="font-medium">
            {row.title} <span className="text-white/50">({row.kind})</span>
          </Link>
          <p className="mt-1 text-white/70">
            {row.platform} · 최신화 {row.latest_episode_date ?? "없음"}
            {row.latest_episode_date === today && " (오늘)"} ·{" "}
            {row.on_official_hiatus
              ? `휴재 중 (${row.hiatus_started_on ?? "시작일 없음"}부터)`
              : "연재 중"}
          </p>

          <div className="mt-2 flex flex-wrap gap-2">
            {ROW_BUTTONS.map((b) => (
              <button
                key={b.action}
                type="button"
                disabled={pending}
                onClick={() => run(b.label, () => updateRows([row.id], b.action))}
                className="rounded border border-white/20 px-2.5 py-1 text-xs disabled:opacity-50"
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="연재 요일">
            <span className="mr-1 text-xs text-white/50">연재 요일</span>
            {WEEK.map((d) => {
              const on = days.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setDays((prev) => (on ? prev.filter((x) => x !== d) : [...prev, d]))}
                  className={`h-7 w-7 rounded-full border text-xs ${
                    on ? "border-point bg-point font-medium text-[#111111]" : "border-white/20 text-white/70"
                  }`}
                >
                  {d}
                </button>
              );
            })}
            <button
              type="button"
              disabled={pending || !daysChanged}
              onClick={() => run("연재 요일", () => updateSerialDays(row.id, days))}
              className="ml-1 rounded border border-white/20 px-2.5 py-1 text-xs disabled:opacity-40"
            >
              요일 저장
            </button>
          </div>

          {message && <MessageText message={message} />}
        </div>
      </div>
    </li>
  );
}

function MessageText({ message }: { message: NonNullable<Message> }) {
  return (
    <p
      role={message.isError ? "alert" : "status"}
      className={`mt-1 text-xs ${message.isError ? "text-red-400" : "text-point"}`}
    >
      {message.text}
    </p>
  );
}
