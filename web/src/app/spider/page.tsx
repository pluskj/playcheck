import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SpiderGame } from "@/components/SpiderGame";
import { AdSlot } from "@/components/AdSlot";

export const metadata = {
  title: "Spider 스파이더 솔리테어 무료 웹게임 | Game Collection",
};

export default function SpiderPage() {
  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <SpiderGame />
      <AdSlot slotName="play-spider-bottom" />
    </div>
  );
}
