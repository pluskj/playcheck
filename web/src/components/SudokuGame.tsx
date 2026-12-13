"use client";

import { useEffect, useState } from "react";
import { Eraser, Lightbulb, RotateCcw, Trophy } from "lucide-react";

const BASE_SOLUTION = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateSudoku(difficulty: "easy" | "medium" | "hard") {
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const bandOrder = shuffle([0, 1, 2]);
  const stackOrder = shuffle([0, 1, 2]);

  const rowOrder = bandOrder.flatMap((b) => shuffle([0, 1, 2]).map((r) => b * 3 + r));
  const colOrder = stackOrder.flatMap((s) => shuffle([0, 1, 2]).map((c) => s * 3 + c));

  const solution = rowOrder.map((r) => colOrder.map((c) => digits[BASE_SOLUTION[r][c] - 1]));
  const blanks = difficulty === "easy" ? 34 : difficulty === "medium" ? 44 : 52;
  const puzzle = solution.map((row) => [...row]);

  const coords = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as [number, number])
  );
  for (let i = 0; i < blanks; i++) {
    const [r, c] = coords[i];
    puzzle[r][c] = 0;
  }

  return { solution, puzzle };
}

export function SudokuGame() {
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [data, setData] = useState(() => generateSudoku("easy"));
  const [grid, setGrid] = useState<number[][]>(() => data.puzzle.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [won, setWon] = useState(false);

  const startNew = (diff: "easy" | "medium" | "hard") => {
    const next = generateSudoku(diff);
    setDifficulty(diff);
    setData(next);
    setGrid(next.puzzle.map((r) => [...r]));
    setSelected(null);
    setMistakes(0);
    setWon(false);
  };

  const applyNumber = (num: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (data.puzzle[r][c] !== 0) return;

    const next = grid.map((row) => [...row]);
    next[r][c] = num;
    setGrid(next);

    if (num !== 0 && num !== data.solution[r][c]) {
      setMistakes((m) => m + 1);
    }

    const complete = next.every((row, ri) =>
      row.every((val, ci) => val === data.solution[ri][ci])
    );
    if (complete) setWon(true);
  };

  const handleHint = () => {
    if (won) return;
    if (selected) {
      const [r, c] = selected;
      if (grid[r][c] !== data.solution[r][c]) {
        applyNumber(data.solution[r][c]);
        return;
      }
    }
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] !== data.solution[r][c]) {
          setSelected([r, c]);
          const next = grid.map((row) => [...row]);
          next[r][c] = data.solution[r][c];
          setGrid(next);
          return;
        }
      }
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "1" && e.key <= "9") applyNumber(Number(e.key));
      if (e.key === "Backspace" || e.key === "Delete") applyNumber(0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const selVal = selected ? grid[selected[0]][selected[1]] : 0;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <div className="rounded-3xl border border-emerald-400/25 bg-gradient-to-b from-[#0e1b26] to-[#091119] p-4 sm:p-6 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full border border-white/10 bg-black/30 p-1">
            {[
              { id: "easy", label: "초급" },
              { id: "medium", label: "중급" },
              { id: "hard", label: "고급" },
            ].map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => startNew(d.id as "easy" | "medium" | "hard")}
                className={`rounded-full px-3.5 py-1 text-xs font-bold transition ${
                  difficulty === d.id
                    ? "bg-emerald-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-rose-500/15 px-3 py-1 text-rose-300">
              실수 {mistakes}회
            </span>
            <button
              type="button"
              onClick={() => startNew(difficulty)}
              className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-slate-200 hover:bg-white/20 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              새 게임
            </button>
          </div>
        </div>

        {won && (
          <div className="flex items-center justify-between rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-amber-200">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Trophy className="h-5 w-5 text-amber-300" />
              축하합니다! 스도쿠를 완성했습니다!
            </div>
            <button
              type="button"
              onClick={() => startNew(difficulty)}
              className="rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950"
            >
              다음 판
            </button>
          </div>
        )}

        {/* 9x9 Grid */}
        <div className="aspect-square w-full overflow-hidden rounded-2xl border-2 border-emerald-400/50 bg-slate-950">
          <div className="grid h-full w-full grid-cols-9 grid-rows-9">
            {grid.map((row, r) =>
              row.map((val, c) => {
                const fixed = data.puzzle[r][c] !== 0;
                const isSel = selected?.[0] === r && selected?.[1] === c;
                const isRelated =
                  selected &&
                  (selected[0] === r ||
                    selected[1] === c ||
                    (Math.floor(selected[0] / 3) === Math.floor(r / 3) &&
                      Math.floor(selected[1] / 3) === Math.floor(c / 3)));
                const isSameNum = selVal !== 0 && val === selVal;
                const isWrong = val !== 0 && val !== data.solution[r][c];

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => setSelected([r, c])}
                    className={`flex items-center justify-center text-base sm:text-xl font-bold transition border-slate-800 ${
                      c % 3 === 2 && c !== 8 ? "border-r-2 border-r-emerald-400/40" : "border-r"
                    } ${
                      r % 3 === 2 && r !== 8 ? "border-b-2 border-b-emerald-400/40" : "border-b"
                    } ${
                      isSel
                        ? "bg-emerald-500/35 text-white ring-2 ring-inset ring-emerald-300"
                        : isSameNum
                        ? "bg-emerald-500/20"
                        : isRelated
                        ? "bg-white/[0.05]"
                        : "bg-transparent hover:bg-white/[0.04]"
                    } ${
                      isWrong
                        ? "text-rose-400"
                        : fixed
                        ? "text-white font-black"
                        : "text-emerald-300"
                    }`}
                  >
                    {val !== 0 ? val : ""}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Number Pad + Actions */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-9 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => applyNumber(n)}
                className="aspect-square rounded-xl border border-white/10 bg-white/5 text-base sm:text-lg font-black text-white hover:bg-emerald-500 hover:text-slate-950 active:scale-95 transition"
              >
                {n}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => applyNumber(0)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/10 transition"
            >
              <Eraser className="h-4 w-4" />
              지우기
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-500/15 py-2.5 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition"
            >
              <Lightbulb className="h-4 w-4" />
              힌트 보기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
