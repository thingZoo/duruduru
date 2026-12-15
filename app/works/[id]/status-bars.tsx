"use client";

import { useEffect, useRef, useState } from "react";

// 상태별 인원수 세로 막대 (S8)
// 막대 크기는 모두 같고, 안의 분홍 채움 높이만 인원수에 따라 바뀐다 (가장 많은 상태가 꽉 참).
// 가장 많은 상태는 숫자와 이름을 분홍으로 강조한다.
// 하차 막대는 하차 구간 데이터가 있을 때만, 마우스를 올리거나 누르면 말풍선으로 구간을 보여 준다.

export type Bar = { label: string; n: number };

export function StatusBars({ bars, dropPhase }: { bars: Bar[]; dropPhase: string | null }) {
  const [open, setOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  // 말풍선이 열려 있을 때 하차 막대 바깥을 누르면 닫는다
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!dropRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  const max = Math.max(...bars.map((b) => b.n));

  return (
    <ul className="flex justify-around px-2" aria-label="상태별 인원수">
      {bars.map((b) => {
        const top = max > 0 && b.n === max;
        const color = top ? "text-point" : "text-white/50";
        const fill = max > 0 ? (b.n / max) * 100 : 0;
        const track = (
          <div className="relative h-24 w-10 overflow-hidden rounded-xl bg-white/10">
            <div className="absolute inset-x-0 bottom-0 bg-point" style={{ height: `${fill}%` }} />
          </div>
        );
        const isDrop = b.label === "하차" && dropPhase != null;

        return (
          <li key={b.label} className="flex flex-col items-center">
            <span className={`mb-1.5 text-xs ${color}`}>{b.n}</span>
            {isDrop ? (
              <div
                ref={dropRef}
                className="relative"
                // 휴대폰 터치는 hover 없이 누를 때만 열고 닫는다 (터치에서 hover와 click이 겹쳐 바로 닫히는 걸 막음)
                onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  aria-label={`하차 ${b.n}명, 하차 구간 보기`}
                  onClick={() => setOpen((v) => !v)}
                  className="block cursor-pointer rounded-xl"
                >
                  {track}
                </button>
                {open && (
                  <>
                    {/* 위쪽 꼬리: 막대 가운데를 가리킨다 */}
                    <span className="absolute top-[40%] left-1/2 z-20 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border-t border-l border-black/10 bg-white" />
                    {/* 좁은 화면에서는 오른쪽 끝을 막대에 맞춰 화면 밖으로 안 나가게, 넓으면 가운데 */}
                    <div
                      role="tooltip"
                      onClick={() => setOpen(false)}
                      className="absolute top-[40%] right-0 z-10 w-max rounded-2xl border border-black/10 bg-white px-4 py-2 text-center text-sm leading-snug text-[#111111] shadow sm:right-auto sm:left-1/2 sm:-translate-x-1/2"
                    >
                      주로 <span className="font-semibold text-[#d6339b]">{dropPhase}</span>에서
                      <br />
                      하차 했어요
                    </div>
                  </>
                )}
              </div>
            ) : (
              track
            )}
            <span className={`mt-1.5 text-sm ${color}`}>{b.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
