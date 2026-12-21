"use client";

import { useEffect, useRef, useState } from "react";

// 줄거리 (S26): 처음엔 3줄까지만 보이고 [더보기]로 펼치고 [접기]로 다시 접는다.
// 3줄 안에 다 들어가면 버튼을 보여 주지 않는다.
export function Synopsis({ text, source }: { text: string; source: string | null }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => {
      // 접힌 상태에서만 잴 수 있다 (펼치면 넘치는 부분이 없어지므로)
      if (!open) setLong(el.scrollHeight > el.clientHeight + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [open, text]);

  return (
    <div>
      <p
        ref={ref}
        id="synopsis-text"
        className={`text-sm leading-6 whitespace-pre-line text-white/80 ${open ? "" : "line-clamp-3"}`}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="synopsis-text"
          className="mt-1 text-sm text-point"
        >
          {open ? "접기" : "더보기"}
        </button>
      )}
      {source && <p className="mt-1 text-xs text-white/40">줄거리: {source}</p>}
    </div>
  );
}
