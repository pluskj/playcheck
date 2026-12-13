"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Sparkles, Trophy } from "lucide-react";

const SIZE = 8;
const GEMS = [
  { id: 0, icon: "💎", bg: "from-sky-400 to-blue-600", ring: "ring-sky-300" },
  { id: 1, icon: "♦️", bg: "from-rose-400 to-red-600", ring: "ring-rose-300" },
  { id: 2, icon: "✳️", bg: "from-emerald-400 to-green-600", ring: "ring-emerald-300" },
  { id: 3, icon: "🔶", bg: "from-amber-300 to-orange-500", ring: "ring-amber-200" },
  { id: 4, icon: "🔮", bg: "from-purple-400 to-violet-700", ring: "ring-purple-300" },
  { id: 5, icon: "⭐", bg: "from-yellow-300 to-amber-500", ring: "ring-yellow-200" },
];

function findMatches(board: number[][]): Set<string> {
  const matched = new Set<string>();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE - 2; c++) {
      const v = board[r][c];
      if (v >= 0 && v === board[r][c + 1] && v === board[r][c + 2]) {
        matched.add(`${r},${c}`);
        matched.add(`${r},${c + 1}`);
        matched.add(`${r},${c + 2}`);
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    for (let r = 0; r < SIZE - 2; r++) {
      const v = board[r][c];
      if (v >= 0 && v === board[r + 1][c] && v === board[r + 2][c]) {
        matched.add(`${r},${c}`);
        matched.add(`${r + 1},${c}`);
        matched.add(`${r + 2},${c}`);
      }
    }
  }
  return matched;
}

function createInitialBoard(): number[][] {
  const board: number[][] = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => Math.floor(Math.random() * GEMS.length))
  );
  // Clear initial accidental matches
  for (let pass = 0; pass < 10; pass++) {
    const m = findMatches(board);
    if (m.size === 0) break;
    m.forEach((key) => {
      const [r, c] = key.split(",").map(Number);
      board[r][c] = Math.floor(Math.random() * GEMS.length);
    });
  }
  return board;
}

export function Jewel2Game() {
  const [board, setBoard] = useState<number[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [movesLeft, setMovesLeft] = useState(30);
  const [comboText, setComboText] = useState<string | null>(null);

  useEffect(() => {
    const saved = Number(localStorage.getItem("playcheck_jewel2_best") || 0);
    if (saved > 0) setBest(saved);
  }, []);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      localStorage.setItem("playcheck_jewel2_best", String(score));
    }
  }, [score, best]);

  const resolveBoard = (startBoard: number[][]) => {
    const cur = startBoard.map((row) => [...row]);
    let totalGained = 0;
    let chain = 0;

    while (true) {
      const matches = findMatches(cur);
      if (matches.size === 0) break;
      chain += 1;
      totalGained += matches.size * 20 * chain;

      matches.forEach((key) => {
        const [r, c] = key.split(",").map(Number);
        cur[r][c] = -1;
      });

      // Gravity
      for (let c = 0; c < SIZE; c++) {
        let writeRow = SIZE - 1;
        for (let r = SIZE - 1; r >= 0; r--) {
          if (cur[r][c] !== -1) {
            cur[writeRow][c] = cur[r][c];
            if (writeRow !== r) cur[r][c] = -1;
            writeRow--;
          }
        }
        while (writeRow >= 0) {
          cur[writeRow][c] = Math.floor(Math.random() * GEMS.length);
          writeRow--;
        }
      }
    }

    if (totalGained > 0) {
      setScore((s) => s + totalGained);
      if (chain >= 2) {
        setComboText(`${chain}연속 콤보! +${totalGained}점`);
        setTimeout(() => setComboText(null), 1500);
      }
    }
    return cur;
  };

  const handleCellClick = (r: number, c: number) => {
    if (movesLeft <= 0) return;
    if (!selected) {
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    const isAdjacent = Math.abs(sr - r) + Math.abs(sc - c) === 1;
    if (!isAdjacent) {
      setSelected([r, c]);
      return;
    }

    const swapped = board.map((row) => [...row]);
    [swapped[sr][sc], swapped[r][c]] = [swapped[r][c], swapped[sr][sc]];
    const matches = findMatches(swapped);

    if (matches.size === 0) {
      setSelected(null);
      return;
    }

    setMovesLeft((m) => m - 1);
    setSelected(null);
    setBoard(resolveBoard(swapped));
  };

  const reset = () => {
    setBoard(createInitialBoard());
    setSelected(null);
    setScore(0);
    setMovesLeft(30);
    setComboText(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-4 text-sm font-bold">
          <span className="text-white">Jewel 2 (보석 3매치)</span>
          <span className="rounded-full bg-sky-500/20 px-3 py-1 text-sky-300">점수 {score.toLocaleString()}</span>
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-amber-300">최고 {best.toLocaleString()}</span>
          <span className="rounded-full bg-rose-500/20 px-3 py-1 text-rose-300">남은 이동 {movesLeft}회</span>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 게임
        </button>
      </div>

      {comboText && (
        <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-500/20 border border-amber-400/40 py-2 text-sm font-extrabold text-amber-300 animate-pulse">
          <Sparkles className="h-4 w-4" />
          {comboText}
        </div>
      )}

      {movesLeft <= 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-emerald-200 font-bold">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-400" />
            <span>게임 종료! 최종 점수: {score.toLocaleString()}점</span>
          </div>
          <button type="button" onClick={reset} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs text-white">
            다시 도전하기
          </button>
        </div>
      )}

      <div className="mx-auto max-w-md rounded-3xl border border-white/15 bg-slate-900/90 p-3 sm:p-4 shadow-2xl">
        <div className="grid grid-cols-8 gap-1.5">
          {board.map((row, r) =>
            row.map((gemId, c) => {
              const gem = GEMS[gemId] || GEMS[0];
              const isSel = selected?.[0] === r && selected?.[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  className={`aspect-square rounded-xl bg-gradient-to-br ${gem.bg} flex items-center justify-center text-lg sm:text-2xl shadow-md transition-transform ${
                    isSel ? `ring-3 ${gem.ring} scale-110 z-10` : "hover:scale-105 active:scale-95"
                  }`}
                >
                  <span className="drop-shadow-sm">{gem.icon}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
