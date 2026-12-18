"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  Clock,
  Eraser,
  Gift,
  Lightbulb,
  Maximize2,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";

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

interface SudokuRankEntry {
  nickname: string;
  difficulty: "easy" | "medium" | "hard";
  level: number;
  score: number;
  seconds: number;
  mistakes: number;
  date: string;
}

interface ScoreBreakdown {
  base: number;
  timeBonus: number;
  perfectBonus: number;
  mistakePenalty: number;
  giftBonus: number;
  total: number;
  grade: "S+" | "S" | "A" | "B";
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vrot: number;
  color: string;
  alpha: number;
}

const GIFT_REWARDS = [
  { icon: "🎁", title: "황금 두뇌 선물상자", bonus: 300, badge: "논리 새싹" },
  { icon: "💎", title: "에메랄드 크리스탈 상자", bonus: 500, badge: "퍼즐 탐험가" },
  { icon: "👑", title: "로열 크라운 보물상자", bonus: 700, badge: "스도쿠 마스터" },
  { icon: "🌟", title: "전설의 별빛 트로피", bonus: 1000, badge: "그랜드 마스터" },
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getTodayKstKey() {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function shuffle<T>(arr: T[], rand: () => number = Math.random): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateSudoku(difficulty: "easy" | "medium" | "hard", seedStr?: string) {
  let rand: () => number = Math.random;
  if (seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    rand = mulberry32(h);
  }
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand);
  const bandOrder = shuffle([0, 1, 2], rand);
  const stackOrder = shuffle([0, 1, 2], rand);

  const rowOrder = bandOrder.flatMap((b) => shuffle([0, 1, 2], rand).map((r) => b * 3 + r));
  const colOrder = stackOrder.flatMap((s) => shuffle([0, 1, 2], rand).map((c) => s * 3 + c));

  const solution = rowOrder.map((r) => colOrder.map((c) => digits[BASE_SOLUTION[r][c] - 1]));
  const blanks = seedStr ? 42 : difficulty === "easy" ? 34 : difficulty === "medium" ? 44 : 52;
  const puzzle = solution.map((row) => [...row]);

  const coords = shuffle(
    Array.from({ length: 81 }, (_, i) => [Math.floor(i / 9), i % 9] as [number, number]),
    rand
  );
  for (let i = 0; i < blanks; i++) {
    const [r, c] = coords[i];
    puzzle[r][c] = 0;
  }

  return { solution, puzzle };
}

export function SudokuGame() {
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [level, setLevel] = useState(1);
  const [data, setData] = useState(() => generateSudoku("easy"));
  const [grid, setGrid] = useState<number[][]>(() => data.puzzle.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [shakeCell, setShakeCell] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [breakdown, setBreakdown] = useState<ScoreBreakdown | null>(null);
  const [giftOpened, setGiftOpened] = useState(false);
  const [muted, setMuted] = useState(false);
  const [nickname, setNickname] = useState("플레이어");
  const [rankings, setRankings] = useState<SudokuRankEntry[]>([]);
  const [saved, setSaved] = useState(false);
  const [isDaily, setIsDaily] = useState(false);
  const [dailyCleared, setDailyCleared] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiRef = useRef<ConfettiPiece[]>([]);

  useEffect(() => {
    try {
      const r = localStorage.getItem("sudoku_rankings_v1");
      if (r) setRankings(JSON.parse(r));
      const n = localStorage.getItem("sudoku_nickname_v1");
      if (n) setNickname(n);
      const lv = localStorage.getItem("sudoku_level_v1");
      if (lv) setLevel(Math.max(1, Number(lv) || 1));
      const dc = localStorage.getItem(`sudoku_daily_${getTodayKstKey()}`);
      if (dc === "1") setDailyCleared(true);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [won]);

  // Confetti fireworks loop
  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = confettiRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.vx *= 0.99;
        p.rot += p.vrot;
        p.alpha -= 0.008;
        if (p.alpha <= 0.02 || p.y > canvas.height + 30) {
          list.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const launchFireworks = useCallback((bursts = 3) => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const colors = ["#fbbf24", "#34d399", "#38bdf8", "#f472b6", "#a78bfa", "#ffffff"];
    for (let b = 0; b < bursts; b++) {
      setTimeout(() => {
        const cx = canvas.width * (0.25 + Math.random() * 0.5);
        const cy = canvas.height * (0.25 + Math.random() * 0.3);
        for (let i = 0; i < 42; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2.5 + Math.random() * 6.5;
          confettiRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 3.2,
            w: 6 + Math.random() * 6,
            h: 4 + Math.random() * 4,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.25,
            color: colors[i % colors.length],
            alpha: 1,
          });
        }
      }, b * 240);
    }
  }, []);

  const playSfx = useCallback(
    (type: "ok" | "wrong" | "win" | "gift") => {
      if (muted || typeof window === "undefined") return;
      try {
        if (!audioRef.current) {
          const AC =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          audioRef.current = new AC();
        }
        const ctx = audioRef.current;
        if (ctx.state === "suspended") ctx.resume();
        const now = ctx.currentTime;

        if (type === "win") {
          // Grand celebratory fanfare chord arpeggio
          [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(f, now + i * 0.085);
            g.gain.setValueAtTime(0.18, now + i * 0.085);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.085 + 0.42);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.085);
            osc.stop(now + i * 0.085 + 0.45);
          });
          return;
        }

        if (type === "gift") {
          // Magical treasure chest sparkle chime
          [783.99, 987.77, 1174.66, 1567.98, 2093].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sine";
            osc.frequency.setValueAtTime(f, now + i * 0.06);
            g.gain.setValueAtTime(0.16, now + i * 0.06);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.06);
            osc.stop(now + i * 0.06 + 0.38);
          });
          return;
        }

        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type === "ok" ? "sine" : "sawtooth";
        osc.frequency.setValueAtTime(type === "ok" ? 740 : 180, now);
        osc.frequency.exponentialRampToValueAtTime(type === "ok" ? 980 : 110, now + 0.14);
        g.gain.setValueAtTime(type === "ok" ? 0.12 : 0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      } catch {
        // ignore
      }
    },
    [muted]
  );

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen().catch(() => {});
  };

  const startNew = (diff: "easy" | "medium" | "hard", advanceLevel = false, dailyMode = false) => {
    const next = generateSudoku(diff, dailyMode ? `sudoku-${getTodayKstKey()}` : undefined);
    setIsDaily(dailyMode);
    setDifficulty(diff);
    if (advanceLevel) {
      setLevel((lv) => {
        const nextLv = lv + 1;
        try {
          localStorage.setItem("sudoku_level_v1", String(nextLv));
        } catch {
          // ignore
        }
        return nextLv;
      });
    }
    setData(next);
    setGrid(next.puzzle.map((r) => [...r]));
    setSelected(null);
    setMistakes(0);
    setSeconds(0);
    setWon(false);
    setBreakdown(null);
    setGiftOpened(false);
    setSaved(false);
  };

  const giftReward = GIFT_REWARDS[(level - 1) % GIFT_REWARDS.length];

  const triggerVictory = (finalMistakes: number) => {
    playSfx("win");
    launchFireworks(4);

    const base = difficulty === "easy" ? 1200 : difficulty === "medium" ? 2200 : 3500;
    const targetSec = difficulty === "easy" ? 300 : difficulty === "medium" ? 480 : 660;
    const timeBonus = Math.max(0, (targetSec - seconds) * 4);
    const perfectBonus = finalMistakes === 0 ? 500 : 0;
    const mistakePenalty = finalMistakes * 180;
    const subtotal = Math.max(300, base + timeBonus + perfectBonus - mistakePenalty);
    const grade: "S+" | "S" | "A" | "B" =
      finalMistakes === 0 && timeBonus >= 400
        ? "S+"
        : subtotal >= base + 300
        ? "S"
        : subtotal >= base - 100
        ? "A"
        : "B";

    setBreakdown({
      base,
      timeBonus,
      perfectBonus,
      mistakePenalty,
      giftBonus: 0,
      total: subtotal,
      grade,
    });
    setWon(true);
    if (isDaily) {
      setDailyCleared(true);
      try {
        localStorage.setItem(`sudoku_daily_${getTodayKstKey()}`, "1");
      } catch {
        // ignore
      }
    }
  };

  const handleOpenGift = () => {
    if (giftOpened || !breakdown) return;
    setGiftOpened(true);
    playSfx("gift");
    launchFireworks(3);
    setBreakdown((prev) =>
      prev ? { ...prev, giftBonus: giftReward.bonus, total: prev.total + giftReward.bonus } : prev
    );
  };

  const applyNumber = (num: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (data.puzzle[r][c] !== 0) return;

    const next = grid.map((row) => [...row]);
    next[r][c] = num;
    setGrid(next);

    let nextMistakes = mistakes;
    if (num !== 0) {
      if (num !== data.solution[r][c]) {
        playSfx("wrong");
        nextMistakes = mistakes + 1;
        setMistakes(nextMistakes);
        const key = `${r}-${c}`;
        setShakeCell(key);
        setTimeout(() => setShakeCell((cur) => (cur === key ? null : cur)), 320);
      } else {
        playSfx("ok");
      }
    }

    const complete = next.every((row, ri) =>
      row.every((val, ci) => val === data.solution[ri][ci])
    );
    if (complete) {
      triggerVictory(nextMistakes);
    }
  };

  const handleSaveRank = () => {
    if (saved || !breakdown) return;
    const entry: SudokuRankEntry = {
      nickname: nickname.trim() || "플레이어",
      difficulty,
      level,
      score: breakdown.total,
      seconds,
      mistakes,
      date: new Date().toLocaleDateString("ko-KR"),
    };
    const next = [...rankings, entry].sort((a, b) => b.score - a.score).slice(0, 10);
    setRankings(next);
    setSaved(true);
    try {
      localStorage.setItem("sudoku_rankings_v1", JSON.stringify(next));
      localStorage.setItem("sudoku_nickname_v1", entry.nickname);
    } catch {
      // ignore
    }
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
          playSfx("ok");
          const complete = next.every((row, ri) =>
            row.every((val, ci) => val === data.solution[ri][ci])
          );
          if (complete) triggerVictory(mistakes);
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
  const timeStr = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div
      ref={rootRef}
      className="relative mx-auto flex flex-col items-center justify-center overflow-hidden rounded-3xl border border-emerald-400/25 bg-gradient-to-b from-[#0e1b26] to-[#091119] p-4 sm:p-6 shadow-2xl space-y-5"
    >
      <style>{`
        @keyframes cellShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-5px); }
          40% { transform: translateX(5px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        @keyframes victoryWave {
          0% { transform: scale(1); background-color: rgba(16, 185, 129, 0.1); }
          50% { transform: scale(1.08); background-color: rgba(251, 191, 36, 0.35); }
          100% { transform: scale(1); background-color: rgba(16, 185, 129, 0.15); }
        }
        @keyframes giftWobble {
          0%, 100% { transform: rotate(0deg) scale(1); }
          25% { transform: rotate(-6deg) scale(1.06); }
          75% { transform: rotate(6deg) scale(1.06); }
        }
      `}</style>

      {/* Full-panel Confetti Fireworks Overlay */}
      <canvas
        ref={confettiCanvasRef}
        width={640}
        height={640}
        className="pointer-events-none absolute inset-0 z-40 h-full w-full"
      />

      <div className="relative z-10 w-full max-w-lg space-y-5">
        {/* Top Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-black text-amber-300 ring-1 ring-amber-400/40">
              <Sparkles className="h-3.5 w-3.5" />
              Lv.{level}
            </span>
            <div className="inline-flex rounded-full border border-white/10 bg-black/30 p-1">
              {[
                { id: "easy", label: "초급" },
                { id: "medium", label: "중급" },
                { id: "hard", label: "고급" },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => startNew(d.id as "easy" | "medium" | "hard", false, false)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                    !isDaily && difficulty === d.id
                      ? "bg-emerald-500 text-slate-950 shadow"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {d.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => startNew("medium", false, true)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  isDaily
                    ? "bg-amber-400 text-slate-950 shadow"
                    : "text-amber-300 hover:text-amber-200"
                }`}
              >
                {dailyCleared ? "✓ 오늘의 문제" : "★ 오늘의 문제"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-mono text-slate-200">
              <Clock className="h-3.5 w-3.5 text-emerald-300" />
              {timeStr}
            </span>
            <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-rose-300">
              실수 {mistakes}
            </span>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="rounded-full bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
              title="사운드"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-300" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-300" />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded-full bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
              title="전체 화면"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 9x9 Grid + Victory Ceremony Modal */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-emerald-400/50 bg-slate-950">
          <div className="grid h-full w-full grid-cols-9 grid-rows-9">
            {grid.map((row, r) =>
              row.map((val, c) => {
                const key = `${r}-${c}`;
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
                const isShaking = shakeCell === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelected([r, c])}
                    style={
                      won
                        ? {
                            animation: `victoryWave 0.65s ease-out ${(r + c) * 45}ms forwards`,
                          }
                        : undefined
                    }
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
                        ? "text-rose-400 bg-rose-500/15"
                        : fixed
                        ? "text-white font-black"
                        : "text-emerald-300"
                    } ${isShaking ? "animate-[cellShake_0.3s_ease-in-out]" : ""}`}
                  >
                    {val !== 0 ? val : ""}
                  </button>
                );
              })
            )}
          </div>

          {/* Victory Ceremony & Level-Up Gift Overlay */}
          {won && breakdown && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/88 p-4 backdrop-blur-md">
              <div className="w-full max-w-sm rounded-3xl border border-amber-400/50 bg-gradient-to-b from-[#1a223d] to-[#0a0f1f] p-5 text-center shadow-[0_0_50px_rgba(251,191,36,0.35)] space-y-3.5">
                <div className="flex items-center justify-center gap-2">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-xl font-black text-slate-950 shadow-lg">
                    {breakdown.grade}
                  </span>
                  <div className="text-left">
                    <div className="text-xs font-bold text-amber-300">🎉 LEVEL {level} CLEAR!</div>
                    <h2 className="text-lg font-black text-white">완벽한 승리입니다!</h2>
                  </div>
                </div>

                {/* Interactive Level-Up Gift Box */}
                {!giftOpened ? (
                  <button
                    type="button"
                    onClick={handleOpenGift}
                    className="w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-amber-500/25 via-orange-500/25 to-rose-500/25 p-3.5 text-center hover:brightness-110 transition"
                  >
                    <div className="inline-flex items-center justify-center text-3xl animate-[giftWobble_1s_infinite]">
                      🎁
                    </div>
                    <div className="mt-1 flex items-center justify-center gap-1.5 text-xs font-black text-amber-200">
                      <Gift className="h-4 w-4 text-amber-300" />
                      레벨 {level + 1} 승급 선물상자 열기! (클릭)
                    </div>
                  </button>
                ) : (
                  <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3 text-center space-y-0.5">
                    <div className="text-2xl">{giftReward.icon}</div>
                    <div className="text-xs font-black text-emerald-300">
                      {giftReward.title} 획득! (+{giftReward.bonus}점 보너스)
                    </div>
                    <div className="text-[11px] text-amber-200">칭호 해제: [{giftReward.badge}]</div>
                  </div>
                )}

                {/* Detailed Score Breakdown */}
                <div className="rounded-2xl bg-black/45 p-3 text-xs space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>난이도 기본 점수</span>
                    <span className="font-mono font-bold text-white">+{breakdown.base.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>스피드 보너스 ({timeStr})</span>
                    <span className="font-mono font-bold text-cyan-300">+{breakdown.timeBonus.toLocaleString()}</span>
                  </div>
                  {breakdown.perfectBonus > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>✨ 노미스 퍼펙트</span>
                      <span className="font-mono font-bold text-emerald-300">+{breakdown.perfectBonus}</span>
                    </div>
                  )}
                  {breakdown.mistakePenalty > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>실수 감점 ({mistakes}회)</span>
                      <span className="font-mono font-bold text-rose-400">-{breakdown.mistakePenalty}</span>
                    </div>
                  )}
                  {breakdown.giftBonus > 0 && (
                    <div className="flex justify-between text-slate-300">
                      <span>🎁 레벨업 선물 보너스</span>
                      <span className="font-mono font-bold text-amber-300">+{breakdown.giftBonus}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-white/10 pt-1.5 text-sm font-black">
                    <span className="text-white">최종 점수</span>
                    <span className="font-mono text-amber-300">{breakdown.total.toLocaleString()}점</span>
                  </div>
                </div>

                {!saved ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={12}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="닉네임"
                      className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveRank}
                      className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
                    >
                      랭킹 등록
                    </button>
                  </div>
                ) : (
                  <div className="text-xs font-bold text-emerald-300">✓ 명예의 전당에 등록되었습니다!</div>
                )}

                <button
                  type="button"
                  onClick={() => startNew(difficulty, true)}
                  className="w-full rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 py-2.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-110 transition"
                >
                  Level {level + 1} 도전하기 →
                </button>
              </div>
            </div>
          )}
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
          <div className="grid grid-cols-3 gap-2">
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
              힌트
            </button>
            <button
              type="button"
              onClick={() => startNew(difficulty)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-slate-300 hover:bg-white/10 transition"
            >
              <RotateCcw className="h-4 w-4" />
              새 게임
            </button>
          </div>
        </div>

        {/* Ranking Leaderboard */}
        {rankings.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Award className="h-4 w-4" />
              스도쿠 명예의 전당 TOP {Math.min(5, rankings.length)}
            </div>
            <div className="divide-y divide-white/5 text-xs">
              {rankings.slice(0, 5).map((r, i) => (
                <div key={`${r.nickname}-${r.score}-${i}`} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-12 shrink-0 whitespace-nowrap font-black text-amber-300">
                      {i === 0 ? "👑 1위" : `${i + 1}위`}
                    </span>
                    <span className="font-bold text-white">{r.nickname}</span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      {r.difficulty === "easy" ? "초급" : r.difficulty === "medium" ? "중급" : "고급"}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {Math.floor(r.seconds / 60)}:{String(r.seconds % 60).padStart(2, "0")}
                    </span>
                  </div>
                  <span className="font-mono font-black text-amber-300">{r.score.toLocaleString()}점</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
