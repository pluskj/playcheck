"use client";

import { useCallback, useEffect, useState } from "react";
import { RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

const TILE_COLORS: Record<number, string> = {
  0: "bg-slate-800/70 text-transparent",
  2: "bg-slate-200 text-slate-900",
  4: "bg-amber-100 text-slate-900",
  8: "bg-orange-400 text-white",
  16: "bg-orange-500 text-white",
  32: "bg-rose-500 text-white",
  64: "bg-red-600 text-white",
  128: "bg-amber-400 text-slate-900",
  256: "bg-amber-500 text-white",
  512: "bg-yellow-500 text-white",
  1024: "bg-emerald-500 text-white",
  2048: "bg-indigo-600 text-white",
};

function addRandomTile(grid: number[][]): number[][] {
  const empties: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return grid;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  const next = grid.map((row) => [...row]);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initGrid(): number[][] {
  const empty = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  return addRandomTile(addRandomTile(empty));
}

function slideRowLeft(row: number[]): { next: number[]; gained: number } {
  const nonZero = row.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      gained += val;
      i++;
    } else {
      merged.push(nonZero[i]);
    }
  }
  while (merged.length < 4) merged.push(0);
  return { next: merged, gained };
}

export function Game2048() {
  const [grid, setGrid] = useState<number[][]>(() => initGrid());
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => {
    const saved = Number(localStorage.getItem("playcheck_2048_best") || 0);
    if (saved > 0) setBest(saved);
  }, []);

  useEffect(() => {
    if (score > best) {
      setBest(score);
      localStorage.setItem("playcheck_2048_best", String(score));
    }
  }, [score, best]);

  const move = useCallback((dir: "left" | "right" | "up" | "down") => {
    setGrid((prev) => {
      let work = prev.map((r) => [...r]);
      let totalGained = 0;

      const rotateRight = (m: number[][]) =>
        m[0].map((_, ci) => m.map((row) => row[ci]).reverse());

      const rotCount = dir === "left" ? 0 : dir === "down" ? 1 : dir === "right" ? 2 : 3;
      for (let i = 0; i < rotCount; i++) work = rotateRight(work);

      const slid = work.map((row) => {
        const res = slideRowLeft(row);
        totalGained += res.gained;
        return res.next;
      });

      let restored = slid;
      for (let i = 0; i < (4 - rotCount) % 4; i++) restored = rotateRight(restored);

      const changed = JSON.stringify(prev) !== JSON.stringify(restored);
      if (!changed) return prev;
      if (totalGained > 0) setScore((s) => s + totalGained);
      return addRandomTile(restored);
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); move("left"); }
      else if (e.key === "ArrowRight") { e.preventDefault(); move("right"); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move("up"); }
      else if (e.key === "ArrowDown") { e.preventDefault(); move("down"); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  const reset = () => {
    setGrid(initGrid());
    setScore(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5">
        <div className="flex items-center gap-4 text-sm font-bold">
          <span className="text-white">2048 퍼즐</span>
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-amber-300">점수 {score.toLocaleString()}</span>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-emerald-300">최고 {best.toLocaleString()}</span>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 게임
        </button>
      </div>

      <div className="mx-auto max-w-sm rounded-3xl border border-white/15 bg-slate-900 p-4 shadow-2xl space-y-4">
        <div className="grid grid-cols-4 gap-2.5">
          {grid.map((row, r) =>
            row.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className={`aspect-square rounded-2xl flex items-center justify-center font-extrabold text-xl sm:text-2xl shadow-inner transition-all ${
                  TILE_COLORS[val] || "bg-indigo-700 text-white"
                }`}
              >
                {val > 0 ? val : ""}
              </div>
            ))
          )}
        </div>

        {/* Mobile / Mouse Controls */}
        <div className="grid grid-cols-3 gap-2 pt-2 max-w-[180px] mx-auto">
          <div />
          <button type="button" onClick={() => move("up")} className="flex h-11 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"><ArrowUp className="h-5 w-5" /></button>
          <div />
          <button type="button" onClick={() => move("left")} className="flex h-11 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"><ArrowLeft className="h-5 w-5" /></button>
          <button type="button" onClick={() => move("down")} className="flex h-11 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"><ArrowDown className="h-5 w-5" /></button>
          <button type="button" onClick={() => move("right")} className="flex h-11 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20"><ArrowRight className="h-5 w-5" /></button>
        </div>
      </div>
    </div>
  );
}
