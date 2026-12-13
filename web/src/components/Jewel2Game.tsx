"use client";

import { useEffect, useRef, useState } from "react";
import { Lightbulb, RotateCcw, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";

const SIZE = 8;
const GEM_COUNT = 5;

function useSoundEffects(muted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = () => {
    if (muted || typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  };

  const playTone = (freq: number, dur: number, type: OscillatorType = "sine", vol = 0.18, delay = 0) => {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  };

  return {
    playSelect: () => playTone(520, 0.06, "sine", 0.1),
    playSwap: () => playTone(640, 0.08, "triangle", 0.12),
    playInvalid: () => {
      playTone(180, 0.1, "sawtooth", 0.1);
      playTone(140, 0.12, "sawtooth", 0.1, 0.08);
    },
    playMatch: (chain: number) => {
      const base = 523.25 * Math.pow(1.12, Math.min(chain - 1, 6));
      playTone(base, 0.18, "sine", 0.2, 0);
      playTone(base * 1.25, 0.22, "triangle", 0.18, 0.06);
      playTone(base * 1.5, 0.28, "sine", 0.16, 0.12);
    },
    playLevelUp: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) =>
        playTone(f, 0.25, "triangle", 0.2, idx * 0.09)
      );
    },
  };
}

function GemSvg({ type }: { type: number }) {
  switch (type) {
    case 0:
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
    case 1:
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
    case 2:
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
    case 3:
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
    default:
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
  const [poppingCells, setPoppingCells] = useState<Set<string>>(new Set());
  const [floatingScore, setFloatingScore] = useState<{ id: number; text: string } | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [goals, setGoals] = useState<Record<number, number>>({ 0: 0, 1: 0, 4: 0 });
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false);

  const sfx = useSoundEffects(muted);

  const targetPerGem = 8 + (level - 1) * 4;
  const totalGoalProgress =
    Math.min(goals[0], targetPerGem) +
    Math.min(goals[1], targetPerGem) +
    Math.min(goals[4], targetPerGem);
  const progressPct = Math.min(100, Math.round((totalGoalProgress / (targetPerGem * 3)) * 100));
  const levelCleared =
    goals[0] >= targetPerGem && goals[1] >= targetPerGem && goals[4] >= targetPerGem;

  useEffect(() => {
    if (levelCleared) {
      sfx.playLevelUp();
      const t = setTimeout(() => {
        setLevel((l) => l + 1);
        setGoals({ 0: 0, 1: 0, 4: 0 });
        setScore((s) => s + 500);
        setFloatingScore({ id: Date.now(), text: `LEVEL ${level + 1}! +500` });
        setTimeout(() => setFloatingScore(null), 1600);
      }, 700);
      return () => clearTimeout(t);
    }
  }, [levelCleared, level]);

  const animateCascade = (startBoard: number[][], chain = 1) => {
    const matches = findMatches(startBoard);
    if (matches.size === 0) {
      setBusy(false);
      return;
    }

    setPoppingCells(matches);
    sfx.playMatch(chain);

    const gained = matches.size * 30 * chain;
    const gainedByType: Record<number, number> = { 0: 0, 1: 0, 4: 0 };
    matches.forEach((key) => {
      const [r, c] = key.split(",").map(Number);
      const t = startBoard[r][c];
      if (t in gainedByType) gainedByType[t] += 1;
    });

    setScore((s) => s + gained);
    setGoals((prev) => ({
      0: prev[0] + gainedByType[0],
      1: prev[1] + gainedByType[1],
      4: prev[4] + gainedByType[4],
    }));
    setFloatingScore({
      id: Date.now() + chain,
      text: chain >= 2 ? `${chain}x 콤보! +${gained}` : `+${gained}`,
    });

    setTimeout(() => {
      const next = startBoard.map((row) => [...row]);
      matches.forEach((key) => {
        const [r, c] = key.split(",").map(Number);
        next[r][c] = -1;
      });

      for (let c = 0; c < SIZE; c++) {
        let writeRow = SIZE - 1;
        for (let r = SIZE - 1; r >= 0; r--) {
          if (next[r][c] !== -1) {
            next[writeRow][c] = next[r][c];
            if (writeRow !== r) next[r][c] = -1;
            writeRow--;
          }
        }
        while (writeRow >= 0) {
          next[writeRow][c] = Math.floor(Math.random() * GEM_COUNT);
          writeRow--;
        }
      }

      setPoppingCells(new Set());
      setBoard(next);
      setTimeout(() => animateCascade(next, chain + 1), 220);
    }, 240);
  };

  const handleCellClick = (r: number, c: number) => {
    if (busy) return;
    setHintCells(null);
    if (!selected) {
      sfx.playSelect();
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) {
      sfx.playSelect();
      setSelected([r, c]);
      return;
    }

    const swapped = board.map((row) => [...row]);
    [swapped[sr][sc], swapped[r][c]] = [swapped[r][c], swapped[sr][sc]];
    if (findMatches(swapped).size === 0) {
      sfx.playInvalid();
      setSelected(null);
      return;
    }

    sfx.playSwap();
    setSelected(null);
    setBusy(true);
    setBoard(swapped);
    setTimeout(() => animateCascade(swapped, 1), 120);
  };

  const showHint = () => {
    if (busy) return;
    const move = findHintMove(board);
    if (move) {
      sfx.playSelect();
      setHintCells(move);
      setTimeout(() => setHintCells(null), 2000);
    } else {
      setBoard(createInitialBoard());
    }
  };

  const reset = () => {
    setBusy(false);
    setPoppingCells(new Set());
    setBoard(createInitialBoard());
    setSelected(null);
    setHintCells(null);
    setFloatingScore(null);
    setScore(0);
    setLevel(1);
    setGoals({ 0: 0, 1: 0, 4: 0 });
  };

  return (
    <div className="rounded-3xl bg-[radial-gradient(ellipse_at_top,_#3b1d7a_0%,_#1a0f3c_55%,_#0b071d_100%)] p-4 sm:p-8 shadow-2xl border border-purple-500/30">
      <div className="mx-auto max-w-4xl grid gap-6 md:grid-cols-[220px_1fr] items-start">
        {/* Left HUD Sidebar */}
        <div className="space-y-4">
          <div className="rounded-2xl border-2 border-purple-400/50 bg-purple-950/70 p-4 text-center shadow-lg">
            <div className="text-xs font-semibold text-purple-200">Score</div>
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

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={reset}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-purple-400/40 bg-purple-800/60 py-2.5 text-[11px] font-bold text-white hover:bg-purple-700"
            >
              <RotateCcw className="h-4 w-4" />
              New
            </button>
            <button
              type="button"
              onClick={showHint}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-purple-400/40 bg-purple-800/60 py-2.5 text-[11px] font-bold text-white hover:bg-purple-700"
            >
              <Lightbulb className="h-4 w-4 text-amber-300" />
              Hint
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-purple-400/40 bg-purple-800/60 py-2.5 text-[11px] font-bold text-white hover:bg-purple-700"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-sky-300" />}
              {muted ? "음소거" : "사운드"}
            </button>
          </div>
        </div>

        {/* Right Board + Top Level Progress Bar */}
        <div className="space-y-3 relative">
          <div className="flex flex-col items-center space-y-1.5">
            <div className="text-sm font-extrabold text-white tracking-wide">Level {level}</div>
            <div className="h-5 w-full max-w-md overflow-hidden rounded-full border-2 border-purple-400/60 bg-indigo-950/90 p-0.5 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300 transition-all duration-300 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {floatingScore && (
            <div
              key={floatingScore.id}
              className="pointer-events-none absolute left-1/2 top-24 z-30 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-amber-400/95 px-4 py-1 text-base font-extrabold text-slate-950 shadow-[0_0_20px_rgba(251,191,36,0.9)] animate-bounce"
            >
              <Sparkles className="h-4 w-4" />
              {floatingScore.text}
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
                  const key = `${r},${c}`;
                  const isSel = selected?.[0] === r && selected?.[1] === c;
                  const isPop = poppingCells.has(key);
                  const isHint =
                    hintCells?.some(([hr, hc]) => hr === r && hc === c) || false;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleCellClick(r, c)}
                      className={`aspect-square rounded-xl flex items-center justify-center transition-all duration-200 ${
                        isPop
                          ? "scale-125 opacity-0 bg-pink-400/60 ring-2 ring-white"
                          : isSel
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
