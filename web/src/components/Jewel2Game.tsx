"use client";

import { useEffect, useState } from "react";
import { Lightbulb, RotateCcw, Sparkles, Trophy } from "lucide-react";

const SIZE = 8;

function GemSvg({ type }: { type: number }) {
  switch (type) {
    case 0: // Red Octagon Ruby
      return (
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
          <defs>
            <linearGradient id="ruby" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff6b8b" />
              <stop offset="50%" stopColor="#e11d48" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>
          <polygon points="20,6 44,6 58,20 58,44 44,58 20,58 6,44 6,20" fill="url(#ruby)" stroke="#fda4af" strokeWidth="2" />
          <polygon points="24,16 40,16 48,24 48,40 40,48 24,48 16,40 16,24" fill="#fb7185" opacity="0.45" />
          <polygon points="20,6 44,6 40,16 24,16" fill="#fff" opacity="0.35" />
        </svg>
      );
    case 1: // Blue Hexagon Sapphire
      return (
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
          <defs>
            <linearGradient id="sapphire" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
          <polygon points="32,5 56,18 56,46 32,59 8,46 8,18" fill="url(#sapphire)" stroke="#93c5fd" strokeWidth="2" />
          <polygon points="32,15 47,23 47,41 32,49 17,41 17,23" fill="#60a5fa" opacity="0.45" />
          <polygon points="32,5 56,18 47,23 32,15" fill="#fff" opacity="0.35" />
        </svg>
      );
    case 2: // Green Diamond Emerald
      return (
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
          <defs>
            <linearGradient id="emerald" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="50%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#14532d" />
            </linearGradient>
          </defs>
          <polygon points="32,4 60,32 32,60 4,32" fill="url(#emerald)" stroke="#86efac" strokeWidth="2" />
          <polygon points="32,16 48,32 32,48 16,32" fill="#4ade80" opacity="0.45" />
          <polygon points="32,4 60,32 48,32 32,16" fill="#fff" opacity="0.35" />
        </svg>
      );
    case 3: // Yellow Rounded-Square Topaz
      return (
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
          <defs>
            <linearGradient id="topaz" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="55%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#a16207" />
            </linearGradient>
          </defs>
          <rect x="8" y="8" width="48" height="48" rx="10" fill="url(#topaz)" stroke="#fef08a" strokeWidth="2" />
          <rect x="17" y="17" width="30" height="30" rx="5" fill="#fef08a" opacity="0.4" />
          <polygon points="12,10 52,10 47,17 17,17" fill="#fff" opacity="0.4" />
        </svg>
      );
    default: // Purple Pointed Crystal Amethyst
      return (
        <svg viewBox="0 0 64 64" className="h-4/5 w-4/5 drop-shadow-[0_3px_5px_rgba(0,0,0,0.45)]">
          <defs>
            <linearGradient id="amethyst" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f472b6" />
              <stop offset="50%" stopColor="#c026d3" />
              <stop offset="100%" stopColor="#581c87" />
            </linearGradient>
          </defs>
          <polygon points="32,3 50,32 32,61 14,32" fill="url(#amethyst)" stroke="#f0abfc" strokeWidth="2" />
          <line x1="32" y1="3" x2="32" y2="61" stroke="#fae8ff" strokeWidth="1.5" opacity="0.6" />
          <polygon points="32,3 50,32 32,32" fill="#fff" opacity="0.25" />
        </svg>
      );
  }
}

const GEM_COUNT = 5;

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
    Array.from({ length: SIZE }, () => Math.floor(Math.random() * GEM_COUNT))
  );
  for (let pass = 0; pass < 12; pass++) {
    const m = findMatches(board);
    if (m.size === 0) break;
    m.forEach((key) => {
      const [r, c] = key.split(",").map(Number);
      board[r][c] = Math.floor(Math.random() * GEM_COUNT);
    });
  }
  return board;
}

function findHintMove(board: number[][]): [[number, number], [number, number]] | null {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const dirs: [number, number][] = [[0, 1], [1, 0]];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= SIZE || nc >= SIZE) continue;
        const copy = board.map((row) => [...row]);
        [copy[r][c], copy[nr][nc]] = [copy[nr][nc], copy[r][c]];
        if (findMatches(copy).size > 0) return [[r, c], [nr, nc]];
      }
    }
  }
  return null;
}

export function Jewel2Game() {
  const [board, setBoard] = useState<number[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [hintCells, setHintCells] = useState<[[number, number], [number, number]] | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [goals, setGoals] = useState<Record<number, number>>({ 0: 0, 1: 0, 4: 0 });
  const [comboText, setComboText] = useState<string | null>(null);

  const targetPerGem = 8 + (level - 1) * 4;
  const levelCleared =
    goals[0] >= targetPerGem && goals[1] >= targetPerGem && goals[4] >= targetPerGem;

  useEffect(() => {
    if (levelCleared) {
      setTimeout(() => {
        setLevel((l) => l + 1);
        setGoals({ 0: 0, 1: 0, 4: 0 });
        setComboText(`Level ${level + 1} 달성! 보너스 +500점`);
        setScore((s) => s + 500);
        setTimeout(() => setComboText(null), 1800);
      }, 600);
    }
  }, [levelCleared, level]);

  const resolveBoard = (startBoard: number[][]) => {
    const cur = startBoard.map((row) => [...row]);
    let totalGained = 0;
    let chain = 0;
    const gainedByType: Record<number, number> = { 0: 0, 1: 0, 4: 0 };

    while (true) {
      const matches = findMatches(cur);
      if (matches.size === 0) break;
      chain += 1;
      totalGained += matches.size * 25 * chain;

      matches.forEach((key) => {
        const [r, c] = key.split(",").map(Number);
        const t = cur[r][c];
        if (t in gainedByType) gainedByType[t] += 1;
        cur[r][c] = -1;
      });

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
          cur[writeRow][c] = Math.floor(Math.random() * GEM_COUNT);
          writeRow--;
        }
      }
    }

    if (totalGained > 0) {
      setScore((s) => s + totalGained);
      setGoals((prev) => ({
        0: prev[0] + gainedByType[0],
        1: prev[1] + gainedByType[1],
        4: prev[4] + gainedByType[4],
      }));
      if (chain >= 2) {
        setComboText(`${chain}연속 콤보! +${totalGained}`);
        setTimeout(() => setComboText(null), 1400);
      }
    }
    return cur;
  };

  const handleCellClick = (r: number, c: number) => {
    setHintCells(null);
    if (!selected) {
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) {
      setSelected([r, c]);
      return;
    }

    const swapped = board.map((row) => [...row]);
    [swapped[sr][sc], swapped[r][c]] = [swapped[r][c], swapped[sr][sc]];
    if (findMatches(swapped).size === 0) {
      setSelected(null);
      return;
    }
    setSelected(null);
    setBoard(resolveBoard(swapped));
  };

  const showHint = () => {
    const move = findHintMove(board);
    if (move) {
      setHintCells(move);
      setTimeout(() => setHintCells(null), 2000);
    } else {
      setBoard(createInitialBoard());
    }
  };

  const reset = () => {
    setBoard(createInitialBoard());
    setSelected(null);
    setHintCells(null);
    setScore(0);
    setLevel(1);
    setGoals({ 0: 0, 1: 0, 4: 0 });
  };

  return (
    <div className="rounded-3xl bg-[radial-gradient(ellipse_at_top,_#3b1d7a_0%,_#1a0f3c_55%,_#0b071d_100%)] p-4 sm:p-8 shadow-2xl border border-purple-500/30">
      <div className="mx-auto max-w-4xl grid gap-6 md:grid-cols-[220px_1fr] items-start">
        {/* Left HUD Sidebar (Microsoft Jewel Style) */}
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-purple-400/50 bg-purple-950/70 p-4 text-center shadow-lg">
            <div className="text-xs font-semibold text-purple-200">Level {level} · Score</div>
            <div className="mt-1 text-3xl font-extrabold text-white tracking-tight">
              {score.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-purple-400/50 bg-purple-950/70 p-4 space-y-3 shadow-lg">
            <div className="text-center text-xs font-bold text-purple-200">목표 보석</div>
            {[0, 1, 4].map((gemId) => {
              const cur = Math.min(goals[gemId], targetPerGem);
              return (
                <div
                  key={gemId}
                  className="flex items-center justify-between rounded-full bg-indigo-950/90 border border-purple-400/30 px-3 py-1.5"
                >
                  <div className="h-7 w-7 flex items-center justify-center">
                    <GemSvg type={gemId} />
                  </div>
                  <span className="text-sm font-extrabold text-white">
                    {cur}/{targetPerGem}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={reset}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-purple-400/40 bg-purple-800/60 py-3 text-xs font-bold text-white hover:bg-purple-700"
            >
              <RotateCcw className="h-4 w-4" />
              New Game
            </button>
            <button
              type="button"
              onClick={showHint}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-purple-400/40 bg-purple-800/60 py-3 text-xs font-bold text-white hover:bg-purple-700"
            >
              <Lightbulb className="h-4 w-4 text-amber-300" />
              Hint
            </button>
          </div>
        </div>

        {/* Right 8x8 Jewel Board */}
        <div className="space-y-3">
          {comboText && (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-400/20 border border-amber-300/40 py-1.5 text-sm font-extrabold text-amber-200">
              <Sparkles className="h-4 w-4" />
              {comboText}
            </div>
          )}

          {levelCleared && (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500/25 border border-emerald-400/40 py-2 text-sm font-bold text-emerald-200">
              <Trophy className="h-4 w-4 text-amber-300" />
              Level {level} 클리어! 다음 레벨로 이동합니다...
            </div>
          )}

          <div className="rounded-2xl border-2 border-purple-400/60 bg-indigo-950/80 p-2.5 sm:p-3.5 shadow-[0_0_40px_rgba(139,92,246,0.25)]">
            <div className="grid grid-cols-8 gap-1 sm:gap-1.5">
              {board.map((row, r) =>
                row.map((gemId, c) => {
                  const isSel = selected?.[0] === r && selected?.[1] === c;
                  const isHint =
                    hintCells?.some(([hr, hc]) => hr === r && hc === c) || false;
                  return (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      onClick={() => handleCellClick(r, c)}
                      className={`aspect-square rounded-xl flex items-center justify-center transition-transform ${
                        isSel
                          ? "bg-purple-500/50 ring-2 ring-amber-300 scale-110 z-10"
                          : isHint
                            ? "bg-amber-400/30 ring-2 ring-amber-300 animate-pulse"
                            : "bg-purple-900/35 hover:bg-purple-800/50 hover:scale-105"
                      }`}
                    >
                      <GemSvg type={gemId} />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
