import type { Metadata } from "next";
import Link from "next/link";
import { Spade } from "lucide-react";
import { CURRENT_YEAR, SITE_URL } from "@/lib/cards";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Game Collection — ${CURRENT_YEAR} 스파이더·프리셀·쥬얼리2·2048 무료 웹게임`,
    template: "%s | Game Collection",
  },
  description:
    "설치나 로그인 없이 PC·모바일 브라우저에서 바로 즐기는 Game Collection! 스파이더, 프리셀, 쥬얼리2, 2048, 단어퀴즈, 반응속도 테스트를 무료로 플레이하세요.",
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "Game Collection",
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
    <html lang="ko" style={{ colorScheme: "dark" }}>
      <head>
        <meta name="color-scheme" content="dark" />
        <meta name="supported-color-schemes" content="dark" />
        {adsenseId && (
          <script
            async
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseId}`}
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="min-h-screen flex flex-col overflow-x-hidden bg-[#0b1324] text-slate-100 antialiased">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1324]/90 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex shrink-0 items-center gap-2 font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-blue-900/40">
                <Spade className="h-4.5 w-4.5" />
              </span>
              <span className="text-base sm:text-lg tracking-tight">Game Collection</span>
            </Link>
            <nav className="flex items-center gap-1 overflow-x-auto text-xs font-semibold text-slate-300 no-scrollbar">
              <Link href="/spider/" className="shrink-0 rounded-lg px-2.5 py-1.5 hover:bg-white/10 hover:text-white transition">스파이더</Link>
              <Link href="/freecell/" className="shrink-0 rounded-lg px-2.5 py-1.5 hover:bg-white/10 hover:text-white transition">프리셀</Link>
              <Link href="/jewel/" className="shrink-0 rounded-lg px-2.5 py-1.5 hover:bg-white/10 hover:text-white transition">쥬얼리2</Link>
              <Link href="/sudoku/" className="shrink-0 rounded-lg px-2.5 py-1.5 hover:bg-white/10 hover:text-white transition">스도쿠</Link>
              <Link href="/spot/" className="hidden md:inline-block shrink-0 rounded-lg px-2.5 py-1.5 hover:bg-white/10 hover:text-white transition">틀린그림</Link>
              <Link href="/quiz/" className="hidden md:inline-block shrink-0 rounded-lg px-2.5 py-1.5 hover:bg-white/10 hover:text-white transition">속담·사자성어</Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-12 border-t border-white/10 bg-[#080e1c] py-8 text-xs text-slate-400">
          <div className="mx-auto max-w-6xl px-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <span>© {CURRENT_YEAR} Game Collection (play.mpluskj.com)</span>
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
