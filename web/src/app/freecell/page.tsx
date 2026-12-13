import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GameEmbed } from "@/components/GameEmbed";
import { AdSlot } from "@/components/AdSlot";

export const metadata = {
  title: "FreeCell 프리셀 솔리테어 무료 웹게임",
};

export default function FreeCellPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <GameEmbed
        title="FreeCell 프리셀 솔리테어"
        src="/games/freecell/index.html"
        minHeight="780px"
        creditName="GitBrent/FreecellJS"
        creditUrl="https://github.com/GitBrent/FreecellJS"
        license="Open Source"
      />
      <AdSlot slotName="play-freecell-bottom" />
    </div>
  );
}
