import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GameEmbed } from "@/components/GameEmbed";
import { AdSlot } from "@/components/AdSlot";

export const metadata = {
  title: "Spider 스파이더 솔리테어 무료 웹게임",
};

export default function SpiderPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <GameEmbed
        title="Spider 스파이더 솔리테어"
        src="/games/spider/index.html"
        minHeight="780px"
        creditName="EllGree/spider-cards"
        creditUrl="https://github.com/EllGree/spider-cards"
        license="MIT License"
      />
      <AdSlot slotName="play-spider-bottom" />
    </div>
  );
}
