import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SudokuGame } from "@/components/SudokuGame";
import { AdSlot } from "@/components/AdSlot";

export const metadata = { title: "스도쿠 (Sudoku) 무료 웹게임 | Game Collection" };

export default function SudokuPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        전체 게임 목록
      </Link>
      <SudokuGame />
      <AdSlot slotName="play-sudoku-bottom" />
    </div>
  );
}
