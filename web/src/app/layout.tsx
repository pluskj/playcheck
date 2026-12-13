import type { Metadata } from "next";
import Link from "next/link";
import { Spade } from "lucide-react";
import { CURRENT_YEAR, SITE_URL } from "@/lib/cards";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `솔리테어 컬렉션 — ${CURRENT_YEAR} 클론다이크·스파이더·프리셀·피라미드·트라이픽스 무료 웹게임`,
    template: "%s | 솔리테어 컬렉션",
  },
  description:
    "설치나 로그인 없이 바로 즐기는 Microsoft Solitaire 스타일 5종 카드게임! 클론다이크, 스파이더, 프리셀, 피라미드, 트라이픽스를 무료로 플레이하세요.",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "솔리테어 컬렉션",
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ||
      "2XiZVIMaTlvqy2yl8ekmTR9_Ja0qOdhzS90-oYXXeqA",
    other: process.env.NEXT_PUBLIC_NAVER_VERIFICATION
      ? { "naver-site-verification": process.env.NEXT_PUBLIC_NAVER_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const adsenseId =
    process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-5710532873615835";

  return (
    <html lang="ko">
      <head>
        {adsenseId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="min-h-screen flex flex-col bg-[#0b1324] text-slate-100">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1324]/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                <Spade className="h-5 w-5" />
              </span>
              <span className="text-lg">Solitaire Collection</span>
            </Link>
            <nav className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Link href="/spider/" className="rounded-md px-2.5 py-1.5 hover:bg-white/10 hover:text-white">스파이더</Link>
              <Link href="/freecell/" className="rounded-md px-2.5 py-1.5 hover:bg-white/10 hover:text-white">프리셀</Link>
              <Link href="/jewel/" className="rounded-md px-2.5 py-1.5 hover:bg-white/10 hover:text-white">쥬얼리2</Link>
              <Link href="/2048/" className="rounded-md px-2.5 py-1.5 hover:bg-white/10 hover:text-white">2048</Link>
              <Link href="/wordle/" className="rounded-md px-2.5 py-1.5 hover:bg-white/10 hover:text-white">단어퀴즈</Link>
              <Link href="/reaction/" className="rounded-md px-2.5 py-1.5 hover:bg-white/10 hover:text-white">반응속도</Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-12 border-t border-white/10 bg-[#080e1c] py-8 text-xs text-slate-400">
          <div className="mx-auto max-w-6xl px-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <span>© {CURRENT_YEAR} Solitaire Collection (play.mpluskj.com)</span>
            <div className="flex gap-4">
              <Link href="/about/" className="hover:text-white">서비스 소개</Link>
              <Link href="/privacy/" className="hover:text-white">개인정보처리방침</Link>
              <Link href="/sitemap.xml" className="hover:text-white">사이트맵</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
