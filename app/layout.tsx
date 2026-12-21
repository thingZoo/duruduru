import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthStatus } from "./auth-status";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "두루두루",
  description: "웹툰·웹소설 취향 기록·공유",
  appleWebApp: { title: "두루두루" },
};

// 휴대폰 브라우저 위쪽 막대 색을 다크 배경과 맞춘다
export const viewport: Viewport = {
  themeColor: "#111111",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="mx-auto flex w-full max-w-md items-center justify-between border-b border-white/10 px-4 py-3">
          <Link href="/" className="font-semibold text-point">
            두루두루
          </Link>
          {/* 로그인 상태는 쿠키를 읽으므로 Suspense 안에서 따로 불러온다 */}
          <Suspense fallback={<span className="text-sm text-white/40">…</span>}>
            <AuthStatus />
          </Suspense>
        </header>
        {children}
        <footer className="mx-auto w-full max-w-md space-y-2 border-t border-white/10 px-4 py-4 text-xs text-white/50">
          {/* 표지·줄거리는 연재처 것을 불러와 보여 준다 (D-10, S24·S26) */}
          <p>
            작품 정보·표지·줄거리의 권리는 각 권리자와 연재처에 있어요. 권리 침해 신고:{" "}
            <a href="mailto:rimmix@naver.com" className="underline">
              rimmix@naver.com
            </a>
          </p>
          <Link href="/privacy" className="underline">
            개인정보 처리방침
          </Link>
        </footer>
      </body>
    </html>
  );
}
