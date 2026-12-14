"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Award, Clock, Eraser, Lightbulb, Maximize2, RotateCcw, Trophy, Volume2, VolumeX } from "lucide-react";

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
  score: number;
  seconds: number;
  date: string;
}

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
  const [shakeCell, setShakeCell] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [won, setWon] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [muted, setMuted] = useState(false);
  const [nickname, setNickname] = useState("플레이어");
  const [rankings, setRankings] = useState<SudokuRankEntry[]>([]);
  const [saved, setSaved] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      const r = localStorage.getItem("sudoku_rankings_v1");
      if (r) setRankings(JSON.parse(r));
      const n = localStorage.getItem("sudoku_nickname_v1");
      if (n) setNickname(n);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [won]);

  const playSfx = useCallback(
    (type: "ok" | "wrong" | "win") => {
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
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(f, now + i * 0.08);
            g.gain.setValueAtTime(0.16, now + i * 0.08);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.3);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.08);
            osc.stop(now + i * 0.08 + 0.32);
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

  const startNew = (diff: "easy" | "medium" | "hard") => {
    const next = generateSudoku(diff);
    setDifficulty(diff);
    setData(next);
    setGrid(next.puzzle.map((r) => [...r]));
    setSelected(null);
    setMistakes(0);
    setSeconds(0);
    setWon(false);
    setFinalScore(0);
    setSaved(false);
  };

  const applyNumber = (num: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (data.puzzle[r][c] !== 0) return;

    const next = grid.map((row) => [...row]);
    next[r][c] = num;
    setGrid(next);

    if (num !== 0) {
      if (num !== data.solution[r][c]) {
        playSfx("wrong");
        setMistakes((m) => m + 1);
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
      playSfx("win");
      const base = difficulty === "easy" ? 1500 : difficulty === "medium" ? 2500 : 4000;
      const sc = Math.max(300, base - seconds * 2 - mistakes * 150);
      setFinalScore(sc);
      setWon(true);
    }
  };

  const handleSaveRank = () => {
    if (saved) return;
    const entry: SudokuRankEntry = {
      nickname: nickname.trim() || "플레이어",
      difficulty,
      score: finalScore,
      seconds,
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
      className="mx-auto flex flex-col items-center justify-center rounded-3xl border border-emerald-400/25 bg-gradient-to-b from-[#0e1b26] to-[#091119] p-4 sm:p-6 shadow-2xl space-y-5"
    >
      <style>{`
        @keyframes cellShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-5px); }
          40% { transform: translateX(5px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>

      <div className="w-full max-w-lg space-y-5">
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

        {won && (
          <div className="rounded-2xl border border-amber-400/40 bg-amber-500/15 p-4 text-amber-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-black">
                <Trophy className="h-5 w-5 text-amber-300" />
                스도쿠 완성! {finalScore.toLocaleString()}점 ({timeStr})
              </div>
              <button
                type="button"
                onClick={() => startNew(difficulty)}
                className="rounded-xl bg-white/15 px-3 py-1 text-xs font-bold text-white"
              >
                다음 판
              </button>
            </div>
            {!saved ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={12}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="닉네임"
                  className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleSaveRank}
                  className="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-black text-slate-950"
                >
                  랭킹 등록
                </button>
              </div>
            ) : (
              <div className="text-xs font-bold text-emerald-300">✓ 랭킹에 등록되었습니다!</div>
            )}
          </div>
        )}

        {/* 9x9 Grid */}
        <div className="aspect-square w-full overflow-hidden rounded-2xl border-2 border-emerald-400/50 bg-slate-950">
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
                    <span className="w-12 shrink-0 whitespace-nowrap font-black text-amber-300">{i === 0 ? "👑 1위" : `${i + 1}위`}</span>
                    <span className="font-bold text-white">{r.nickname}</span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                      {r.difficulty === "easy" ? "초급" : r.difficulty === "medium" ? "중급" : "고급"}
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
