"use client";

import { useState, useTransition } from "react";
import { clearCover, saveCover } from "./actions";
import { coverUrlProblem } from "./rules";

type Platform = { id: number; name: string; url: string };

// 작품 한 개의 표지 칸 (S23): 주소 + 어느 연재처 표지인지 + 미리보기 + [저장] [지우기]
export function CoverForm({
  workId,
  platforms,
  savedUrl,
  savedPlatformId,
}: {
  workId: number;
  platforms: Platform[];
  savedUrl: string | null;
  savedPlatformId: number | null;
}) {
  const [url, setUrl] = useState(savedUrl ?? "");
  const [platformId, setPlatformId] = useState(savedPlatformId ?? platforms[0]?.id ?? 0);
  // 미리보기 그림 상태: 주소마다 따로 기억한다
  const [loaded, setLoaded] = useState<Record<string, "ok" | "fail">>({});
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);
  const [pending, startTransition] = useTransition();

  const trimmed = url.trim();
  const problem = trimmed ? coverUrlProblem(trimmed) : null;
  const preview = trimmed && !problem ? trimmed : null;
  const previewState = preview ? loaded[preview] : undefined;
  const changed = trimmed !== (savedUrl ?? "") || platformId !== savedPlatformId;

  return (
    <div className="mt-3 flex gap-3">
      {/* 미리보기: 연재처 주소에서 바로 불러온다 (복사·최적화 안 함, D-10) */}
      <div className="flex h-28 w-21 shrink-0 items-center justify-center overflow-hidden rounded bg-white/10 text-center text-[11px] text-white/50">
        {preview && previewState !== "fail" ? (
          // eslint-disable-next-line @next/next/no-img-element -- 표지는 연재처 주소에서 바로 불러온다 (next/image는 우리 서버에 복사본을 만든다)
          <img
            key={preview}
            src={preview}
            alt="표지 미리보기"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            onLoad={() => setLoaded((m) => ({ ...m, [preview]: "ok" }))}
            onError={() => setLoaded((m) => ({ ...m, [preview]: "fail" }))}
          />
        ) : (
          <span className="px-1">{previewState === "fail" ? "안 보여요" : "표지 없음"}</span>
        )}
      </div>

      <form
        className="min-w-0 flex-1 space-y-2 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          if (problem || !preview) return;
          startTransition(async () => {
            const r = await saveCover(workId, preview, platformId);
            setMessage(r.error ? { text: r.error, error: true } : { text: "저장했어요", error: false });
          });
        }}
      >
        <input
          type="url"
          inputMode="url"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setMessage(null);
          }}
          placeholder="https:// 표지 그림 주소"
          aria-label="표지 주소"
          className="w-full rounded border border-white/20 bg-transparent px-2 py-1.5"
        />
        <select
          value={platformId}
          onChange={(e) => {
            setPlatformId(Number(e.target.value));
            setMessage(null);
          }}
          aria-label="어느 연재처 표지인지"
          className="w-full rounded border border-white/20 bg-[#111111] px-2 py-1.5"
        >
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              표지: {p.name}
            </option>
          ))}
        </select>

        {problem && <p role="alert" className="text-xs text-red-400">{problem}</p>}
        {previewState === "fail" && (
          <p role="alert" className="text-xs text-red-400">이 주소로는 그림이 안 보여요</p>
        )}
        {message && (
          <p role={message.error ? "alert" : "status"} className={`text-xs ${message.error ? "text-red-400" : "text-point"}`}>
            {message.text}
          </p>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={pending || !preview || previewState !== "ok" || !changed}
            className="rounded bg-point px-3 py-1 font-medium text-[#111111] disabled:opacity-40"
          >
            {pending ? "저장 중…" : "저장"}
          </button>
          {savedUrl && (
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (!confirm("이 작품의 표지를 지울까요?")) return;
                startTransition(async () => {
                  const r = await clearCover(workId);
                  if (!r.error) {
                    setUrl("");
                    setMessage({ text: "지웠어요", error: false });
                  } else setMessage({ text: r.error, error: true });
                });
              }}
              className="rounded border border-white/20 px-3 py-1 disabled:opacity-40"
            >
              지우기
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
