"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Eye, Lightbulb, Maximize2, RotateCcw, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";
import { SPOT_STAGES } from "@/lib/spotStages";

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
      const saved = localStorage.getItem("spot_cleared_v3");
      if (saved) setClearedStages(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const stage = SPOT_STAGES[stageIdx];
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
          localStorage.setItem("spot_cleared_v3", JSON.stringify(updated));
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
            STAGE {stage.id} / {SPOT_STAGES.length} · {stage.title}
          </div>
          <p className="text-[11px] text-slate-400">
            완료한 스테이지 {clearedStages.length}/{SPOT_STAGES.length} · 두 그림의 자연스럽게 바뀐 5곳을 찾아 클릭하세요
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
            onClick={() => switchStage((stageIdx + 1) % SPOT_STAGES.length)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-black text-slate-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {stageIdx + 1 < SPOT_STAGES.length ? `스테이지 ${stage.id + 1} 도전 →` : "처음부터 다시"}
          </button>
        </div>
      )}

      {/* Side-by-side Real Pixel-Edited Image Panels (ZERO SVG stickers) */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { isRight: false, src: stage.imageA, label: "원본 그림" },
          { isRight: true, src: stage.imageB, label: "다른 그림" },
        ].map((panel) => (
          <div
            key={panel.label}
            className="overflow-hidden rounded-2xl border border-white/15 bg-slate-950 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-white/5 px-3.5 py-2 text-[11px] font-bold text-slate-300">
              <span>{panel.label}</span>
              <span className="text-sky-300/80">터치 / 클릭</span>
            </div>
            <svg
              viewBox="0 0 400 300"
              onClick={handleSvgClick}
              className="w-full h-auto cursor-crosshair block"
            >
              <image
                href={panel.src}
                x="0"
                y="0"
                width="400"
                height="300"
                preserveAspectRatio="xMidYMid slice"
              />
              {stage.diffs.map((d) => {
                const isFound = found.has(d.id);
                const isHint = hintId === d.id;
                if (!isFound && !isHint) return null;
                return (
                  <circle
                    key={`mark-${d.id}`}
                    cx={d.x}
                    cy={d.y}
                    r={d.r * 0.9}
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
          {SPOT_STAGES.map((st, i) => {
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
