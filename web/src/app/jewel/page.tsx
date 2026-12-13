import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GameEmbed } from "@/components/GameEmbed";
import { AdSlot } from "@/components/AdSlot";

export const metadata = { title: "Jewel 2 쥬얼리 보석 매치3 무료 웹게임" };

export default function JewelPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <GameEmbed
        title="Jewel 2 보석 매치3"
        src="/games/jewel/index.html"
        minHeight="720px"
        creditName="remarkablegames/match3"
        creditUrl="https://github.com/remarkablegames/match3"
        license="MIT License"
      />
      <AdSlot slotName="play-jewel-bottom" />
    </div>
  );
}
