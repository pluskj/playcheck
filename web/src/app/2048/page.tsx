import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Game2048 } from "@/components/Game2048";
import { AdSlot } from "@/components/AdSlot";

export const metadata = { title: "2048 숫자 합치기 퍼즐 무료 웹게임" };

export default function Page2048() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <Game2048 />
      <AdSlot slotName="play-2048-bottom" />
    </div>
  );
}
