import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { KnowledgeQuizGame } from "@/components/KnowledgeQuizGame";
import { AdSlot } from "@/components/AdSlot";

export const metadata = { title: "사자성어 · 속담 지식 퀴즈 | Game Collection" };

export default function QuizPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <KnowledgeQuizGame />
      <AdSlot slotName="play-quiz-bottom" />
    </div>
  );
}
