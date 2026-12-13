import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ReactionGame } from "@/components/ReactionGame";
import { AdSlot } from "@/components/AdSlot";

export const metadata = { title: "반응속도 & 숫자 기억력 테스트 무료 웹게임" };

export default function ReactionPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <ReactionGame />
      <AdSlot slotName="play-reaction-bottom" />
    </div>
  );
}
