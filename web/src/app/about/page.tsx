import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = { title: "서비스 소개" };

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        홈으로
      </Link>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4 text-sm text-slate-300">
        <h1 className="text-2xl font-bold text-white">Solitaire Collection 소개</h1>
        <p>
          Klondike, Spider, FreeCell, Pyramid, TriPeaks 5종 클래식 솔리테어를 설치나 로그인 없이
          웹 브라우저에서 무료로 플레이할 수 있는 서비스입니다.
        </p>
      </div>
    </article>
  );
}
