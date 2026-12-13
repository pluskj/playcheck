"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lightbulb, RotateCcw, Sparkles, Volume2, VolumeX } from "lucide-react";

const SIZE = 8;
const GEM_COUNT = 5; // 0: Ruby, 1: Sapphire, 2: Emerald, 3: Topaz, 4: Amethyst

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

const GEM_COLORS = ["#ff3b6b", "#2986ff", "#1fe066", "#ffd629", "#d946ef"];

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
    (freq: number, dur: number, type: OscillatorType = "sine", vol = 0.16, delay = 0) => {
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
    },
    [getCtx]
  );

  return {
    select: () => playTone(660, 0.08, "triangle", 0.12),
    swap: () => {
      playTone(440, 0.07, "sine", 0.1);
      playTone(554, 0.08, "sine", 0.1, 0.05);
    },
    invalid: () => {
      playTone(220, 0.1, "sawtooth", 0.08);
      playTone(170, 0.14, "sawtooth", 0.08, 0.08);
    },
    match: (combo: number) => {
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
      const base = scale[Math.min(combo - 1, scale.length - 1)];
      playTone(base, 0.18, "triangle", 0.16, 0);
      playTone(base * 1.25, 0.22, "sine", 0.14, 0.06);
      playTone(base * 1.5, 0.28, "sine", 0.12, 0.12);
    },
    levelUp: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        playTone(f, 0.28, "triangle", 0.16, i * 0.09)
      );
    },
  };
}

function GemSvg({ type, size = "100%" }: { type: number; size?: string | number }) {
  switch (type) {
    case 0: // Ruby Octagon
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_4px_8px_rgba(255,40,90,0.55)]">
          <defs>
            <linearGradient id="rubyA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ff8ca8" />
              <stop offset="45%" stopColor="#ef184a" />
              <stop offset="100%" stopColor="#7f0422" />
            </linearGradient>
            <linearGradient id="rubyB" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ff4d79" stopOpacity="0.1" />
            </linearGradient>
          </defs>
          <polygon points="20,6 44,6 58,20 58,44 44,58 20,58 6,44 6,20" fill="url(#rubyA)" stroke="#ffb3c6" strokeWidth="1.5" />
          <polygon points="23,14 41,14 50,23 50,41 41,50 23,50 14,41 14,23" fill="#d90b3d" opacity="0.85" />
          <polygon points="20,6 44,6 41,14 23,14" fill="#ffc2d1" opacity="0.7" />
          <polygon points="23,14 41,14 48,22 20,28" fill="url(#rubyB)" />
          <circle cx="22" cy="18" r="3" fill="#ffffff" opacity="0.9" />
        </svg>
      );
    case 1: // Sapphire Hexagon
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_4px_8px_rgba(37,130,255,0.55)]">
          <defs>
            <linearGradient id="saphA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#8fd3ff" />
              <stop offset="45%" stopColor="#1b6ef3" />
              <stop offset="100%" stopColor="#07226b" />
            </linearGradient>
          </defs>
          <polygon points="32,5 56,18 56,46 32,59 8,46 8,18" fill="url(#saphA)" stroke="#a3dcff" strokeWidth="1.5" />
          <polygon points="32,14 47,23 47,41 32,50 17,41 17,23" fill="#1357cc" opacity="0.85" />
          <polygon points="32,5 56,18 47,23 32,14" fill="#bde6ff" opacity="0.65" />
          <polygon points="32,14 47,23 32,32 17,23" fill="#ffffff" opacity="0.32" />
          <circle cx="26" cy="19" r="3" fill="#ffffff" opacity="0.9" />
        </svg>
      );
    case 2: // Emerald Diamond
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_4px_8px_rgba(16,220,96,0.55)]">
          <defs>
            <linearGradient id="emerA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#9effb8" />
              <stop offset="45%" stopColor="#10c954" />
              <stop offset="100%" stopColor="#034d20" />
            </linearGradient>
          </defs>
          <polygon points="32,4 60,32 32,60 4,32" fill="url(#emerA)" stroke="#a8ffc1" strokeWidth="1.5" />
          <polygon points="32,14 50,32 32,50 14,32" fill="#0ca644" opacity="0.85" />
          <polygon points="32,4 60,32 50,32 32,14" fill="#c9ffd8" opacity="0.55" />
          <polygon points="32,14 48,30 32,32 16,30" fill="#ffffff" opacity="0.35" />
          <circle cx="28" cy="21" r="2.8" fill="#ffffff" opacity="0.9" />
        </svg>
      );
    case 3: // Topaz Cushion
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_4px_8px_rgba(255,204,20,0.55)]">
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
    default: // Amethyst Prism
      return (
        <svg viewBox="0 0 64 64" width={size} height={size} className="pointer-events-none drop-shadow-[0_4px_8px_rgba(217,70,239,0.6)]">
          <defs>
            <linearGradient id="ameA" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f8b4ff" />
              <stop offset="50%" stopColor="#c026d3" />
              <stop offset="100%" stopColor="#4a044e" />
            </linearGradient>
          </defs>
          <polygon points="32,4 50,32 32,60 14,32" fill="url(#ameA)" stroke="#f5c2ff" strokeWidth="1.5" />
          <polygon points="32,4 32,60 14,32" fill="#e879f9" opacity="0.45" />
          <polygon points="32,12 43,32 32,52 21,32" fill="#a21caf" opacity="0.7" />
          <polygon points="32,12 42,30 32,32 22,30" fill="#ffffff" opacity="0.45" />
          <circle cx="29" cy="21" r="2.6" fill="#ffffff" opacity="0.95" />
        </svg>
      );
  }
}

function createInitialBoard(): number[][] {
  const b: number[][] = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      let g = Math.floor(Math.random() * GEM_COUNT);
      while (
        (c >= 2 && b[r][c - 1] === g && b[r][c - 2] === g) ||
        (r >= 2 && b[r - 1][c] === g && b[r - 2][c] === g)
      ) {
        g = (g + 1) % GEM_COUNT;
      }
      b[r][c] = g;
    }
  }
  return b;
}

function findMatches(b: number[][]): Set<string> {
  const matched = new Set<string>();
  for (let r = 0; r < SIZE; r++) {
    let run = 1;
    for (let c = 1; c <= SIZE; c++) {
      if (c < SIZE && b[r][c] === b[r][c - 1] && b[r][c] >= 0) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = c - run; k < c; k++) matched.add(`${r},${k}`);
        }
        run = 1;
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    let run = 1;
    for (let r = 1; r <= SIZE; r++) {
      if (r < SIZE && b[r][c] === b[r - 1][c] && b[r][c] >= 0) {
        run++;
      } else {
        if (run >= 3) {
          for (let k = r - run; k < r; k++) matched.add(`${k},${c}`);
        }
        run = 1;
      }
    }
  }
  return matched;
}

function findHintMove(b: number[][]): [number, number, number, number] | null {
  const dirs = [
    [0, 1],
    [1, 0],
  ];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < SIZE && nc < SIZE) {
          const copy = b.map((row) => [...row]);
          [copy[r][c], copy[nr][nc]] = [copy[nr][nc], copy[r][c]];
          if (findMatches(copy).size > 0) return [r, c, nr, nc];
        }
      }
    }
  }
  return null;
}

export function Jewel2Game() {
  const [board, setBoard] = useState<number[][]>(() => createInitialBoard());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [hintCells, setHintCells] = useState<Set<string>>(new Set());
  const [popping, setPopping] = useState<Set<string>>(new Set());
  const [dropping, setDropping] = useState<Set<string>>(new Set());
  const [swapAnim, setSwapAnim] = useState<SwapAnim | null>(null);
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [goals, setGoals] = useState<[number, number, number]>([0, 0, 0]);
  const [muted, setMuted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [floats, setFloats] = useState<FloatingScore[]>([]);
  const floatIdRef = useRef(1);

  // Drag tracking
  const dragRef = useRef<{ r: number; c: number; x: number; y: number; triggered: boolean } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const sfx = useSoundEffects(muted);

  const goalTarget = 8 + (level - 1) * 4;
  const levelTargetScore = level * 2500;
  const progressPct = Math.min(100, Math.round(((score % levelTargetScore) / levelTargetScore) * 100));

  // Canvas particle loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.trail && p.tx !== undefined && p.ty !== undefined) {
          p.x += (p.tx - p.x) * 0.12 + p.vx;
          p.y += (p.ty - p.y) * 0.12 + p.vy;
          p.vx *= 0.9;
          p.vy *= 0.9;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.14;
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
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const spawnBurst = useCallback((cells: Set<string>, currentBoard: number[][]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const cellW = canvas.width / SIZE;
    const cellH = canvas.height / SIZE;

    cells.forEach((key) => {
      const [r, c] = key.split(",").map(Number);
      const cx = (c + 0.5) * cellW;
      const cy = (r + 0.5) * cellH;
      const gemType = currentBoard[r]?.[c] ?? 0;
      const color = GEM_COLORS[gemType] ?? "#ffffff";

      for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.4;
        const speed = 1.6 + Math.random() * 3.4;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: 2.2 + Math.random() * 2.6,
          color: i % 3 === 0 ? "#ffffff" : color,
          alpha: 1,
          decay: 0.028 + Math.random() * 0.015,
        });
      }

      for (let i = 0; i < 4; i++) {
        particlesRef.current.push({
          x: cx + (Math.random() - 0.5) * 16,
          y: cy + (Math.random() - 0.5) * 16,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          size: 3 + Math.random() * 2,
          color: i % 2 === 0 ? "#f9a8d4" : "#fef08a",
          alpha: 1,
          decay: 0.022,
          trail: true,
          tx: 24,
          ty: 24,
        });
      }
    });
  }, []);

  const resolveCascades = useCallback(
    async (startBoard: number[][]) => {
      setBusy(true);
      let cur = startBoard.map((r) => [...r]);
      let combo = 0;

      while (true) {
        const matches = findMatches(cur);
        if (matches.size === 0) break;

        combo++;
        sfx.match(combo);
        spawnBurst(matches, cur);
        setPopping(new Set(matches));

        let g0 = 0;
        let g1 = 0;
        let g4 = 0;
        let avgR = 0;
        let avgC = 0;
        matches.forEach((key) => {
          const [r, c] = key.split(",").map(Number);
          avgR += r;
          avgC += c;
          if (cur[r][c] === 0) g0++;
          if (cur[r][c] === 1) g1++;
          if (cur[r][c] === 4) g4++;
        });
        avgR = Math.round(avgR / matches.size);
        avgC = Math.round(avgC / matches.size);

        const pts = matches.size * 30 * combo;
        const fid = floatIdRef.current++;
        setFloats((prev) => [
          ...prev,
          { id: fid, r: avgR, c: avgC, text: combo > 1 ? `+${pts} x${combo}` : `+${pts}`, combo },
        ]);
        setTimeout(() => {
          setFloats((prev) => prev.filter((f) => f.id !== fid));
        }, 850);

        setScore((s) => {
          const next = s + pts;
          if (Math.floor(next / 2500) > Math.floor(s / 2500)) {
            setLevel((lv) => lv + 1);
            sfx.levelUp();
          }
          return next;
        });

        setGoals(([a, b, c]) => [
          Math.min(goalTarget, a + g0),
          Math.min(goalTarget, b + g1),
          Math.min(goalTarget, c + g4),
        ]);

        await new Promise((res) => setTimeout(res, 220));

        // Remove & drop with drop-animation tracking
        const droppedSet = new Set<string>();
        matches.forEach((key) => {
          const [r, c] = key.split(",").map(Number);
          cur[r][c] = -1;
        });
        for (let c = 0; c < SIZE; c++) {
          let write = SIZE - 1;
          for (let r = SIZE - 1; r >= 0; r--) {
            if (cur[r][c] !== -1) {
              if (write !== r) droppedSet.add(`${write},${c}`);
              cur[write][c] = cur[r][c];
              write--;
            }
          }
          for (let r = write; r >= 0; r--) {
            cur[r][c] = Math.floor(Math.random() * GEM_COUNT);
            droppedSet.add(`${r},${c}`);
          }
        }

        setPopping(new Set());
        setDropping(droppedSet);
        setBoard(cur.map((r) => [...r]));
        await new Promise((res) => setTimeout(res, 260));
        setDropping(new Set());
      }

      setBusy(false);
    },
    [goalTarget, sfx, spawnBurst]
  );

  const attemptSwap = useCallback(
    async (r1: number, c1: number, r2: number, c2: number) => {
      if (busy) return;
      if (r2 < 0 || r2 >= SIZE || c2 < 0 || c2 >= SIZE) return;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

      setBusy(true);
      setSelected(null);
      setHintCells(new Set());
      sfx.swap();

      // Slide animation
      setSwapAnim({ r1, c1, r2, c2 });
      await new Promise((res) => setTimeout(res, 165));

      const swapped = board.map((row) => [...row]);
      [swapped[r1][c1], swapped[r2][c2]] = [swapped[r2][c2], swapped[r1][c1]];

      if (findMatches(swapped).size === 0) {
        // Invalid swap: smoothly slide back!
        sfx.invalid();
        setSwapAnim(null);
        await new Promise((res) => setTimeout(res, 165));
        setBusy(false);
        return;
      }

      setSwapAnim(null);
      setBoard(swapped);
      await resolveCascades(swapped);
    },
    [board, busy, resolveCascades, sfx]
  );

  const handlePointerDown = (r: number, c: number, e: React.PointerEvent) => {
    if (busy) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { r, c, x: e.clientX, y: e.clientY, triggered: false };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d || d.triggered || busy) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const threshold = 18;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return;

    d.triggered = true;
    let nr = d.r;
    let nc = d.c;
    if (Math.abs(dx) > Math.abs(dy)) {
      nc += dx > 0 ? 1 : -1;
    } else {
      nr += dy > 0 ? 1 : -1;
    }
    attemptSwap(d.r, d.c, nr, nc);
  };

  const handlePointerUp = (r: number, c: number) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d || d.triggered || busy) return;

    // Fallback: click-to-select / click-adjacent-to-swap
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

  const handleHint = () => {
    if (busy) return;
    const move = findHintMove(board);
    if (move) {
      sfx.select();
      setHintCells(new Set([`${move[0]},${move[1]}`, `${move[2]},${move[3]}`]));
    }
  };

  const handleNewGame = () => {
    setBoard(createInitialBoard());
    setSelected(null);
    setHintCells(new Set());
    setPopping(new Set());
    setDropping(new Set());
    setSwapAnim(null);
    setScore(0);
    setLevel(1);
    setGoals([0, 0, 0]);
    sfx.levelUp();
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
    <div className="relative overflow-hidden rounded-3xl border border-indigo-400/30 bg-[radial-gradient(ellipse_at_top,#2a1668_0%,#120a33_55%,#09051c_100%)] p-4 sm:p-6 shadow-[0_24px_70px_rgba(12,6,48,0.85)] select-none">
      <style>{`
        @keyframes jewelDrop {
          0% { transform: translateY(-65%); opacity: 0.4; }
          75% { transform: translateY(6%); opacity: 1; }
          100% { transform: translateY(0); opacity: 1; }
        }
        @keyframes floatScoreUp {
          0% { transform: translate(-50%, -50%) scale(0.7); opacity: 0; }
          20% { transform: translate(-50%, -80%) scale(1.15); opacity: 1; }
          100% { transform: translate(-50%, -180%) scale(1); opacity: 0; }
        }
        .animate-jewel-drop { animation: jewelDrop 0.25s cubic-bezier(0.22, 1, 0.36, 1); }
        .animate-score-up { animation: floatScoreUp 0.85s ease-out forwards; }
      `}</style>

      {/* Subtle Starfield */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(1.5px 1.5px at 18% 22%, #fff, transparent), radial-gradient(1.5px 1.5px at 78% 14%, #c4b5fd, transparent), radial-gradient(2px 2px at 42% 82%, #f9a8d4, transparent), radial-gradient(1px 1px at 88% 68%, #fff, transparent), radial-gradient(1.5px 1.5px at 12% 74%, #93c5fd, transparent)",
        }}
      />

      <div className="relative z-10 grid gap-5 lg:grid-cols-[210px_1fr] items-start">
        {/* Left Cosmic HUD */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-violet-400/35 bg-indigo-950/75 p-4 text-center shadow-inner backdrop-blur-md">
            <div className="text-xs font-semibold uppercase tracking-widest text-violet-300">Score</div>
            <div className="mt-1 text-3xl font-black tracking-tight text-white drop-shadow">
              {score.toLocaleString()}
            </div>
            <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200">
              <Sparkles className="h-3 w-3 text-amber-300" />
              Level {level}
            </div>
          </div>

          {/* Jewel Goals */}
          <div className="rounded-2xl border border-violet-400/30 bg-indigo-950/70 p-3.5 space-y-2.5 backdrop-blur-md">
            <div className="text-[11px] font-bold uppercase tracking-wider text-violet-300">Jewel Goals</div>
            {[
              { type: 0, val: goals[0], bar: "from-rose-500 to-pink-400" },
              { type: 1, val: goals[1], bar: "from-blue-500 to-cyan-400" },
              { type: 4, val: goals[2], bar: "from-fuchsia-500 to-purple-400" },
            ].map((g) => (
              <div key={g.type} className="flex items-center gap-2.5">
                <div className="h-7 w-7 shrink-0">
                  <GemSvg type={g.type} />
                </div>
                <div className="relative h-5 flex-1 overflow-hidden rounded-full bg-slate-950/80 ring-1 ring-violet-400/30">
                  <div
                    className={`h-full bg-gradient-to-r ${g.bar} transition-all duration-300`}
                    style={{ width: `${Math.min(100, (g.val / goalTarget) * 100)}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white drop-shadow">
                    {g.val}/{goalTarget}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleNewGame}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-violet-400/30 bg-violet-900/50 py-2.5 text-[11px] font-bold text-white hover:bg-violet-800/70 transition"
            >
              <RotateCcw className="h-4 w-4 text-cyan-300" />
              새 게임
            </button>
            <button
              type="button"
              onClick={handleHint}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-violet-400/30 bg-violet-900/50 py-2.5 text-[11px] font-bold text-white hover:bg-violet-800/70 transition"
            >
              <Lightbulb className="h-4 w-4 text-amber-300" />
              힌트
            </button>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-violet-400/30 bg-violet-900/50 py-2.5 text-[11px] font-bold text-white hover:bg-violet-800/70 transition"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
              {muted ? "음소거" : "사운드"}
            </button>
          </div>
          <p className="text-center text-[11px] text-violet-300/80">
            보석을 드래그하거나 클릭해 교환하세요
          </p>
        </div>

        {/* Right Board Area */}
        <div className="flex flex-col items-center gap-3">
          {/* Top Level Progress Bar */}
          <div className="w-full max-w-[520px] space-y-1">
            <div className="flex items-center justify-between text-xs font-bold text-violet-200 px-1">
              <span>Level {level}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full border border-violet-400/40 bg-indigo-950/90 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-fuchsia-400 shadow-[0_0_12px_rgba(56,189,248,0.8)] transition-all duration-300"
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>

          {/* 8x8 Jewel Board + Canvas Particle Overlay */}
          <div className="relative w-full max-w-[520px] aspect-square rounded-3xl border-2 border-violet-400/50 bg-[#170d47]/90 p-2.5 shadow-[0_0_40px_rgba(124,58,237,0.45),inset_0_0_24px_rgba(15,10,50,0.9)] touch-none">
            <div className="grid h-full w-full grid-cols-8 grid-rows-8 gap-1">
              {board.map((row, r) =>
                row.map((gem, c) => {
                  const key = `${r},${c}`;
                  const isSel = selected?.[0] === r && selected?.[1] === c;
                  const isHint = hintCells.has(key);
                  const isPop = popping.has(key);
                  const isDrop = dropping.has(key);
                  const swapTransform = getSwapTransform(r, c);
                  return (
                    <button
                      key={key}
                      type="button"
                      onPointerDown={(e) => handlePointerDown(r, c, e)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={() => handlePointerUp(r, c)}
                      style={{ transform: swapTransform }}
                      className={`relative flex items-center justify-center rounded-xl p-1 cursor-grab active:cursor-grabbing transition-all duration-150 ${
                        isSel
                          ? "bg-violet-400/35 ring-2 ring-amber-300 scale-110 z-10 shadow-[0_0_18px_rgba(251,191,36,0.7)]"
                          : isHint
                          ? "bg-cyan-400/25 ring-2 ring-cyan-300 animate-pulse"
                          : "bg-indigo-950/45 hover:bg-violet-800/40"
                      } ${isPop ? "scale-125 opacity-0 duration-200" : "opacity-100"} ${
                        isDrop ? "animate-jewel-drop" : ""
                      }`}
                    >
                      <GemSvg type={gem} />
                    </button>
                  );
                })
              )}
            </div>

            {/* Canvas Particle Layer */}
            <canvas
              ref={canvasRef}
              width={520}
              height={520}
              className="pointer-events-none absolute inset-0 h-full w-full rounded-3xl"
            />

            {/* Floating Score Popups */}
            {floats.map((f) => (
              <div
                key={f.id}
                className="pointer-events-none absolute z-20 font-black tracking-tight text-amber-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] animate-score-up"
                style={{
                  left: `${((f.c + 0.5) / SIZE) * 100}%`,
                  top: `${((f.r + 0.5) / SIZE) * 100}%`,
                  fontSize: f.combo > 1 ? "1.35rem" : "1.05rem",
                }}
              >
                {f.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
