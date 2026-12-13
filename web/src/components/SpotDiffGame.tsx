"use client";

import { useState } from "react";
import { CheckCircle2, Eye, Lightbulb, RotateCcw, Trophy } from "lucide-react";

interface DiffPoint {
  id: string;
  x: number; // 0..400 SVG coordinate
  y: number; // 0..300 SVG coordinate
  r: number;
  label: string;
}

interface Stage {
  title: string;
  diffs: DiffPoint[];
  renderScene: (isRight: boolean) => React.ReactNode;
}

const STAGES: Stage[] = [
  {
    title: "스테이지 1 · 별빛 캠핑장",
    diffs: [
      { id: "moon", x: 330, y: 55, r: 30, label: "달 모양" },
      { id: "tent", x: 140, y: 210, r: 36, label: "텐트 색상" },
      { id: "star", x: 85, y: 50, r: 24, label: "사라진 큰 별" },
      { id: "fire", x: 255, y: 240, r: 28, label: "모닥불 불꽃" },
      { id: "tree", x: 345, y: 175, r: 32, label: "소나무 높이" },
    ],
    renderScene: (isRight) => (
      <>
        <defs>
          <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#nightSky)" />
        {/* Stars */}
        <circle cx="40" cy="40" r="2" fill="#fff" />
        <circle cx="170" cy="35" r="2.5" fill="#fde68a" />
        <circle cx="235" cy="70" r="2" fill="#fff" />
        <circle cx="280" cy="30" r="2" fill="#c4b5fd" />
        {/* Diff 3: Big star */}
        {!isRight && (
          <polygon
            points="85,34 89,46 101,46 91,53 95,65 85,58 75,65 79,53 69,46 81,46"
            fill="#fde047"
          />
        )}
        {/* Diff 1: Moon */}
        <circle cx="330" cy="55" r="22" fill="#fef08a" />
        {isRight && <circle cx="339" cy="49" r="18" fill="#131632" />}
        {/* Mountains */}
        <polygon points="0,210 95,115 190,210" fill="#1e293b" />
        <polygon points="150,210 270,95 400,210" fill="#334155" />
        {/* Ground */}
        <rect x="0" y="210" width="400" height="90" fill="#064e3b" />
        {/* Pine Trees */}
        <polygon points="45,215 65,155 85,215" fill="#065f46" />
        {/* Diff 5: Right tree size/missing top */}
        <polygon
          points={isRight ? "325,215 345,180 365,215" : "320,215 345,135 370,215"}
          fill="#047857"
        />
        {/* Diff 2: Tent color */}
        <polygon points="85,245 140,165 195,245" fill={isRight ? "#f59e0b" : "#ef4444"} />
        <polygon points="122,245 140,195 158,245" fill="#1e293b" />
        {/* Diff 4: Campfire */}
        <rect x="240" y="252" width="30" height="7" rx="3" fill="#78350f" />
        <path
          d={isRight ? "M255,252 Q245,235 255,222 Q265,235 255,252" : "M255,252 Q235,230 255,205 Q275,230 255,252"}
          fill={isRight ? "#38bdf8" : "#fb923c"}
        />
      </>
    ),
  },
  {
    title: "스테이지 2 · 여름 바다 해변",
    diffs: [
      { id: "sun", x: 70, y: 55, r: 30, label: "태양 색/크기" },
      { id: "cloud", x: 245, y: 60, r: 34, label: "구름 유무" },
      { id: "sail", x: 295, y: 155, r: 34, label: "돛단배 돛 방향" },
      { id: "umbrella", x: 115, y: 215, r: 38, label: "파라솔 색상" },
      { id: "ball", x: 220, y: 255, r: 24, label: "비치볼 유무" },
    ],
    renderScene: (isRight) => (
      <>
        <rect width="400" height="170" fill="#38bdf8" />
        {/* Diff 1: Sun */}
        <circle cx="70" cy="55" r={isRight ? 18 : 26} fill={isRight ? "#fb923c" : "#fde047"} />
        {/* Diff 2: Cloud */}
        {!isRight && (
          <g fill="#ffffff" opacity="0.92">
            <circle cx="230" cy="62" r="16" />
            <circle cx="248" cy="54" r="20" />
            <circle cx="268" cy="62" r="15" />
          </g>
        )}
        {/* Ocean */}
        <rect y="165" width="400" height="55" fill="#0284c7" />
        {/* Diff 3: Sailboat */}
        <path d="M265,172 L325,172 L315,186 L275,186 Z" fill="#7c2d12" />
        <line x1="295" y1="172" x2="295" y2="122" stroke="#fff" strokeWidth="3" />
        <polygon
          points={isRight ? "295,126 265,165 295,165" : "295,126 325,165 295,165"}
          fill="#fef08a"
        />
        {/* Sand */}
        <rect y="215" width="400" height="85" fill="#fde68a" />
        {/* Diff 4: Umbrella */}
        <line x1="115" y1="265" x2="115" y2="195" stroke="#78350f" strokeWidth="4" />
        <path
          d="M70,205 Q115,165 160,205 Z"
          fill={isRight ? "#ec4899" : "#10b981"}
        />
        {/* Diff 5: Beach ball */}
        {!isRight && (
          <g>
            <circle cx="220" cy="255" r="15" fill="#ef4444" />
            <path d="M205,255 Q220,240 235,255" fill="#ffffff" />
          </g>
        )}
      </>
    ),
  },
  {
    title: "스테이지 3 · 노을빛 도시 공원",
    diffs: [
      { id: "window", x: 90, y: 120, r: 28, label: "빌딩 불빛" },
      { id: "bird", x: 205, y: 60, r: 28, label: "하늘 새" },
      { id: "lamp", x: 335, y: 170, r: 30, label: "가로등 불빛" },
      { id: "bench", x: 195, y: 235, r: 34, label: "벤치 색상" },
      { id: "flower", x: 75, y: 265, r: 26, label: "꽃 색상" },
    ],
    renderScene: (isRight) => (
      <>
        <defs>
          <linearGradient id="sunsetSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#fb923c" />
          </linearGradient>
        </defs>
        <rect width="400" height="215" fill="url(#sunsetSky)" />
        {/* Diff 2: Bird */}
        {!isRight && (
          <path d="M190,62 Q200,50 206,60 Q212,50 222,62" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeLinecap="round" />
        )}
        {/* Buildings */}
        <rect x="45" y="85" width="90" height="130" fill="#1e293b" />
        <rect x="65" y="105" width="16" height="22" fill="#fde047" />
        {/* Diff 1: Window */}
        <rect x="95" y="105" width="16" height="22" fill={isRight ? "#334155" : "#fde047"} />
        <rect x="245" y="105" width="70" height="110" fill="#312e81" />
        {/* Park Ground */}
        <rect y="215" width="400" height="85" fill="#15803d" />
        {/* Diff 3: Street Lamp */}
        <rect x="332" y="165" width="6" height="65" fill="#0f172a" />
        <circle cx="335" cy="162" r="12" fill={isRight ? "#94a3b8" : "#fef08a"} />
        {/* Diff 4: Bench */}
        <rect x="160" y="228" width="70" height="14" rx="3" fill={isRight ? "#0ea5e9" : "#b45309"} />
        <rect x="168" y="242" width="6" height="14" fill="#1e293b" />
        <rect x="216" y="242" width="6" height="14" fill="#1e293b" />
        {/* Diff 5: Flower */}
        <circle cx="75" cy="265" r="10" fill={isRight ? "#fde047" : "#f43f5e"} />
        <circle cx="75" cy="265" r="4" fill="#ffffff" />
      </>
    ),
  },
];

export function SpotDiffGame() {
  const [stageIdx, setStageIdx] = useState(0);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [hintId, setHintId] = useState<string | null>(null);
  const [wrongClicks, setWrongClicks] = useState(0);

  const stage = STAGES[stageIdx];
  const cleared = found.size === stage.diffs.length;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (cleared) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 300;

    const hit = stage.diffs.find(
      (d) => !found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r
    );
    if (hit) {
      setFound((prev) => new Set(prev).add(hit.id));
      setHintId(null);
    } else {
      setWrongClicks((w) => w + 1);
    }
  };

  const handleHint = () => {
    const remaining = stage.diffs.find((d) => !found.has(d.id));
    if (remaining) setHintId(remaining.id);
  };

  const switchStage = (idx: number) => {
    setStageIdx(idx);
    setFound(new Set());
    setHintId(null);
    setWrongClicks(0);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-sky-400/25 bg-gradient-to-b from-[#0f192d] to-[#09101f] p-4 sm:p-6 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {STAGES.map((st, i) => (
              <button
                key={st.title}
                type="button"
                onClick={() => switchStage(i)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  stageIdx === i
                    ? "bg-sky-500 text-slate-950 shadow"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                스테이지 {i + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300">
              <Eye className="h-3.5 w-3.5" />
              {found.size} / {stage.diffs.length}
            </span>
            <span className="rounded-full bg-rose-500/15 px-3 py-1 text-rose-300">
              오답 {wrongClicks}
            </span>
            <button
              type="button"
              onClick={handleHint}
              className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-amber-200 hover:bg-amber-400/30 transition"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              힌트
            </button>
          </div>
        </div>

        <div className="text-center">
          <h2 className="text-base sm:text-lg font-extrabold text-white">{stage.title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            두 그림에서 서로 다른 곳 {stage.diffs.length}군데를 클릭(터치)해 찾아보세요!
          </p>
        </div>

        {cleared && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-amber-200">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Trophy className="h-5 w-5 text-amber-300" />
              모든 틀린 곳을 찾았습니다!
            </div>
            <button
              type="button"
              onClick={() => switchStage((stageIdx + 1) % STAGES.length)}
              className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-black text-slate-950"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              다음 스테이지
            </button>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {[false, true].map((isRight) => (
            <div
              key={String(isRight)}
              className="overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-lg"
            >
              <div className="bg-white/5 px-3 py-1.5 text-center text-[11px] font-bold text-slate-300">
                {isRight ? "다른 그림 (클릭 가능)" : "원본 그림 (클릭 가능)"}
              </div>
              <svg
                viewBox="0 0 400 300"
                onClick={handleSvgClick}
                className="w-full h-auto cursor-crosshair block"
              >
                {stage.renderScene(isRight)}
                {stage.diffs.map((d) => {
                  const isFound = found.has(d.id);
                  const isHint = hintId === d.id;
                  if (!isFound && !isHint) return null;
                  return (
                    <circle
                      key={d.id}
                      cx={d.x}
                      cy={d.y}
                      r={d.r * 0.78}
                      fill="none"
                      stroke={isFound ? "#34d399" : "#fbbf24"}
                      strokeWidth={isFound ? 4 : 3}
                      strokeDasharray={isHint && !isFound ? "6 4" : undefined}
                      className={isHint && !isFound ? "animate-pulse" : ""}
                    />
                  );
                })}
              </svg>
            </div>
          ))}
        </div>

        {/* Found Labels */}
        <div className="flex flex-wrap gap-2 justify-center">
          {stage.diffs.map((d) => {
            const isFound = found.has(d.id);
            return (
              <span
                key={d.id}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  isFound
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                    : "bg-white/5 text-slate-500 border border-white/10"
                }`}
              >
                {isFound && <CheckCircle2 className="h-3 w-3" />}
                {isFound ? d.label : "???"}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
