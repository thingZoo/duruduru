"use client";

import { useState, useTransition } from "react";
import { recordShare, setCollectionPublic } from "../../actions";

// 공개·비공개 바꾸기 + [공유] (S13, D-16)
// - 비공개에서 [공유]: "공개로 바꿀까요?" → [바꾸고 공유] / [취소]
// - 작품 0개면 [공유]가 눌리지 않는다
// - 휴대폰: 기본 공유 창 / PC: 링크 복사 + "링크를 복사했어요"
export function ShareControls({
  collectionId,
  shortCode,
  title,
  isPublic,
  workCount,
}: {
  collectionId: number;
  shortCode: string;
  title: string;
  isPublic: boolean;
  workCount: number;
}) {
  const [pending, startTransition] = useTransition();
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canShare = workCount > 0;

  function toggleVisibility() {
    setMessage(null);
    startTransition(async () => {
      const result = await setCollectionPublic(collectionId, !isPublic);
      setError(result.error);
    });
  }

  // 공유 창 띄우기 또는 링크 복사. 버튼을 누른 그 순간에 바로 해야 브라우저가 허락한다.
  async function shareLink() {
    const url = `${window.location.origin}/c/${shortCode}`;
    void recordShare(collectionId);
    const isPhone = window.matchMedia("(pointer: coarse)").matches;
    if (isPhone && navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // 공유 창을 그냥 닫은 경우. 따로 안내하지 않는다.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage(`링크를 복사했어요: ${url}`);
    } catch {
      setMessage(`이 링크를 복사해 주세요: ${url}`);
    }
  }

  function onShareClick() {
    setError(null);
    setMessage(null);
    if (!isPublic) {
      setAsking(true);
      return;
    }
    void shareLink();
  }

  function makePublicAndShare() {
    setAsking(false);
    // 공유 창(복사)은 누른 순간에 열고, 공개로 바꾸기는 함께 진행한다
    void shareLink();
    startTransition(async () => {
      const result = await setCollectionPublic(collectionId, true);
      if (result.error) {
        setMessage(null);
        setError(result.error);
      }
    });
  }

  return (
    <div className="space-y-3 text-sm">
      <div className="flex items-center gap-3">
        <span>지금: {isPublic ? "공개" : "비공개"}</span>
        <button
          type="button"
          disabled={pending || (!isPublic && !canShare)}
          onClick={toggleVisibility}
          className="rounded border border-white/20 px-3 py-1.5 disabled:opacity-40"
        >
          {isPublic ? "비공개로 바꾸기" : "공개로 바꾸기"}
        </button>
        <button
          type="button"
          disabled={pending || !canShare}
          onClick={onShareClick}
          className="rounded bg-point px-4 py-1.5 font-medium text-[#111111] disabled:opacity-40"
        >
          공유
        </button>
      </div>

      {!canShare && <p className="text-white/60">작품을 1개 이상 담아야 공유할 수 있어요</p>}

      {asking && (
        <div className="rounded border border-white/20 p-3">
          <p className="mb-3">공개로 바꿀까요? 링크를 받은 사람 누구나 볼 수 있게 돼요.</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={makePublicAndShare}
              className="rounded bg-point px-3 py-1.5 font-medium text-[#111111]"
            >
              바꾸고 공유
            </button>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className="rounded border border-white/20 px-3 py-1.5"
            >
              취소
            </button>
          </div>
        </div>
      )}

      {message && <p className="break-all text-white/80">{message}</p>}
      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
