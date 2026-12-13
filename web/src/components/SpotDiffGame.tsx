"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, Lightbulb, Maximize2, RotateCcw, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";

type PropKind = "butterfly" | "star" | "lantern" | "bird" | "flower" | "balloon" | "moon" | "heart" | "leaf" | "sparkle";

interface DiffItem {
  id: string;
  x: number; // 0..400
  y: number; // 0..300
  r: number;
  kind: PropKind;
  color: string;
  label: string;
}

interface StageDef {
  id: number;
  title: string;
  image: string;
  filter?: string;
  diffs: DiffItem[];
}

const STAGE_META: { title: string; image: string; filter?: string }[] = [
  { title: "별빛 호수 캠핑장", image: "/images/spot/stage1.jpg" },
  { title: "지중해 햇살 테라스 카페", image: "/images/spot/stage2.jpg" },
  { title: "가을 한옥 단풍 정원", image: "/images/spot/stage3.jpg" },
  { title: "겨울 오로라 눈마을", image: "/images/spot/stage4.jpg" },
  { title: "파리 베이커리 골목", image: "/images/spot/stage5.jpg" },
  { title: "서울 봄 벚꽃 공원", image: "/images/spot/stage6.jpg" },
  { title: "깊은 밤 캠핑장 (심화)", image: "/images/spot/stage1.jpg", filter: "saturate(1.2) contrast(1.06)" },
  { title: "노을빛 지중해 테라스", image: "/images/spot/stage2.jpg", filter: "sepia(0.18) saturate(1.25)" },
  { title: "황혼의 한옥 연못", image: "/images/spot/stage3.jpg", filter: "hue-rotate(-10deg) contrast(1.08)" },
  { title: "푸른 새벽 눈마을", image: "/images/spot/stage4.jpg", filter: "hue-rotate(15deg) brightness(1.05)" },
  { title: "오후의 파리 골목", image: "/images/spot/stage5.jpg", filter: "sepia(0.15) contrast(1.06)" },
  { title: "석양 벚꽃 피크닉", image: "/images/spot/stage6.jpg", filter: "saturate(1.3) hue-rotate(-8deg)" },
  { title: "은하수 산장 캠프", image: "/images/spot/stage1.jpg", filter: "hue-rotate(20deg) saturate(1.15)" },
  { title: "에메랄드 해안 카페", image: "/images/spot/stage2.jpg", filter: "hue-rotate(-14deg) saturate(1.2)" },
  { title: "붉은 단풍 돌다리", image: "/images/spot/stage3.jpg", filter: "saturate(1.35) brightness(0.97)" },
  { title: "별똥별 겨울 마을", image: "/images/spot/stage4.jpg", filter: "contrast(1.12) saturate(1.2)" },
  { title: "꽃향기 파리 빵집", image: "/images/spot/stage5.jpg", filter: "saturate(1.25) brightness(1.04)" },
  { title: "봄바람 벚꽃 호수", image: "/images/spot/stage6.jpg", filter: "contrast(1.06) brightness(1.03)" },
  { title: "마스터 챌린지 · 밤하늘", image: "/images/spot/stage1.jpg", filter: "contrast(1.15) saturate(1.3)" },
  { title: "파이널 스테이지 · 한옥", image: "/images/spot/stage3.jpg", filter: "sepia(0.12) contrast(1.12) saturate(1.25)" },
];

const PROP_POOL: { kind: PropKind; color: string; label: string }[] = [
  { kind: "butterfly", color: "#fbbf24", label: "황금 나비" },
  { kind: "lantern", color: "#fb923c", label: "불빛 랜턴" },
  { kind: "bird", color: "#f8fafc", label: "하얀 새" },
  { kind: "flower", color: "#f43f5e", label: "붉은 꽃" },
  { kind: "star", color: "#fde047", label: "반짝이는 별" },
  { kind: "balloon", color: "#38bdf8", label: "하늘 풍선" },
  { kind: "leaf", color: "#ef4444", label: "단풍잎" },
  { kind: "sparkle", color: "#e879f9", label: "보라 빛방울" },
  { kind: "moon", color: "#fef08a", label: "작은 초승달" },
  { kind: "heart", color: "#fb7185", label: "숨은 하트" },
];

// Deterministic well-spaced 5 points per stage (20 stages)
const STAGES: StageDef[] = STAGE_META.map((meta, idx) => {
  const seed = (idx + 1) * 37;
  const zones: [number, number][] = [
    [68 + ((seed * 3) % 55), 55 + ((seed * 5) % 45)],
    [285 + ((seed * 7) % 65), 52 + ((seed * 11) % 50)],
    [175 + ((seed * 13) % 55), 130 + ((seed * 3) % 45)],
    [72 + ((seed * 17) % 65), 215 + ((seed * 7) % 48)],
    [280 + ((seed * 19) % 72), 210 + ((seed * 5) % 52)],
  ];
  const radius = idx >= 12 ? 22 : 26;
  const diffs: DiffItem[] = zones.map(([x, y], i) => {
    const p = PROP_POOL[(idx * 3 + i * 2) % PROP_POOL.length];
    return {
      id: `s${idx + 1}-d${i + 1}`,
      x,
      y,
      r: radius,
      kind: p.kind,
      color: p.color,
      label: p.label,
    };
  });
  return { id: idx + 1, ...meta, diffs };
});

function renderProp(d: DiffItem) {
  const { x, y, kind, color } = d;
  switch (kind) {
    case "butterfly":
      return (
        <g transform={`translate(${x},${y})`} opacity="0.92">
          <ellipse cx="-6" cy="-4" rx="7" ry="5" fill={color} transform="rotate(-20)" />
          <ellipse cx="6" cy="-4" rx="7" ry="5" fill={color} transform="rotate(20)" />
          <ellipse cx="-5" cy="4" rx="5" ry="4" fill="#fde68a" />
          <ellipse cx="5" cy="4" rx="5" ry="4" fill="#fde68a" />
          <rect x="-1" y="-7" width="2" height="14" rx="1" fill="#1e293b" />
        </g>
      );
    case "lantern":
      return (
        <g transform={`translate(${x},${y})`}>
          <circle r="16" fill={color} opacity="0.28" />
          <rect x="-6" y="-8" width="12" height="16" rx="4" fill={color} stroke="#fef08a" strokeWidth="1.5" />
          <circle r="3.5" fill="#ffffff" opacity="0.9" />
        </g>
      );
    case "bird":
      return (
        <path
          d={`M${x - 11},${y + 2} Q${x - 4},${y - 8} ${x},${y} Q${x + 4},${y - 8} ${x + 11},${y + 2}`}
          fill="none"
          stroke={color}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      );
    case "flower":
      return (
        <g transform={`translate(${x},${y})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={Math.cos((deg * Math.PI) / 180) * 6}
              cy={Math.sin((deg * Math.PI) / 180) * 6}
              r="4.5"
              fill={color}
            />
          ))}
          <circle r="3.5" fill="#fef08a" />
        </g>
      );
    case "star":
      return (
        <polygon
          transform={`translate(${x},${y})`}
          points="0,-11 3,-3 11,-3 5,2 7,10 0,5 -7,10 -5,2 -11,-3 -3,-3"
          fill={color}
          stroke="#ffffff"
          strokeWidth="1"
        />
      );
    case "balloon":
      return (
        <g transform={`translate(${x},${y})`}>
          <ellipse cx="0" cy="-3" rx="8" ry="10" fill={color} stroke="#ffffff" strokeWidth="1" />
          <line x1="0" y1="7" x2="0" y2="18" stroke="#e2e8f0" strokeWidth="1.2" />
        </g>
      );
    case "leaf":
      return (
        <path
          transform={`translate(${x},${y}) rotate(-25)`}
          d="M0,-10 C8,-6 8,6 0,10 C-8,6 -8,-6 0,-10 Z"
          fill={color}
          stroke="#fef08a"
          strokeWidth="1"
        />
      );
    case "moon":
      return (
        <g transform={`translate(${x},${y})`}>
          <circle r="9" fill={color} />
          <circle cx="4" cy="-2" r="7.5" fill="#1e1b4b" opacity="0.85" />
        </g>
      );
    case "heart":
      return (
        <path
          transform={`translate(${x},${y}) scale(0.75)`}
          d="M0,8 C-12,-2 -12,-12 -5,-12 C-1,-12 0,-8 0,-8 C0,-8 1,-12 5,-12 C12,-12 12,-2 0,8 Z"
          fill={color}
          stroke="#ffffff"
          strokeWidth="1.2"
        />
      );
    default:
      return (
        <g transform={`translate(${x},${y})`}>
          <circle r="11" fill={color} opacity="0.3" />
          <polygon points="0,-9 2.5,-2.5 9,0 2.5,2.5 0,9 -2.5,2.5 -9,0 -2.5,-2.5" fill="#ffffff" />
        </g>
      );
  }
}

export function SpotDiffGame() {
  const [stageIdx, setStageIdx] = useState(0);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [clearedStages, setClearedStages] = useState<number[]>([]);
  const [hintId, setHintId] = useState<string | null>(null);
  const [wrongClicks, setWrongClicks] = useState(0);
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("spot_cleared_v2");
      if (saved) setClearedStages(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const stage = STAGES[stageIdx];
  const cleared = found.size === stage.diffs.length;

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen().catch(() => {});
  };

  const playSfx = useCallback(
    (ok: boolean) => {
      if (muted || typeof window === "undefined") return;
      try {
        if (!ctxRef.current) {
          const AC =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          ctxRef.current = new AC();
        }
        const ctx = ctxRef.current;
        if (ctx.state === "suspended") ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = ok ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(ok ? 660 : 190, ctx.currentTime);
        if (ok) osc.frequency.exponentialRampToValueAtTime(1046, ctx.currentTime + 0.14);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.22);
      } catch {
        // ignore
      }
    },
    [muted]
  );

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (cleared) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 300;

    const hit = stage.diffs.find(
      (d) => !found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 6
    );
    if (hit) {
      playSfx(true);
      const next = new Set(found).add(hit.id);
      setFound(next);
      setHintId(null);
      if (next.size === stage.diffs.length && !clearedStages.includes(stage.id)) {
        const updated = [...clearedStages, stage.id];
        setClearedStages(updated);
        try {
          localStorage.setItem("spot_cleared_v2", JSON.stringify(updated));
        } catch {
          // ignore
        }
      }
    } else {
      playSfx(false);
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
    <div
      ref={rootRef}
      className="rounded-[2rem] border border-sky-400/25 bg-gradient-to-b from-[#101c36] to-[#080f20] p-4 sm:p-7 shadow-[0_24px_65px_rgba(0,0,0,0.6)] space-y-5"
    >
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            STAGE {stage.id} / 20 · {stage.title}
          </div>
          <p className="text-[11px] text-slate-400">
            완료한 스테이지 {clearedStages.length}/20 · 숨은 다른 점 5곳을 찾아 클릭하세요
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300 ring-1 ring-emerald-400/30">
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
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20"
            title="사운드"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-slate-200 hover:bg-white/20"
            title="전체 화면"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {cleared && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-amber-200">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Trophy className="h-5 w-5 text-amber-300" />
            스테이지 {stage.id} 클리어! 모든 다른 곳을 찾았습니다!
          </div>
          <button
            type="button"
            onClick={() => switchStage((stageIdx + 1) % STAGES.length)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-black text-slate-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {stageIdx + 1 < STAGES.length ? `스테이지 ${stage.id + 1} 도전 →` : "처음부터 다시"}
          </button>
        </div>
      )}

      {/* Side-by-side High-Res Illustrated Panels */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[false, true].map((isRight) => (
          <div
            key={String(isRight)}
            className="overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-white/5 px-3.5 py-2 text-[11px] font-bold text-slate-300">
              <span>{isRight ? "다른 그림" : "원본 그림"}</span>
              <span className="text-sky-300/80">터치 / 클릭</span>
            </div>
            <svg
              viewBox="0 0 400 300"
              onClick={handleSvgClick}
              className="w-full h-auto cursor-crosshair block"
            >
              <image
                href={stage.image}
                x="0"
                y="0"
                width="400"
                height="300"
                preserveAspectRatio="xMidYMid slice"
                style={stage.filter ? { filter: stage.filter } : undefined}
              />
              {isRight && stage.diffs.map((d) => <g key={d.id}>{renderProp(d)}</g>)}
              {stage.diffs.map((d) => {
                const isFound = found.has(d.id);
                const isHint = hintId === d.id;
                if (!isFound && !isHint) return null;
                return (
                  <circle
                    key={`mark-${d.id}`}
                    cx={d.x}
                    cy={d.y}
                    r={d.r * 0.85}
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

      {/* Found Checklist */}
      <div className="flex flex-wrap gap-2 justify-center">
        {stage.diffs.map((d) => {
          const isFound = found.has(d.id);
          return (
            <span
              key={d.id}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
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

      {/* 20-Stage Selector Grid */}
      <div className="border-t border-white/10 pt-4 space-y-2.5">
        <div className="text-xs font-bold text-slate-400">전체 20 스테이지 선택</div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {STAGES.map((st, i) => {
            const isDone = clearedStages.includes(st.id);
            const isCurrent = stageIdx === i;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => switchStage(i)}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  isCurrent
                    ? "bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 shadow"
                    : isDone
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/30"
                    : "bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white"
                }`}
              >
                {isDone ? `✓ ${st.id}` : st.id}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
