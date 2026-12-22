"use client";

import { useEffect, useRef, useState } from "react";

// 작품 표지 (S24). 연재처가 올려 둔 표지 주소에서 독자 브라우저가 바로 불러온다 (D-10).
// - next/image는 쓰지 않는다: 우리 서버에 크기를 줄인 복사본이 생기기 때문.
// - referrerPolicy="no-referrer": 연재처가 다른 사이트에서 불러오는 것을 막지 않도록 어디서 왔는지 알리지 않는다 (가정).
// - 표지가 없거나 안 불러와지면 회색 상자에 제목 첫 글자를 보여 준다 (가정, 모양은 디자인에서 정한다).
const SIZES = {
  xs: "w-8 text-xs", // 내 서재 [컬렉션] 탭에서 겹쳐 보이는 표지 (S25)
  sm: "w-12 text-base", // 검색 결과 줄
  lg: "w-40 text-4xl", // 작품 페이지 위쪽
};

export function WorkCover({
  url,
  title,
  size,
  source,
}: {
  url: string | null;
  title: string;
  size: keyof typeof SIZES;
  source?: string | null; // "표지: 카카오페이지" 출처. 그림이 보일 때만 적는다
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const failed = url !== null && failedUrl === url;

  // 화면이 준비되기 전에 이미 실패한 그림은 onError가 안 불리므로 한 번 더 확인한다
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailedUrl(url);
  }, [url]);

  const box = `${SIZES[size]} aspect-[3/4] shrink-0 overflow-hidden rounded bg-white/10`;

  if (!url || failed) {
    return (
      <div
        role="img"
        aria-label={`${title} 표지 없음`}
        className={`${box} flex items-center justify-center font-semibold text-white/40`}
      >
        {Array.from(title.trim())[0] ?? "?"}
      </div>
    );
  }

  return (
    <div className="shrink-0">
      <div className={box}>
        {/* eslint-disable-next-line @next/next/no-img-element -- 표지는 연재처 주소에서 바로 불러온다 (next/image는 우리 서버에 복사본을 만든다) */}
        <img
          ref={ref}
          src={url}
          alt={`${title} 표지`}
          referrerPolicy="no-referrer"
          loading={size === "sm" ? "lazy" : "eager"}
          onError={() => setFailedUrl(url)}
          className="h-full w-full object-cover"
        />
      </div>
      {source && <p className="mt-1 text-xs text-white/40">표지: {source}</p>}
    </div>
  );
}
