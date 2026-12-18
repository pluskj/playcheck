"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Award, Lightbulb, Maximize2, RotateCcw, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";

const SIZE = 8;
const BONUS_THRESHOLD = 8; // 8 gems cleared of a color -> 1 Bonus Jewel in tray

type SpecialType = "none" | "bomb" | "cross" | "color";

interface Cell {
  id: number;
  type: number; // 0..5 gem colors, -1 stone, -2 color blaster
  special: SpecialType;
  stone?: boolean;
}

type Board = (Cell | null)[][];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  trail?: boolean;
  tx?: number;
  ty?: number;
  star?: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  lineWidth: number;
}

interface LaserBeam {
  cx: number;
  cy: number;
  progress: number; // 0..1
  color: string;
  alpha: number;
}

interface FloatingScore {
  id: number;
  r: number;
  c: number;
  text: string;
  combo: number;
}

interface SwapAnim {
  r1: number;
  c1: number;
  r2: number;
  c2: number;
}

interface LevelClearSummary {
  level: number;
  emptyCount: number;
  emptyBonus: number;
  perfectClear: boolean;
}

interface JewelRankEntry {
  nickname: string;
  score: number;
  level: number;
  date: string;
}

const GEM_COLORS = ["#ff3b6b", "#2986ff", "#1fe066", "#ffd629", "#d946ef", "#f1f5f9"];
let cellUid = 1;
const makeGem = (type: number, special: SpecialType = "none"): Cell => ({
  id: cellUid++,
  type,
  special,
});
const makeStone = (): Cell => ({
  id: cellUid++,
  type: -1,
  special: "none",
  stone: true,
});

function useSoundEffects(muted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const getCtx = useCallback(() => {
    if (muted || typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    return ctxRef.current;
  }, [muted]);

  const playTone = useCallback(
    (
      freq: number,
      dur: number,
      type: OscillatorType = "sine",
      vol = 0.16,
      delay = 0,
      endFreq?: number
    ) => {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    [getCtx]
  );

  const playNoise = useCallback(
    (
      dur: number,
      vol = 0.2,
      filterType: BiquadFilterType = "lowpass",
      startFreq = 1200,
      endFreq = 200,
      delay = 0
    ) => {
      const ctx = getCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const sampleCount = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(startFreq, now);
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.02);
    },
    [getCtx]
  );

  return {
    select: () => {
      playTone(740, 0.08, "sine", 0.12, 0, 920);
      playTone(1480, 0.06, "triangle", 0.05, 0.01);
    },
    swap: () => {
      playNoise(0.1, 0.07, "bandpass", 900, 1800, 0);
      playTone(380, 0.09, "sine", 0.09, 0, 560);
    },
    invalid: () => {
      playTone(210, 0.12, "sawtooth", 0.09, 0, 150);
      playTone(155, 0.16, "triangle", 0.1, 0.09, 110);
    },
    match: (combo: number) => {
      // Crystalline jewel shatter + ascending harmonic chime
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
      const base = scale[Math.min(combo - 1, scale.length - 1)];
      playNoise(0.14, 0.11, "highpass", 4200, 1800, 0);
      playTone(base, 0.24, "triangle", 0.16, 0);
      playTone(base * 2, 0.22, "sine", 0.11, 0.02);
      playTone(base * 1.25, 0.28, "sine", 0.14, 0.06);
      playTone(base * 1.5, 0.34, "sine", 0.12, 0.11);
      playTone(base * 3, 0.16, "sine", 0.06, 0.08);
    },
    bomb: () => {
      // Deep sub-bass boom + lowpass explosion roar + crystal debris crackle
      playTone(150, 0.55, "sine", 0.34, 0, 32);
      playTone(95, 0.45, "triangle", 0.24, 0.02, 28);
      playNoise(0.55, 0.32, "lowpass", 1600, 140, 0);
      playNoise(0.28, 0.16, "bandpass", 3200, 900, 0.05);
      playNoise(0.22, 0.12, "highpass", 4500, 2200, 0.12);
    },
    colorBlast: () => {
      // Cosmic laser whoosh + shimmering rainbow arpeggio
      playNoise(0.45, 0.18, "bandpass", 600, 4800, 0);
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => {
        playTone(f, 0.32, "triangle", 0.13, i * 0.045);
        playTone(f * 1.5, 0.22, "sine", 0.07, i * 0.045 + 0.02);
      });
    },
    bonusEarn: () => {
      [783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) =>
        playTone(f, 0.24, "sine", 0.13, i * 0.055)
      );
    },
    levelUp: () => {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        playTone(f, 0.38, "triangle", 0.16, i * 0.085);
        playTone(f * 2, 0.26, "sine", 0.07, i * 0.085 + 0.02);
      });
    },
    introCascade: () => {
      // Rapid crystalline gem-stacking cascade chimes
      const notes = [440, 493.88, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      notes.forEach((f, i) => {
        playTone(f, 0.16, "sine", 0.09, i * 0.055);
        playTone(f * 2, 0.1, "triangle", 0.04, i * 0.055 + 0.015);
      });
    },
  };
}

function GemSvg({ cell, size = "100%" }: { cell: Cell; size?: string | number }) {
  if (cell.stone) {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_4px_6px_rgba(0,0,0,0.75)]">
        <defs>
          <linearGradient id="stoneGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <polygon points="14,8 50,8 58,20 56,50 44,58 18,56 6,44 8,18" fill="url(#stoneGrad)" stroke="#cbd5e1" strokeWidth="1.8" />
        <polyline points="18,16 30,28 24,42 36,50" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        <polyline points="44,18 36,30 48,38" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        <polygon points="14,8 50,8 44,16 18,16" fill="#e2e8f0" opacity="0.3" />
      </svg>
    );
  }

  if (cell.special === "color") {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none animate-pulse drop-shadow-[0_0_12px_rgba(255,255,255,0.95)]">
        <defs>
          <linearGradient id="prismGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ff4d79" />
            <stop offset="25%" stopColor="#ffd629" />
            <stop offset="50%" stopColor="#1fe066" />
            <stop offset="75%" stopColor="#2986ff" />
            <stop offset="100%" stopColor="#d946ef" />
          </linearGradient>
        </defs>
        <polygon points="32,3 41,22 61,32 41,42 32,61 23,42 3,32 23,22" fill="url(#prismGrad)" stroke="#ffffff" strokeWidth="2" />
        <circle cx="32" cy="32" r="10" fill="#ffffff" opacity="0.9" />
        <circle cx="32" cy="32" r="5" fill="url(#prismGrad)" />
      </svg>
    );
  }

  const baseSvg = (() => {
    switch (cell.type) {
      case 0:
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]">
            <defs>
              <linearGradient id="rubyA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff8ca8" />
                <stop offset="45%" stopColor="#ef184a" />
                <stop offset="100%" stopColor="#7f0422" />
              </linearGradient>
            </defs>
            <polygon points="20,6 44,6 58,20 58,44 44,58 20,58 6,44 6,20" fill="url(#rubyA)" stroke="#ffb3c6" strokeWidth="1.5" />
            <polygon points="23,14 41,14 50,23 50,41 41,50 23,50 14,41 14,23" fill="#d90b3d" opacity="0.85" />
            <polygon points="20,6 44,6 41,14 23,14" fill="#ffc2d1" opacity="0.7" />
            <circle cx="22" cy="18" r="3" fill="#ffffff" opacity="0.9" />
          </svg>
        );
      case 1:
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]">
            <defs>
              <linearGradient id="saphA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8fd3ff" />
                <stop offset="45%" stopColor="#1b6ef3" />
                <stop offset="100%" stopColor="#07226b" />
              </linearGradient>
            </defs>
            <polygon points="32,5 56,18 56,46 32,59 8,46 8,18" fill="url(#saphA)" stroke="#a3dcff" strokeWidth="1.5" />
            <polygon points="32,14 47,23 47,41 32,50 17,41 17,23" fill="#1357cc" opacity="0.85" />
            <polygon points="32,14 47,23 32,32 17,23" fill="#ffffff" opacity="0.32" />
            <circle cx="26" cy="19" r="3" fill="#ffffff" opacity="0.9" />
          </svg>
        );
      case 2:
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]">
            <defs>
              <linearGradient id="emerA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#9effb8" />
                <stop offset="45%" stopColor="#10c954" />
                <stop offset="100%" stopColor="#034d20" />
              </linearGradient>
            </defs>
            <polygon points="32,4 60,32 32,60 4,32" fill="url(#emerA)" stroke="#a8ffc1" strokeWidth="1.5" />
            <polygon points="32,14 50,32 32,50 14,32" fill="#0ca644" opacity="0.85" />
            <polygon points="32,14 48,30 32,32 16,30" fill="#ffffff" opacity="0.35" />
            <circle cx="28" cy="21" r="2.8" fill="#ffffff" opacity="0.9" />
          </svg>
        );
      case 3:
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]">
            <defs>
              <linearGradient id="topazA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#fff7a8" />
                <stop offset="45%" stopColor="#f5b800" />
                <stop offset="100%" stopColor="#854d00" />
              </linearGradient>
            </defs>
            <rect x="8" y="8" width="48" height="48" rx="12" fill="url(#topazA)" stroke="#fff3a1" strokeWidth="1.5" />
            <rect x="16" y="16" width="32" height="32" rx="7" fill="#e09f00" opacity="0.85" />
            <polygon points="16,16 48,16 42,26 22,26" fill="#ffffff" opacity="0.5" />
            <circle cx="22" cy="21" r="3" fill="#ffffff" opacity="0.92" />
          </svg>
        );
      case 4:
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]">
            <defs>
              <linearGradient id="ameA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f8b4ff" />
                <stop offset="50%" stopColor="#c026d3" />
                <stop offset="100%" stopColor="#4a044e" />
              </linearGradient>
            </defs>
            <polygon points="32,4 50,32 32,60 14,32" fill="url(#ameA)" stroke="#f5c2ff" strokeWidth="1.5" />
            <polygon points="32,12 43,32 32,52 21,32" fill="#a21caf" opacity="0.7" />
            <polygon points="32,12 42,30 32,32 22,30" fill="#ffffff" opacity="0.45" />
            <circle cx="29" cy="21" r="2.6" fill="#ffffff" opacity="0.95" />
          </svg>
        );
      default: // Crisp Faceted Silver-White Pentagon Diamond
        return (
          <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
            <defs>
              <linearGradient id="whitePentA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="50%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
            </defs>
            <polygon points="32,4 56,22 46,58 18,58 8,22" fill="url(#whitePentA)" stroke="#f8fafc" strokeWidth="1.4" />
            <polygon points="32,14 46,26 40,48 24,48 18,26" fill="#cbd5e1" stroke="#f8fafc" strokeWidth="0.8" />
            <polygon points="32,4 8,22 18,26 32,14" fill="#ffffff" opacity="0.9" />
            <polygon points="46,26 56,22 46,58 40,48" fill="#475569" opacity="0.45" />
            <polygon points="32,14 45,25 32,29 19,25" fill="#ffffff" opacity="0.8" />
            <circle cx="27" cy="20" r="2.6" fill="#ffffff" />
          </svg>
        );
    }
  })();

  if (cell.special === "cross") {
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        {baseSvg}
        <span className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.95)] animate-pulse" />
        <span className="pointer-events-none absolute inset-x-1 top-1/2 h-0.5 -translate-y-1/2 bg-white/90 shadow-[0_0_8px_#fff]" />
        <span className="pointer-events-none absolute inset-y-1 left-1/2 w-0.5 -translate-x-1/2 bg-white/90 shadow-[0_0_8px_#fff]" />
        <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-300 text-[9px] font-black text-slate-950 shadow">
          ✚
        </span>
      </div>
    );
  }

  if (cell.special === "bomb") {
    return (
      <div className="relative h-full w-full flex items-center justify-center">
        {baseSvg}
        <span className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.95)] animate-pulse" />
        <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 text-[9px] font-black text-slate-950 shadow">
          ★
        </span>
      </div>
    );
  }

  return baseSvg;
}

function gemCountForLevel(level: number) {
  return level >= 4 ? 6 : 5;
}

function stoneCountForLevel(level: number) {
  if (level <= 1) return 0;
  return Math.min(8, (level - 1) * 2);
}

function levelGoalForLevel(level: number) {
  return 1800 + (level - 1) * 900;
}

function createLevelBoard(level: number): Board {
  const colors = gemCountForLevel(level);
  const b: Board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      let g = Math.floor(Math.random() * colors);
      while (
        (c >= 2 && b[r][c - 1]?.type === g && b[r][c - 2]?.type === g) ||
        (r >= 2 && b[r - 1][c]?.type === g && b[r - 2][c]?.type === g)
      ) {
        g = (g + 1) % colors;
      }
      b[r][c] = makeGem(g);
    }
  }

  const stones = stoneCountForLevel(level);
  let placed = 0;
  let guard = 0;
  while (placed < stones && guard < 100) {
    guard++;
    const r = 1 + Math.floor(Math.random() * (SIZE - 2));
    const c = 1 + Math.floor(Math.random() * (SIZE - 2));
    if (!b[r][c]?.stone) {
      b[r][c] = makeStone();
      placed++;
    }
  }
  return b;
}

interface MatchGroup {
  cells: [number, number][];
  type: number;
  dir: "h" | "v";
}

function findMatchGroups(b: Board): MatchGroup[] {
  const groups: MatchGroup[] = [];
  for (let r = 0; r < SIZE; r++) {
    let run: [number, number][] = [];
    for (let c = 0; c <= SIZE; c++) {
      const cell = c < SIZE ? b[r][c] : null;
      const prev = run.length > 0 ? b[run[0][0]][run[0][1]] : null;
      if (cell && !cell.stone && cell.type >= 0 && prev && cell.type === prev.type) {
        run.push([r, c]);
      } else {
        if (run.length >= 3 && prev) groups.push({ cells: run, type: prev.type, dir: "h" });
        run = cell && !cell.stone && cell.type >= 0 ? [[r, c]] : [];
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    let run: [number, number][] = [];
    for (let r = 0; r <= SIZE; r++) {
      const cell = r < SIZE ? b[r][c] : null;
      const prev = run.length > 0 ? b[run[0][0]][run[0][1]] : null;
      if (cell && !cell.stone && cell.type >= 0 && prev && cell.type === prev.type) {
        run.push([r, c]);
      } else {
        if (run.length >= 3 && prev) groups.push({ cells: run, type: prev.type, dir: "v" });
        run = cell && !cell.stone && cell.type >= 0 ? [[r, c]] : [];
      }
    }
  }
  return groups;
}

function findHintMove(b: Board): [number, number, number, number] | null {
  const dirs = [
    [0, 1],
    [1, 0],
  ];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const a = b[r][c];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= SIZE || nc >= SIZE) continue;
        const d = b[nr][nc];
        if (!a && !d) continue;
        if (a?.stone && d?.stone) continue;
        if (a && d) {
          if (a.special === "color" || d.special === "color") {
            return [r, c, nr, nc];
          }
          if (
            (a.special === "bomb" || a.special === "cross") &&
            (d.special === "bomb" || d.special === "cross")
          ) {
            return [r, c, nr, nc];
          }
        }

        const copy = b.map((row) => [...row]);
        [copy[r][c], copy[nr][nc]] = [copy[nr][nc], copy[r][c]];
        if (findMatchGroups(copy).length > 0) return [r, c, nr, nc];
      }
    }
  }
  return null;
}

export function Jewel2Game() {
  const [level, setLevel] = useState(1);
  const [board, setBoard] = useState<Board>(() => createLevelBoard(1));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [hintCells, setHintCells] = useState<Set<string>>(new Set());
  const [popping, setPopping] = useState<Set<string>>(new Set());
  const [dropping, setDropping] = useState<Set<string>>(new Set());
  const [introWave, setIntroWave] = useState(true);
  const [swapAnim, setSwapAnim] = useState<SwapAnim | null>(null);
  const [score, setScore] = useState(0);
  const [levelScore, setLevelScore] = useState(0);
  const [finishPhase, setFinishPhase] = useState(false);
  const [clearSummary, setClearSummary] = useState<LevelClearSummary | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const [rankings, setRankings] = useState<JewelRankEntry[]>([]);
  const [nickname, setNickname] = useState("플레이어");
  const [scoreSaved, setScoreSaved] = useState(false);
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [floats, setFloats] = useState<FloatingScore[]>([]);

  // Color gauges (0..5) -> every BONUS_THRESHOLD cleared earns a Bonus Jewel in the 3x3 tray
  const [colorCounts, setColorCounts] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const colorCountsRef = useRef<number[]>([0, 0, 0, 0, 0, 0]);
  const [bonusTray, setBonusTray] = useState<number[]>([]); // gem types stored in left tray (max 9)
  const bonusTrayRef = useRef<number[]>([]);
  const [activeBonusIdx, setActiveBonusIdx] = useState<number | null>(null);
  const [boardShake, setBoardShake] = useState(false);

  const floatIdRef = useRef(1);
  const dragRef = useRef<{ r: number; c: number; x: number; y: number; triggered: boolean } | null>(null);
  const queuedSwapRef = useRef<[number, number, number, number] | null>(null);
  const busyRef = useRef(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const shockwavesRef = useRef<Shockwave[]>([]);
  const beamsRef = useRef<LaserBeam[]>([]);
  const sfx = useSoundEffects(muted);

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen().catch(() => {});
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("jewel2_rankings_v1");
      if (saved) setRankings(JSON.parse(saved));
      const savedNick = localStorage.getItem("jewel2_nickname_v1");
      if (savedNick) setNickname(savedNick);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveBonusIdx(null);
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  // Initial staggered cascade intro on mount
  useEffect(() => {
    sfx.introCascade();
    const id = setTimeout(() => setIntroWave(false), 950);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bonusTrayRef.current = bonusTray;
  }, [bonusTray]);

  const levelGoal = levelGoalForLevel(level);
  const progressPct = Math.min(100, Math.round((levelScore / levelGoal) * 100));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const rad = k % 2 === 0 ? r : r * 0.35;
        const ang = (Math.PI / 4) * k;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw sweeping cross-laser beams (3x3 L/T bonus)
      const beams = beamsRef.current;
      for (let i = beams.length - 1; i >= 0; i--) {
        const b = beams[i];
        b.progress = Math.min(1, b.progress + 0.085);
        if (b.progress >= 0.65) b.alpha -= 0.06;
        if (b.alpha <= 0.02) {
          beams.splice(i, 1);
          continue;
        }
        const span = b.progress * canvas.width;
        ctx.save();
        ctx.globalAlpha = b.alpha;
        ctx.strokeStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 22;
        ctx.lineCap = "round";
        // Outer glow beam
        ctx.lineWidth = 18 * b.alpha;
        ctx.beginPath();
        ctx.moveTo(b.cx - span, b.cy);
        ctx.lineTo(b.cx + span, b.cy);
        ctx.moveTo(b.cx, b.cy - span);
        ctx.lineTo(b.cx, b.cy + span);
        ctx.stroke();
        // White hot core
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 6 * b.alpha;
        ctx.stroke();
        ctx.restore();
      }

      // Draw expanding shockwaves
      const waves = shockwavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += (w.maxRadius - w.radius) * 0.14;
        w.alpha -= 0.032;
        if (w.alpha <= 0.02) {
          waves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = w.alpha;
        ctx.strokeStyle = w.color;
        ctx.lineWidth = w.lineWidth;
        ctx.shadowColor = w.color;
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.trail && p.tx !== undefined && p.ty !== undefined) {
          p.x += (p.tx - p.x) * 0.08 + p.vx;
          p.y += (p.ty - p.y) * 0.08 + p.vy;
          p.vx *= 0.92;
          p.vy *= 0.92;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.1;
        }
        p.alpha -= p.decay;
        if (p.alpha <= 0.02) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 14;
        if (p.star) {
          drawStar(p.x, p.y, p.size * 1.7);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const spawnBurst = useCallback((cells: Set<string>, currentBoard: Board, isExplosion = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cellW = canvas.width / SIZE;
    const cellH = canvas.height / SIZE;

    if (isExplosion) {
      setBoardShake(true);
      setTimeout(() => setBoardShake(false), 320);
    }

    let waveCount = 0;
    cells.forEach((key) => {
      const [r, c] = key.split(",").map(Number);
      const cx = (c + 0.5) * cellW;
      const cy = (r + 0.5) * cellH;
      const cell = currentBoard[r]?.[c];
      const color = cell && cell.type >= 0 ? GEM_COLORS[cell.type] : "#fbbf24";

      if (waveCount < (isExplosion ? 3 : 2)) {
        waveCount++;
        shockwavesRef.current.push({
          x: cx,
          y: cy,
          radius: 8,
          maxRadius: isExplosion ? 150 : 62,
          color: isExplosion ? "#fde047" : color,
          alpha: 0.9,
          lineWidth: isExplosion ? 4 : 2.5,
        });
      }

      const count = isExplosion ? 18 : 11;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = (isExplosion ? 2.6 : 1.4) + Math.random() * 3.2;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.1,
          size: (isExplosion ? 3.2 : 2.3) + Math.random() * 2.5,
          color: i % 3 === 0 ? "#ffffff" : color,
          alpha: 1,
          decay: 0.017 + Math.random() * 0.01,
          star: i % 2 === 0,
        });
      }

      for (let i = 0; i < 3; i++) {
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
          size: 3 + Math.random() * 2,
          color: i % 2 === 0 ? "#f9a8d4" : "#fef08a",
          alpha: 1,
          decay: 0.015,
          trail: true,
          tx: 24,
          ty: 24,
        });
      }
    });
  }, []);

  const addFloat = useCallback((r: number, c: number, text: string, combo: number) => {
    const fid = floatIdRef.current++;
    setFloats((prev) => [...prev, { id: fid, r, c, text, combo }]);
    setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== fid));
    }, 1200);
  }, []);

  const recordClearedColors = useCallback(
    (cells: Set<string>, curBoard: Board) => {
      const added = [0, 0, 0, 0, 0, 0];
      cells.forEach((key) => {
        const [r, c] = key.split(",").map(Number);
        const cell = curBoard[r]?.[c];
        if (cell && !cell.stone && cell.type >= 0 && cell.type < 6) {
          added[cell.type]++;
        }
      });

      const earned: number[] = [];
      const next = [...colorCountsRef.current];
      for (let i = 0; i < 6; i++) {
        next[i] += added[i];
        while (next[i] >= BONUS_THRESHOLD) {
          next[i] -= BONUS_THRESHOLD;
          earned.push(i);
        }
      }
      colorCountsRef.current = next;
      setColorCounts(next);

      if (earned.length > 0) {
        sfx.bonusEarn();
        setBonusTray((prev) => {
          const nextTray = [...prev, ...earned].slice(0, 9);
          bonusTrayRef.current = nextTray;
          return nextTray;
        });
      }
    },
    [sfx]
  );

  const checkPostTurnState = useCallback(
    (curBoard: Board, isFinish: boolean, curLevel: number) => {
      const hasMove = findHintMove(curBoard) !== null;
      if (isFinish && !hasMove) {
        let emptyCount = 0;
        for (let r = 0; r < SIZE; r++) {
          for (let c = 0; c < SIZE; c++) {
            if (!curBoard[r][c]) emptyCount++;
          }
        }
        // If board is 100% cleared, immediately clear level and carry over remaining Bonus Jewels!
        if (emptyCount < SIZE * SIZE && bonusTrayRef.current.length > 0) {
          addFloat(3.5, 3.5, "Bonus Jewels를\n모두 사용하세요", 2);
          return;
        }
        const emptyBonus = emptyCount * 100 * curLevel;
        setScore((s) => s + emptyBonus);
        sfx.levelUp();
        setClearSummary({
          level: curLevel,
          emptyCount,
          emptyBonus,
          perfectClear: emptyCount === SIZE * SIZE,
        });
        return;
      }

      if (!isFinish && !hasMove) {
        if (bonusTrayRef.current.length > 0) {
          addFloat(3.5, 3.5, "이동할 수가 없습니다!\nBonus Jewels를 사용하세요", 2);
          return;
        }
        sfx.invalid();
        setGameOver(true);
        setScoreSaved(false);
      }
    },
    [addFloat, sfx]
  );

  const resolveBoard = useCallback(
    async (
      startBoard: Board,
      initialCleared?: Set<string>,
      pivot?: [number, number],
      isInitialExplosion = false
    ) => {
      setBusy(true);
      let cur = startBoard.map((row) => [...row]);
      let combo = 0;
      let curLevelScore = levelScore;
      let isFinish = finishPhase;
      const colors = gemCountForLevel(level);

      const applyGravity = (b: Board, refill: boolean) => {
        const droppedSet = new Set<string>();
        for (let c = 0; c < SIZE; c++) {
          let write = SIZE - 1;
          for (let r = SIZE - 1; r >= 0; r--) {
            if (b[r][c] !== null) {
              if (write !== r) droppedSet.add(`${write},${c}`);
              b[write][c] = b[r][c];
              if (write !== r) b[r][c] = null;
              write--;
            }
          }
          if (refill) {
            for (let r = write; r >= 0; r--) {
              b[r][c] = makeGem(Math.floor(Math.random() * colors));
              droppedSet.add(`${r},${c}`);
            }
          }
        }
        return droppedSet;
      };

      if (initialCleared && initialCleared.size > 0) {
        combo++;
        recordClearedColors(initialCleared, cur);
        const pts = initialCleared.size * 60;
        curLevelScore += pts;
        setScore((s) => s + pts);
        setLevelScore(curLevelScore);
        if (!isFinish && curLevelScore >= levelGoal) {
          isFinish = true;
          setFinishPhase(true);
        }
        addFloat(pivot?.[0] ?? 3, pivot?.[1] ?? 3, `+${pts} SPECIAL!`, 3);

        // Sequential dramatic pop for Color Blaster / Special activations!
        const ordered = Array.from(initialCleared);
        const stepPop = new Set<string>();
        const stepDelay = ordered.length > 10 ? 45 : 65;
        for (let i = 0; i < ordered.length; i++) {
          const key = ordered[i];
          stepPop.add(key);
          setPopping(new Set(stepPop));
          spawnBurst(new Set([key]), cur, i === 0 || isInitialExplosion);
          if (i % 2 === 0) sfx.match(Math.min(7, 1 + Math.floor(i / 2)));
          await new Promise((res) => setTimeout(res, stepDelay));
        }
        await new Promise((res) => setTimeout(res, 160));

        initialCleared.forEach((key) => {
          const [r, c] = key.split(",").map(Number);
          cur[r][c] = null;
        });
        const droppedSet = applyGravity(cur, !isFinish);
        setPopping(new Set());
        setDropping(droppedSet);
        setBoard(cur.map((r) => [...r]));
        await new Promise((res) => setTimeout(res, 430));
        setDropping(new Set());
      }

      while (true) {
        const groups = findMatchGroups(cur);
        if (groups.length === 0) break;

        combo++;
        const toClear = new Set<string>();
        const spawns: { r: number; c: number; cell: Cell }[] = [];
        const spawnedKeys = new Set<string>();
        let bombTriggered = false;

        // Detect L/T intersections (horizontal + vertical groups sharing a cell -> Bomb!)
        const cellHitCount = new Map<string, number>();
        for (const g of groups) {
          g.cells.forEach(([r, c]) => {
            const k = `${r},${c}`;
            toClear.add(k);
            cellHitCount.set(k, (cellHitCount.get(k) ?? 0) + 1);
          });
        }
        cellHitCount.forEach((count, key) => {
          if (count >= 2 && !spawnedKeys.has(key)) {
            const [r, c] = key.split(",").map(Number);
            const t = cur[r]?.[c]?.type ?? 0;
            spawns.push({ r, c, cell: makeGem(t, "cross") });
            spawnedKeys.add(key);
          }
        });

        const p = pivot;
        for (const g of groups) {
          if (g.cells.length >= 5) {
            const [sr, sc] =
              p && g.cells.some(([r, c]) => r === p[0] && c === p[1])
                ? p
                : g.cells[Math.floor(g.cells.length / 2)];
            const sk = `${sr},${sc}`;
            if (!spawnedKeys.has(sk)) {
              spawns.push({ r: sr, c: sc, cell: makeGem(-2, "color") });
              spawnedKeys.add(sk);
            }
          } else if (g.cells.length === 4) {
            const [sr, sc] =
              p && g.cells.some(([r, c]) => r === p[0] && c === p[1])
                ? p
                : g.cells[1];
            const sk = `${sr},${sc}`;
            if (!spawnedKeys.has(sk)) {
              spawns.push({ r: sr, c: sc, cell: makeGem(g.type, "bomb") });
              spawnedKeys.add(sk);
            }
          }
        }

        // Expand Bomb (3x3) and Cross (full row + full col) explosions (both destroy Stones!)
        const queue = Array.from(toClear);
        while (queue.length > 0) {
          const key = queue.shift()!;
          const [r, c] = key.split(",").map(Number);
          const cell = cur[r]?.[c];
          if (cell?.special === "bomb") {
            bombTriggered = true;
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                const nr = r + dr;
                const nc = c + dc;
                if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && cur[nr][nc]) {
                  const nk = `${nr},${nc}`;
                  if (!toClear.has(nk)) {
                    toClear.add(nk);
                    queue.push(nk);
                  }
                }
              }
            }
          } else if (cell?.special === "cross") {
            bombTriggered = true;
            const canvas = canvasRef.current;
            if (canvas) {
              beamsRef.current.push({
                cx: ((c + 0.5) / SIZE) * canvas.width,
                cy: ((r + 0.5) / SIZE) * canvas.height,
                progress: 0.05,
                color: "#22d3ee",
                alpha: 1,
              });
            }
            for (let i = 0; i < SIZE; i++) {
              if (cur[r][i]) {
                const rk = `${r},${i}`;
                if (!toClear.has(rk)) {
                  toClear.add(rk);
                  queue.push(rk);
                }
              }
              if (cur[i][c]) {
                const ck = `${i},${c}`;
                if (!toClear.has(ck)) {
                  toClear.add(ck);
                  queue.push(ck);
                }
              }
            }
          }
        }

        if (bombTriggered) sfx.bomb();
        else sfx.match(combo);

        recordClearedColors(toClear, cur);
        spawnBurst(toClear, cur, bombTriggered);
        setPopping(new Set(toClear));

        let avgR = 0;
        let avgC = 0;
        toClear.forEach((key) => {
          const [r, c] = key.split(",").map(Number);
          avgR += r;
          avgC += c;
        });
        avgR = Math.round(avgR / toClear.size);
        avgC = Math.round(avgC / toClear.size);

        const pts = toClear.size * 35 * combo;
        curLevelScore += pts;
        setScore((s) => s + pts);
        setLevelScore(curLevelScore);
        if (!isFinish && curLevelScore >= levelGoal) {
          isFinish = true;
          setFinishPhase(true);
        }

        addFloat(
          avgR,
          avgC,
          bombTriggered ? `💥 +${pts}` : combo > 1 ? `+${pts} x${combo}` : `+${pts}`,
          combo
        );

        await new Promise((res) => setTimeout(res, 360));

        toClear.forEach((key) => {
          const [r, c] = key.split(",").map(Number);
          cur[r][c] = null;
        });
        spawns.forEach((sp) => {
          cur[sp.r][sp.c] = sp.cell;
        });

        const droppedSet = applyGravity(cur, !isFinish);
        setPopping(new Set());
        setDropping(droppedSet);
        setBoard(cur.map((r) => [...r]));
        await new Promise((res) => setTimeout(res, 420));
        setDropping(new Set());
        pivot = undefined;
      }

      setBusy(false);
      checkPostTurnState(cur, isFinish, level);
    },
    [addFloat, checkPostTurnState, finishPhase, level, levelGoal, levelScore, recordClearedColors, sfx, spawnBurst]
  );

  const attemptSwap = useCallback(
    async (r1: number, c1: number, r2: number, c2: number) => {
      if (busy || clearSummary) return;
      if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

      const a = board[r1][c1];
      const b = board[r2][c2];
      if ((!a && !b) || (a?.stone && b?.stone)) {
        sfx.invalid();
        return;
      }

      setBusy(true);
      setSelected(null);
      setActiveBonusIdx(null);
      setHintCells(new Set());
      sfx.swap();

      // Smooth 280ms slide
      setSwapAnim({ r1, c1, r2, c2 });
      await new Promise((res) => setTimeout(res, 280));

      const swapped = board.map((row) => [...row]);
      [swapped[r1][c1], swapped[r2][c2]] = [swapped[r2][c2], swapped[r1][c1]];

      // Color Blaster swapped with any gem OR stone -> clear all of that color (or all stones!)
      if (a && b && (a.special === "color" || b.special === "color")) {
        setSwapAnim(null);
        setBoard(swapped);
        sfx.colorBlast();
        const cleared = new Set<string>([`${r1},${c1}`, `${r2},${c2}`]);
        const other = a.special === "color" ? b : a;
        const bothColor = a.special === "color" && b.special === "color";
        for (let r = 0; r < SIZE; r++) {
          for (let c = 0; c < SIZE; c++) {
            const cell = swapped[r][c];
            if (!cell) continue;
            if (
              bothColor ||
              (other.stone ? !!cell.stone : !cell.stone && cell.type === other.type)
            ) {
              cleared.add(`${r},${c}`);
            }
          }
        }
        await resolveBoard(swapped, cleared, [r2, c2], true);
        return;
      }

      // Bomb/Cross + Bomb/Cross -> 5x5 + full cross mega explosion
      if (
        a &&
        b &&
        (a.special === "bomb" || a.special === "cross") &&
        (b.special === "bomb" || b.special === "cross")
      ) {
        setSwapAnim(null);
        setBoard(swapped);
        sfx.bomb();
        const cleared = new Set<string>();
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const nr = r2 + dr;
            const nc = c2 + dc;
            if (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && swapped[nr][nc]) {
              cleared.add(`${nr},${nc}`);
            }
          }
        }
        for (let i = 0; i < SIZE; i++) {
          if (swapped[r2][i]) cleared.add(`${r2},${i}`);
          if (swapped[i][c2]) cleared.add(`${i},${c2}`);
        }
        await resolveBoard(swapped, cleared, [r2, c2], true);
        return;
      }

      if (findMatchGroups(swapped).length === 0) {
        sfx.invalid();
        setSwapAnim(null);
        await new Promise((res) => setTimeout(res, 280));
        setBusy(false);
        return;
      }

      setSwapAnim(null);
      setBoard(swapped);
      await resolveBoard(swapped, undefined, [r2, c2]);
    },
    [board, busy, clearSummary, resolveBoard, sfx]
  );

  // Place a Bonus Jewel from left tray onto any non-stone board cell
  const handlePlaceBonus = async (r: number, c: number) => {
    if (activeBonusIdx === null || busy || clearSummary) return;
    const cell = board[r][c];
    if (cell?.stone) {
      sfx.invalid();
      return;
    }
    const gemType = bonusTray[activeBonusIdx];
    if (gemType === undefined) return;

    sfx.bonusEarn();
    const nextTray = bonusTray.filter((_, i) => i !== activeBonusIdx);
    bonusTrayRef.current = nextTray;
    setBonusTray(nextTray);
    setActiveBonusIdx(null);

    const nextBoard = board.map((row) => [...row]);
    nextBoard[r][c] = makeGem(gemType);
    setBoard(nextBoard);
    await new Promise((res) => setTimeout(res, 220));
    await resolveBoard(nextBoard, undefined, [r, c]);
  };

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    if (clearSummary) return;
    if (activeBonusIdx !== null) {
      if (!busy) handlePlaceBonus(r, c);
      return;
    }
    const cell = board[r][c];
    if (!cell) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { r, c, x: e.clientX, y: e.clientY, triggered: false };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.triggered || clearSummary) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const threshold = 20;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    d.triggered = true;
    let nr = d.r;
    let nc = d.c;
    if (Math.abs(dx) > Math.abs(dy)) nc += dx > 0 ? 1 : -1;
    else nr += dy > 0 ? 1 : -1;

    if (busyRef.current) {
      // Queue multi-move while current explosion/cascade is animating!
      queuedSwapRef.current = [d.r, d.c, nr, nc];
      sfx.select();
    } else {
      attemptSwap(d.r, d.c, nr, nc);
    }
  };

  // Auto-run queued multi-move as soon as current cascade finishes
  useEffect(() => {
    if (!busy && !clearSummary && queuedSwapRef.current) {
      const [r1, c1, r2, c2] = queuedSwapRef.current;
      queuedSwapRef.current = null;
      attemptSwap(r1, c1, r2, c2);
    }
  }, [attemptSwap, busy, clearSummary]);

  const handlePointerUp = (r: number, c: number) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d || d.triggered || busy || clearSummary) return;

    setHintCells(new Set());
    if (!selected) {
      sfx.select();
      setSelected([r, c]);
      return;
    }
    const [sr, sc] = selected;
    if (sr === r && sc === c) {
      setSelected(null);
      return;
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) === 1) {
      attemptSwap(sr, sc, r, c);
    } else {
      sfx.select();
      setSelected([r, c]);
    }
  };

  const handleNextLevel = () => {
    const nextLv = level + 1;
    const colors = gemCountForLevel(nextLv);
    // Level-up gift: grant 1 random Bonus Jewel into the left tray!
    const giftGem = Math.floor(Math.random() * 5);
    setBonusTray((prev) => {
      const nextTray = [...prev, giftGem].slice(0, 9);
      bonusTrayRef.current = nextTray;
      return nextTray;
    });
    const nextBoard: Board = board.map((row) => [...row]);
    const newlyDropped = new Set<string>();

    // Keep all leftover gems/stones at the bottom and fill empty spaces above with new gems!
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (nextBoard[r][c] === null) {
          let g = Math.floor(Math.random() * colors);
          let guard = 0;
          while (
            guard < 12 &&
            ((c >= 2 && nextBoard[r][c - 1]?.type === g && nextBoard[r][c - 2]?.type === g) ||
              (r >= 2 && nextBoard[r - 1][c]?.type === g && nextBoard[r - 2][c]?.type === g))
          ) {
            g = (g + 1) % colors;
            guard++;
          }
          nextBoard[r][c] = makeGem(g);
          newlyDropped.add(`${r},${c}`);
        }
      }
    }

    // Add 1~2 new stone blocks among newly dropped upper cells on Level 2+
    const newStones = Math.min(2, newlyDropped.size);
    const dropArr = Array.from(newlyDropped);
    for (let i = 0; i < newStones; i++) {
      const pick = dropArr[Math.floor(Math.random() * dropArr.length)];
      if (pick) {
        const [sr, sc] = pick.split(",").map(Number);
        nextBoard[sr][sc] = makeStone();
      }
    }

    setLevel(nextLv);
    setBoard(nextBoard);
    setDropping(newlyDropped);
    setIntroWave(true);
    setTimeout(() => {
      setDropping(new Set());
      setIntroWave(false);
    }, 950);
    setLevelScore(0);
    setFinishPhase(false);
    setClearSummary(null);
    setSelected(null);
    setActiveBonusIdx(null);
    setHintCells(new Set());
    sfx.levelUp();
    setTimeout(() => sfx.introCascade(), 180);
  };

  const handleSaveScore = () => {
    if (scoreSaved) return;
    const entry: JewelRankEntry = {
      nickname: nickname.trim() || "플레이어",
      score,
      level,
      date: new Date().toLocaleDateString("ko-KR"),
    };
    const next = [...rankings, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    setRankings(next);
    setScoreSaved(true);
    try {
      localStorage.setItem("jewel2_rankings_v1", JSON.stringify(next));
      localStorage.setItem("jewel2_nickname_v1", entry.nickname);
    } catch {
      // ignore
    }
  };

  const handleNewGame = () => {
    setLevel(1);
    setBoard(createLevelBoard(1));
    setScore(0);
    setLevelScore(0);
    colorCountsRef.current = [0, 0, 0, 0, 0, 0];
    setColorCounts([0, 0, 0, 0, 0, 0]);
    bonusTrayRef.current = [];
    setBonusTray([]);
    setActiveBonusIdx(null);
    setFinishPhase(false);
    setClearSummary(null);
    setGameOver(false);
    setScoreSaved(false);
    setSelected(null);
    setHintCells(new Set());
    setIntroWave(true);
    setTimeout(() => setIntroWave(false), 950);
    sfx.introCascade();
  };

  const handleHint = () => {
    if (busy || clearSummary) return;
    const move = findHintMove(board);
    if (move) {
      sfx.select();
      setHintCells(new Set([`${move[0]},${move[1]}`, `${move[2]},${move[3]}`]));
    }
  };

  const getSwapTransform = (r: number, c: number) => {
    if (!swapAnim) return undefined;
    if (swapAnim.r1 === r && swapAnim.c1 === c) {
      return `translate(${(swapAnim.c2 - swapAnim.c1) * 108}%, ${(swapAnim.r2 - swapAnim.r1) * 108}%)`;
    }
    if (swapAnim.r2 === r && swapAnim.c2 === c) {
      return `translate(${(swapAnim.c1 - swapAnim.c2) * 108}%, ${(swapAnim.r1 - swapAnim.r2) * 108}%)`;
    }
    return undefined;
  };

  return (
    <div
      ref={rootRef}
      className="relative flex items-center justify-center overflow-hidden rounded-3xl border border-indigo-400/30 bg-[radial-gradient(ellipse_at_top,#2a1668_0%,#120a33_55%,#09051c_100%)] p-4 sm:p-6 shadow-[0_24px_70px_rgba(12,6,48,0.85)] select-none"
    >
      <style>{`
        @keyframes jewelDrop {
          0% { transform: translateY(-85%); }
          75% { transform: translateY(5%); }
          100% { transform: translateY(0); }
        }
        @keyframes floatScoreUp {
          0% { transform: translate(-50%, -50%) scale(0.7); opacity: 0; }
          20% { transform: translate(-50%, -85%) scale(1.15); opacity: 1; }
          100% { transform: translate(-50%, -190%) scale(1); opacity: 0; }
        }
        @keyframes boardShake {
          0%, 100% { transform: translate(0, 0); }
          20% { transform: translate(-4px, 3px); }
          40% { transform: translate(4px, -3px); }
          60% { transform: translate(-3px, -2px); }
          80% { transform: translate(3px, 2px); }
        }
        @keyframes jewelIntroDrop {
          0% { transform: translateY(-280%) scale(0.75); opacity: 0; }
          75% { transform: translateY(8%) scale(1.04); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        .animate-jewel-intro {
          animation: jewelIntroDrop 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .animate-jewel-drop { animation: jewelDrop 0.42s cubic-bezier(0.22, 1, 0.36, 1); }
        .animate-score-up { animation: floatScoreUp 1.2s ease-out forwards; }
        .animate-board-shake { animation: boardShake 0.32s ease-in-out; }
      `}</style>

      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 22%, #fff, transparent), radial-gradient(1.5px 1.5px at 78% 14%, #c4b5fd, transparent), radial-gradient(2px 2px at 42% 82%, #f9a8d4, transparent), radial-gradient(1px 1px at 88% 68%, #fff, transparent)",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[920px] grid gap-4 lg:gap-6 lg:grid-cols-[235px_1fr] items-center">
        {/* Mobile-only compact top HUD so the 8x8 board fits on the first screen without scrolling! */}
        <div className="flex lg:hidden items-center justify-between gap-2 rounded-2xl border border-violet-400/35 bg-indigo-950/80 px-3.5 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div>
              <div className="text-[10px] font-bold uppercase text-violet-300 leading-none">Score</div>
              <div className="text-lg font-black text-white leading-tight">{score.toLocaleString()}</div>
            </div>
            <span className="rounded-full bg-violet-500/25 px-2 py-0.5 text-[11px] font-bold text-violet-200">
              Lv.{level}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={handleHint} className="rounded-xl bg-violet-900/70 p-2 text-amber-300" title="힌트">
              <Lightbulb className="h-4 w-4" />
            </button>
            <button type="button" onClick={handleNewGame} className="rounded-xl bg-violet-900/70 p-2 text-cyan-300" title="새 게임">
              <RotateCcw className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => setMuted((m) => !m)} className="rounded-xl bg-violet-900/70 p-2 text-emerald-300" title="사운드">
              {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Left Cosmic HUD (Desktop: left column, Mobile: compact below board via order-2) */}
        <div className="order-2 lg:order-1 flex flex-col gap-3">
          <div className="hidden lg:block rounded-2xl border border-violet-400/35 bg-indigo-950/75 p-4 text-center shadow-inner backdrop-blur-md">
            <div className="text-xs font-semibold uppercase tracking-widest text-violet-300">Score</div>
            <div className="mt-1 text-3xl font-black tracking-tight text-white drop-shadow">
              {score.toLocaleString()}
            </div>
            <div className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
              <Sparkles className="h-3 w-3 text-amber-300" />
              Level {level}
            </div>
          </div>

          {/* Color Gauges -> Bonus Jewels Tray */}
          <div className="rounded-2xl border border-violet-400/30 bg-indigo-950/70 p-3.5 space-y-2.5 backdrop-blur-md">
            <div className="space-y-1.5">
              {[
                { type: 0, bar: "from-rose-500 to-pink-400" },
                { type: 1, bar: "from-blue-500 to-cyan-400" },
                { type: 4, bar: "from-fuchsia-500 to-purple-400" },
              ].map((g) => (
                <div key={g.type} className="flex items-center gap-2">
                  <div className="h-6 w-6 shrink-0">
                    <GemSvg cell={makeGem(g.type)} />
                  </div>
                  <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-slate-950/80 ring-1 ring-violet-400/30">
                    <div
                      className={`h-full bg-gradient-to-r ${g.bar} transition-all duration-300`}
                      style={{ width: `${Math.min(100, (colorCounts[g.type] / BONUS_THRESHOLD) * 100)}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow">
                      {colorCounts[g.type]}/{BONUS_THRESHOLD}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Bonus Jewels 3x3 Tray */}
            <div className="pt-1 border-t border-violet-400/20">
              <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300 mb-1.5">
                <span>Bonus Jewels</span>
              </div>
              <div className="grid grid-cols-9 lg:grid-cols-3 gap-1.5 rounded-xl bg-slate-950/70 p-2 ring-1 ring-violet-400/25">
                {Array.from({ length: 9 }).map((_, idx) => {
                  const gemType = bonusTray[idx];
                  const isActive = activeBonusIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={gemType === undefined || busy}
                      onClick={() => {
                        sfx.select();
                        setSelected(null);
                        setActiveBonusIdx(isActive ? null : idx);
                      }}
                      className={`aspect-square rounded-lg flex items-center justify-center p-1 transition ${
                        gemType !== undefined
                          ? isActive
                            ? "bg-amber-400/30 ring-2 ring-amber-300 scale-105"
                            : "bg-indigo-900/70 hover:bg-violet-700/60 cursor-pointer"
                          : "bg-indigo-950/50 cursor-default"
                      }`}
                    >
                      {gemType !== undefined && <GemSvg cell={makeGem(gemType)} />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Buttons (Desktop only; mobile uses compact top bar) */}
          <div className="hidden lg:grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={handleNewGame}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-violet-400/30 bg-violet-900/50 py-2.5 text-[10px] font-bold text-white hover:bg-violet-800/70 transition"
            >
              <RotateCcw className="h-4 w-4 text-cyan-300" />
              새 게임
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-violet-400/30 bg-violet-900/50 py-2.5 text-[10px] font-bold text-white hover:bg-violet-800/70 transition"
            >
              <Lightbulb className="h-4 w-4 text-amber-300" />
              힌트
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-violet-400/30 bg-violet-900/50 py-2.5 text-[10px] font-bold text-white hover:bg-violet-800/70 transition"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
              {muted ? "음소거" : "사운드"}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-violet-400/30 bg-violet-900/50 py-2.5 text-[10px] font-bold text-white hover:bg-violet-800/70 transition"
            >
              <Maximize2 className="h-4 w-4 text-violet-200" />
              전체화면
            </button>
            {/* Game Over + Score Save Overlay */}
            {gameOver && (
              <div className="absolute inset-0 z-30 flex items-center justify-center rounded-3xl bg-slate-950/85 p-6 backdrop-blur-md">
                <div className="w-full max-w-xs rounded-3xl border border-rose-400/40 bg-gradient-to-b from-indigo-950 to-slate-950 p-6 text-center shadow-2xl space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
                    <Trophy className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">게임 오버!</h2>
                    <p className="mt-1 text-xs text-slate-300">더 이상 이동할 수 있는 보석이 없습니다.</p>
                  </div>
                  <div className="rounded-2xl bg-black/40 p-3.5 text-sm space-y-1.5">
                    <div className="flex justify-between text-slate-300">
                      <span>도달 레벨</span>
                      <span className="font-bold text-violet-300">Level {level}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>최종 점수</span>
                      <span className="font-black text-amber-300">{score.toLocaleString()}점</span>
                    </div>
                  </div>
                  {!scoreSaved ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        maxLength={12}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="닉네임 입력"
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-center text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSaveScore}
                        className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:brightness-110 transition"
                      >
                        🏆 랭킹에 기록하기
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-emerald-500/20 py-2 text-xs font-bold text-emerald-300">
                      ✓ 랭킹에 기록되었습니다!
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleNewGame}
                    className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
                  >
                    새 게임 시작하기
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Ranking Leaderboard */}
          {rankings.length > 0 && (
            <div className="w-full max-w-[520px] rounded-2xl border border-violet-400/25 bg-indigo-950/65 p-4 space-y-2 backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Award className="h-4 w-4" />
                Jewel 2 명예의 전당 TOP {Math.min(5, rankings.length)}
              </div>
              <div className="divide-y divide-white/5 text-xs">
                {rankings.slice(0, 5).map((r, i) => (
                  <div key={`${r.nickname}-${r.score}-${i}`} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-12 shrink-0 whitespace-nowrap font-black text-amber-300">
                        {i === 0 ? "👑 1위" : `${i + 1}위`}
                      </span>
                      <span className="font-bold text-white">{r.nickname}</span>
                      <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-200">
                        Lv.{r.level}
                      </span>
                    </div>
                    <span className="font-mono font-black text-amber-300">
                      {r.score.toLocaleString()}점
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Board Area (Desktop: right column, Mobile: immediately visible at top via order-1) */}
        <div className="order-1 lg:order-2 flex flex-col items-center gap-3">
          {/* Top Level Progress Bar */}
          <div className="w-full max-w-[min(76vh,600px)] space-y-1">
            <div className="flex items-center justify-between text-xs font-bold px-1">
              <span className={finishPhase ? "text-amber-300 animate-pulse" : "text-violet-200"}>
                {finishPhase ? `✨ Level ${level} 피니시 단계 (남은 보석 정리)` : `Level ${level}`}
              </span>
              <span className="text-violet-200">{progressPct}%</span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full border border-violet-400/40 bg-indigo-950/90 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  finishPhase
                    ? "bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 shadow-[0_0_14px_rgba(251,191,36,0.9)]"
                    : "bg-gradient-to-r from-cyan-400 via-sky-300 to-fuchsia-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
                }`}
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>

          {/* 8x8 Jewel Board */}
          <div
            className={`relative w-full max-w-[min(76vh,600px)] aspect-square rounded-3xl border-2 bg-[radial-gradient(circle_at_50%_30%,#27166e_0%,#130a3b_75%,#0b0626_100%)] p-3 shadow-[0_0_55px_rgba(139,92,246,0.5),inset_0_0_28px_rgba(12,7,45,0.95)] touch-none transition ${
              activeBonusIdx !== null ? "border-amber-300 ring-2 ring-amber-400/50" : "border-violet-300/50"
            } ${boardShake ? "animate-board-shake" : ""}`}
          >
            {/* Ornate Corner Diamonds */}
            <span className="pointer-events-none absolute -top-2 -left-2 h-4 w-4 rotate-45 rounded-xs border border-amber-200 bg-gradient-to-br from-cyan-300 to-indigo-500 shadow-[0_0_10px_#38bdf8]" />
            <span className="pointer-events-none absolute -top-2 -right-2 h-4 w-4 rotate-45 rounded-xs border border-amber-200 bg-gradient-to-br from-cyan-300 to-indigo-500 shadow-[0_0_10px_#38bdf8]" />
            <span className="pointer-events-none absolute -bottom-2 -left-2 h-4 w-4 rotate-45 rounded-xs border border-amber-200 bg-gradient-to-br from-fuchsia-300 to-purple-600 shadow-[0_0_10px_#e879f9]" />
            <span className="pointer-events-none absolute -bottom-2 -right-2 h-4 w-4 rotate-45 rounded-xs border border-amber-200 bg-gradient-to-br from-fuchsia-300 to-purple-600 shadow-[0_0_10px_#e879f9]" />
            <div className="grid h-full w-full grid-cols-8 grid-rows-8 gap-1">
              {board.map((row, r) =>
                row.map((cell, c) => {
                  const key = `${r},${c}`;
                  if (!cell) {
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          if (activeBonusIdx !== null) {
                            handlePlaceBonus(r, c);
                          } else if (selected && Math.abs(selected[0] - r) + Math.abs(selected[1] - c) === 1) {
                            attemptSwap(selected[0], selected[1], r, c);
                          }
                        }}
                        className={`rounded-xl transition ${
                          activeBonusIdx !== null
                            ? "bg-amber-400/15 hover:bg-amber-400/30 cursor-pointer ring-1 ring-amber-300/40"
                            : selected && Math.abs(selected[0] - r) + Math.abs(selected[1] - c) === 1
                            ? "bg-violet-400/20 hover:bg-violet-400/35 cursor-pointer ring-1 ring-violet-300/40"
                            : "bg-indigo-950/25"
                        }`}
                      />
                    );
                  }
                  const isSel = selected?.[0] === r && selected?.[1] === c;
                  const isHint = hintCells.has(key);
                  const isPop = popping.has(key);
                  const isDrop = dropping.has(key);
                  const swapTransform = getSwapTransform(r, c);
                  return (
                    <button
                      key={cell.id}
                      type="button"
                      onPointerDown={(e) => handlePointerDown(r, c, e)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={() => handlePointerUp(r, c)}
                      style={{
                        transform: swapTransform ?? "none",
                        transition: swapAnim
                          ? "transform 220ms cubic-bezier(0.25, 0.8, 0.25, 1)"
                          : "none",
                        animationDelay:
                          introWave && (dropping.size === 0 || isDrop)
                            ? `${c * 32 + (SIZE - 1 - r) * 38}ms`
                            : undefined,
                      }}
                      className={`relative flex items-center justify-center rounded-xl p-1 cursor-grab active:cursor-grabbing ${
                        isSel
                          ? "bg-violet-400/35 ring-2 ring-amber-300 scale-110 z-10 shadow-[0_0_18px_rgba(251,191,36,0.7)]"
                          : isHint
                          ? "bg-cyan-400/25 ring-2 ring-cyan-300 animate-pulse"
                          : cell.stone
                          ? "bg-slate-900/60 hover:bg-slate-800/70"
                          : "bg-indigo-950/45 hover:bg-violet-800/40"
                      } ${isPop ? "scale-125 opacity-0 transition-all duration-300" : "opacity-100"} ${
                        introWave && (dropping.size === 0 || isDrop)
                          ? "animate-jewel-intro"
                          : isDrop
                          ? "animate-jewel-drop"
                          : ""
                      }`}
                    >
                      <GemSvg cell={cell} />
                    </button>
                  );
                })
              )}
            </div>

            <canvas
              ref={canvasRef}
              width={520}
              height={520}
              className="pointer-events-none absolute inset-0 h-full w-full rounded-3xl"
            />

            {floats.map((f) => (
              <div
                key={f.id}
                className="pointer-events-none absolute z-20 text-center break-keep whitespace-pre-line sm:whitespace-nowrap font-black tracking-tight text-amber-200 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] animate-score-up"
                style={{
                  left: f.text.includes("\n") ? "50%" : `${((f.c + 0.5) / SIZE) * 100}%`,
                  top: `${((f.r + 0.5) / SIZE) * 100}%`,
                  fontSize: f.combo > 1 ? "1.25rem" : "1.05rem",
                }}
              >
                {f.text}
              </div>
            ))}

            {/* Level Clear Overlay */}
            {clearSummary && (
              <div className="absolute inset-0 z-30 flex items-center justify-center rounded-3xl bg-slate-950/80 p-6 backdrop-blur-md">
                <div className="w-full max-w-xs rounded-3xl border border-amber-400/40 bg-gradient-to-b from-indigo-900 to-slate-950 p-6 text-center shadow-2xl space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300">
                    <Trophy className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">
                      Level {clearSummary.level} 클리어!
                    </h2>
                    {clearSummary.perfectClear && (
                      <p className="mt-1 text-xs font-bold text-amber-300">✨ 퍼펙트 올 클리어!</p>
                    )}
                  </div>
                  <div className="rounded-2xl bg-black/40 p-3.5 text-sm space-y-1.5">
                    <div className="flex justify-between text-slate-300">
                      <span>비어있는 공간</span>
                      <span className="font-bold text-cyan-300">{clearSummary.emptyCount}칸</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>빈 공간 보너스</span>
                      <span className="font-bold text-amber-300">+{clearSummary.emptyBonus.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200">
                    🎁 승급 선물: Bonus Jewel +1개 지급!
                  </div>
                  <button
                    type="button"
                    onClick={handleNextLevel}
                    className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-black text-slate-950 shadow-lg hover:from-amber-300 hover:to-orange-400 transition"
                  >
                    선물 받고 Level {clearSummary.level + 1} 도전 →
                  </button>
                </div>
              </div>
            )}
            {/* Game Over + Score Save Overlay */}
            {gameOver && (
              <div className="absolute inset-0 z-30 flex items-center justify-center rounded-3xl bg-slate-950/85 p-6 backdrop-blur-md">
                <div className="w-full max-w-xs rounded-3xl border border-rose-400/40 bg-gradient-to-b from-indigo-950 to-slate-950 p-6 text-center shadow-2xl space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
                    <Trophy className="h-7 w-7" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">게임 오버!</h2>
                    <p className="mt-1 text-xs text-slate-300">더 이상 이동할 수 있는 보석이 없습니다.</p>
                  </div>
                  <div className="rounded-2xl bg-black/40 p-3.5 text-sm space-y-1.5">
                    <div className="flex justify-between text-slate-300">
                      <span>도달 레벨</span>
                      <span className="font-bold text-violet-300">Level {level}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>최종 점수</span>
                      <span className="font-black text-amber-300">{score.toLocaleString()}점</span>
                    </div>
                  </div>
                  {!scoreSaved ? (
                    <div className="space-y-2">
                      <input
                        type="text"
                        maxLength={12}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="닉네임 입력"
                        className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-center text-xs text-white focus:border-amber-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSaveScore}
                        className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:brightness-110 transition"
                      >
                        🏆 랭킹에 기록하기
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-emerald-500/20 py-2 text-xs font-bold text-emerald-300">
                      ✓ 랭킹에 기록되었습니다!
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={handleNewGame}
                    className="w-full rounded-xl border border-white/15 bg-white/10 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition"
                  >
                    새 게임 시작하기
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Ranking Leaderboard */}
          {rankings.length > 0 && (
            <div className="w-full max-w-[520px] rounded-2xl border border-violet-400/25 bg-indigo-950/65 p-4 space-y-2 backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Award className="h-4 w-4" />
                Jewel 2 명예의 전당 TOP {Math.min(5, rankings.length)}
              </div>
              <div className="divide-y divide-white/5 text-xs">
                {rankings.slice(0, 5).map((r, i) => (
                  <div key={`${r.nickname}-${r.score}-${i}`} className="flex items-center justify-between py-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-12 shrink-0 whitespace-nowrap font-black text-amber-300">
                        {i === 0 ? "👑 1위" : `${i + 1}위`}
                      </span>
                      <span className="font-bold text-white">{r.nickname}</span>
                      <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-[10px] text-violet-200">
                        Lv.{r.level}
                      </span>
                    </div>
                    <span className="font-mono font-black text-amber-300">
                      {r.score.toLocaleString()}점
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
