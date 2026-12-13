import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FreeCellGame } from "@/components/FreeCellGame";
import { AdSlot } from "@/components/AdSlot";

export const metadata = {
  title: "FreeCell 프리셀 솔리테어 무료 웹게임",
};

export default function FreeCellPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 솔리테어 목록
      </Link>
      <FreeCellGame />
      <AdSlot slotName="play-freecell-bottom" />
    </div>
  );
}
