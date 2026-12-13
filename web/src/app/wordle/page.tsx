import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { WordleKrGame } from "@/components/WordleKrGame";
import { AdSlot } from "@/components/AdSlot";

export const metadata = { title: "한국어 단어 퀴즈 (Wordle KR) 무료 웹게임" };

export default function WordlePage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <WordleKrGame />
      <AdSlot slotName="play-wordle-bottom" />
    </div>
  );
}
