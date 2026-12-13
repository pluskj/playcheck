"use client";

import { useCallback, useRef, useState } from "react";
import { CheckCircle2, Eye, Lightbulb, RotateCcw, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";

interface DiffPoint {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
}

interface Stage {
  title: string;
  subtitle: string;
  diffs: DiffPoint[];
  renderScene: (isRight: boolean) => React.ReactNode;
}

const STAGES: Stage[] = [
  {
    title: "스테이지 1 · 오로라 별빛 호수 캠핑",
    subtitle: "밤하늘 오로라와 호수 반영 속 숨은 5곳을 찾아보세요",
    diffs: [
      { id: "moon", x: 325, y: 58, r: 30, label: "보름달 / 초승달" },
      { id: "lantern", x: 148, y: 198, r: 36, label: "텐트 색과 랜턴" },
      { id: "shooting", x: 90, y: 52, r: 28, label: "유성(별똥별)" },
      { id: "fire", x: 252, y: 235, r: 30, label: "모닥불 불꽃 색" },
      { id: "boat", x: 325, y: 268, r: 32, label: "호수 위 종이배" },
    ],
    renderScene: (isRight) => (
      <>
        <defs>
          <linearGradient id="s1Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#090d24" />
            <stop offset="55%" stopColor="#1b184a" />
            <stop offset="100%" stopColor="#2e2063" />
          </linearGradient>
          <linearGradient id="s1Aurora" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
            <stop offset="40%" stopColor="#34d399" stopOpacity="0.45" />
            <stop offset="70%" stopColor="#a78bfa" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="s1Lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#172554" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <radialGradient id="s1FireGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={isRight ? "#38bdf8" : "#fb923c"} stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#s1Sky)" />
        {/* Aurora ribbon */}
        <path d="M0,95 Q110,45 220,88 T400,65 L400,125 Q280,140 180,110 T0,135 Z" fill="url(#s1Aurora)" />
        {/* Twinkling Stars */}
        {[[32, 34, 1.5], [140, 28, 2], [205, 48, 1.6], [268, 25, 2.2], [375, 42, 1.5], [60, 88, 1.4]].map(
          ([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity="0.85" />
          )
        )}
        {/* Diff 3: Shooting star */}
        {!isRight && (
          <g>
            <line x1="65" y1="40" x2="108" y2="62" stroke="#fef08a" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="108" cy="62" r="3.5" fill="#ffffff" />
          </g>
        )}
        {/* Diff 1: Moon */}
        <circle cx="325" cy="58" r="24" fill="#fef08a" opacity="0.2" />
        <circle cx="325" cy="58" r="18" fill="#fef9c3" />
        {isRight && <circle cx="333" cy="53" r="15" fill="#171640" />}
        {/* Layered Mountains */}
        <path d="M0,205 L75,118 L155,190 L245,102 L340,185 L400,135 L400,210 L0,210 Z" fill="#1e293b" />
        <path d="M0,210 L110,145 L210,205 L310,138 L400,205 Z" fill="#0f172a" opacity="0.8" />
        {/* Lake & Ground */}
        <rect y="205" width="400" height="45" fill="#064e3b" />
        <path d="M210,250 Q300,235 400,248 L400,300 L185,300 Z" fill="url(#s1Lake)" />
        <ellipse cx="325" cy="260" rx="22" ry="3" fill="#fef08a" opacity="0.22" />
        {/* Diff 5: Paper boat on lake */}
        {!isRight && (
          <g transform="translate(310,262)">
            <polygon points="0,8 30,8 24,15 6,15" fill="#f8fafc" />
            <polygon points="15,-4 15,8 25,8" fill="#e2e8f0" />
          </g>
        )}
        {/* Pine Trees */}
        {[35, 68, 365].map((tx, i) => (
          <g key={i} transform={`translate(${tx}, 208)`}>
            <polygon points="0,-58 -18,0 18,0" fill="#065f46" />
            <polygon points="0,-42 -15,0 15,0" fill="#047857" />
          </g>
        ))}
        {/* Diff 2: Tent & warm lantern */}
        <polygon points="88,242 148,162 208,242" fill={isRight ? "#f59e0b" : "#e11d48"} />
        <polygon points="148,162 208,242 182,242" fill="rgba(0,0,0,0.22)" />
        <polygon points="128,242 148,192 168,242" fill="#1e1b4b" />
        <circle cx="148" cy="202" r="5" fill={isRight ? "#67e8f9" : "#fde047"} />
        {/* Diff 4: Campfire with glow */}
        <circle cx="252" cy="232" r="36" fill="url(#s1FireGlow)" />
        <rect x="236" y="242" width="32" height="7" rx="3.5" fill="#78350f" />
        <path
          d="M252,242 Q234,225 252,202 Q270,225 252,242"
          fill={isRight ? "#38bdf8" : "#f97316"}
        />
        <path
          d="M252,242 Q243,230 252,216 Q261,230 252,242"
          fill={isRight ? "#e0f2fe" : "#fef08a"}
        />
      </>
    ),
  },
  {
    title: "스테이지 2 · 지중해 햇살 테라스 카페",
    subtitle: "푸른 바다와 아늑한 카페 풍경 속 다른 점 5곳을 찾아보세요",
    diffs: [
      { id: "sun", x: 68, y: 52, r: 30, label: "태양 광선" },
      { id: "sail", x: 305, y: 140, r: 34, label: "요트 돛 색/방향" },
      { id: "umbrella", x: 122, y: 195, r: 40, label: "파라솔 줄무늬" },
      { id: "cup", x: 165, y: 245, r: 26, label: "테이블 커피잔" },
      { id: "flower", x: 342, y: 242, r: 30, label: "화분 꽃 색" },
    ],
    renderScene: (isRight) => (
      <>
        <defs>
          <linearGradient id="s2Sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>
          <linearGradient id="s2Sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>
        <rect width="400" height="155" fill="url(#s2Sky)" />
        {/* Diff 1: Sun */}
        <circle cx="68" cy="52" r="28" fill="#fef08a" opacity="0.28" />
        <circle cx="68" cy="52" r={isRight ? 15 : 21} fill={isRight ? "#fb923c" : "#fde047"} />
        {/* Fluffy clouds */}
        <g fill="#ffffff" opacity="0.9">
          <circle cx="205" cy="54" r="15" />
          <circle cx="224" cy="46" r="19" />
          <circle cx="244" cy="54" r="14" />
        </g>
        {/* Ocean & shimmer */}
        <rect y="150" width="400" height="65" fill="url(#s2Sea)" />
        <line x1="35" y1="172" x2="95" y2="172" stroke="#bae6fd" strokeWidth="2" opacity="0.5" />
        <line x1="210" y1="188" x2="275" y2="188" stroke="#bae6fd" strokeWidth="2" opacity="0.4" />
        {/* Diff 2: Sailboat */}
        <path d="M275,162 L335,162 L324,175 L286,175 Z" fill="#ffffff" />
        <line x1="305" y1="162" x2="305" y2="112" stroke="#e2e8f0" strokeWidth="3" />
        <polygon
          points={isRight ? "305,115 276,156 305,156" : "305,115 334,156 305,156"}
          fill={isRight ? "#fb7185" : "#fde047"}
        />
        {/* Terrace Floor & Railing */}
        <rect y="210" width="400" height="90" fill="#fef3c7" />
        <rect y="205" width="400" height="8" fill="#ffffff" />
        {/* Diff 3: Parasol */}
        <line x1="122" y1="268" x2="122" y2="175" stroke="#92400e" strokeWidth="4" />
        <path d="M68,192 Q122,148 176,192 Z" fill={isRight ? "#8b5cf6" : "#f43f5e"} />
        <path d="M95,192 Q122,155 149,192 Z" fill="#ffffff" opacity="0.85" />
        {/* Cafe Table */}
        <rect x="132" y="252" width="66" height="8" rx="4" fill="#b45309" />
        <rect x="161" y="260" width="8" height="32" fill="#78350f" />
        {/* Diff 4: Coffee cup */}
        {!isRight && (
          <g transform="translate(157,238)">
            <rect width="16" height="14" rx="3" fill="#ffffff" />
            <path d="M16,3 Q22,3 22,7 Q22,11 16,11" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          </g>
        )}
        {/* Diff 5: Flower pot */}
        <polygon points="325,258 359,258 353,286 331,286" fill="#c2410c" />
        <circle cx="342" cy="244" r="14" fill="#16a34a" />
        <circle cx="336" cy="238" r="5" fill={isRight ? "#fde047" : "#f43f5e"} />
        <circle cx="349" cy="242" r="5" fill={isRight ? "#38bdf8" : "#fb7185"} />
      </>
    ),
  },
];

export function SpotDiffGame() {
  const [stageIdx, setStageIdx] = useState(0);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [hintId, setHintId] = useState<string | null>(null);
  const [wrongClicks, setWrongClicks] = useState(0);
  const [muted, setMuted] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);

  const stage = STAGES[stageIdx];
  const cleared = found.size === stage.diffs.length;

  const playSfx = useCallback(
    (ok: boolean) => {
      if (muted || typeof window === "undefined") return;
      try {
        if (!ctxRef.current) {
          const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
      (d) => !found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r
    );
    if (hit) {
      playSfx(true);
      setFound((prev) => new Set(prev).add(hit.id));
      setHintId(null);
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
    <div className="space-y-5">
      <div className="rounded-[2rem] border border-sky-400/25 bg-gradient-to-b from-[#101c36] to-[#080f20] p-4 sm:p-7 shadow-[0_24px_65px_rgba(0,0,0,0.6)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-white/10 bg-black/30 p-1">
            {STAGES.map((st, i) => (
              <button
                key={st.title}
                type="button"
                onClick={() => switchStage(i)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  stageIdx === i
                    ? "bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                스테이지 {i + 1}
              </button>
            ))}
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
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            {stage.title}
          </div>
          <p className="text-xs text-slate-400 break-keep">{stage.subtitle}</p>
        </div>

        {cleared && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-amber-200">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Trophy className="h-5 w-5 text-amber-300" />
              모든 다른 곳을 찾았습니다!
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
              className="overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-xl"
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
      </div>
    </div>
  );
}
