import type { MetadataRoute } from "next";

// 휴대폰에서 "홈 화면에 추가"할 때 쓰는 앱 정보 (안드로이드)
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "두루두루",
    short_name: "두루두루",
    description: "웹툰·웹소설 취향 기록·공유",
    start_url: "/",
    display: "standalone",
    background_color: "#111111",
    theme_color: "#111111",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
