import type { Metadata } from "next";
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
  title: "나만의 MVP",
  description: "허들링 클럽 MVP 스타터 템플릿",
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
      </body>
    </html>
  );
}
