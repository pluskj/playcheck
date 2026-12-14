"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Eye,
  Lightbulb,
  Maximize2,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SPOT_STAGES } from "@/lib/spotStages";

interface StageRecord {
  stageId: number;
  bestScore: number;
  bestTime: number; // elapsed seconds
  grade: "S" | "A" | "B" | "C";
}

interface RankEntry {
  nickname: string;
  stageId: number;
  score: number;
  elapsed: number;
  grade: "S" | "A" | "B" | "C";
  date: string;
}

function getStageTimeLimit(stageId: number) {
  return stageId >= 13 ? 75 : 90;
}

function calcGrade(score: number): "S" | "A" | "B" | "C" {
  if (score >= 1800) return "S";
  if (score >= 1300) return "A";
  if (score >= 850) return "B";
  return "C";
}

export function SpotDiffGame() {
  const [stageIdx, setStageIdx] = useState(0);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [records, setRecords] = useState<Record<number, StageRecord>>({});
  const [rankings, setRankings] = useState<RankEntry[]>([]);
  const [nickname, setNickname] = useState("플레이어");
  const [hintId, setHintId] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [wrongClicks, setWrongClicks] = useState(0);
  const [wrongMark, setWrongMark] = useState<{ x: number; y: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState(getStageTimeLimit(1));
  const [lastScore, setLastScore] = useState<{ score: number; elapsed: number; grade: "S" | "A" | "B" | "C" } | null>(null);
  const [muted, setMuted] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const savedRec = localStorage.getItem("spot_records_v1");
      if (savedRec) setRecords(JSON.parse(savedRec));
      const savedRank = localStorage.getItem("spot_rankings_v1");
      if (savedRank) setRankings(JSON.parse(savedRank));
      const savedNick = localStorage.getItem("spot_nickname_v1");
      if (savedNick) setNickname(savedNick);
    } catch {
      // ignore
    }
  }, []);

  const stage = SPOT_STAGES[stageIdx];
  const timeLimit = getStageTimeLimit(stage.id);
  const cleared = found.size === stage.diffs.length;
  const timeOver = !cleared && timeLeft <= 0;

  // Countdown timer
  useEffect(() => {
    if (cleared || timeOver) return;
    const id = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [cleared, timeOver, stageIdx]);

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
    if (cleared || timeOver) return;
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

      if (next.size === stage.diffs.length) {
        const elapsed = Math.max(1, timeLimit - timeLeft);
        const accuracyBonus = wrongClicks === 0 ? 300 : 0;
        const score = Math.max(200, 500 + timeLeft * 20 + accuracyBonus - hintsUsed * 100);
        const grade = calcGrade(score);
        setLastScore({ score, elapsed, grade });

        // Save best record for this stage
        setRecords((prev) => {
          const existing = prev[stage.id];
          const updatedRec: StageRecord = {
            stageId: stage.id,
            bestScore: Math.max(existing?.bestScore ?? 0, score),
            bestTime: existing ? Math.min(existing.bestTime, elapsed) : elapsed,
            grade: existing && existing.bestScore > score ? existing.grade : grade,
          };
          const nextMap = { ...prev, [stage.id]: updatedRec };
          try {
            localStorage.setItem("spot_records_v1", JSON.stringify(nextMap));
          } catch {
            // ignore
          }
          return nextMap;
        });

        // Save to Top 10 ranking leaderboard
        const entry: RankEntry = {
          nickname: nickname.trim() || "플레이어",
          stageId: stage.id,
          score,
          elapsed,
          grade,
          date: new Date().toLocaleDateString("ko-KR"),
        };
        setRankings((prev) => {
          const nextRank = [...prev, entry]
            .sort((a, b) => b.score - a.score || a.elapsed - b.elapsed)
            .slice(0, 10);
          try {
            localStorage.setItem("spot_rankings_v1", JSON.stringify(nextRank));
          } catch {
            // ignore
          }
          return nextRank;
        });
      }
    } else {
      playSfx(false);
      setWrongClicks((w) => w + 1);
      setWrongMark({ x, y });
      setTimeout(() => setWrongMark(null), 550);
      setTimeLeft((t) => Math.max(0, t - 5)); // -5s penalty on wrong click
    }
  };

  const handleHint = () => {
    if (cleared || timeOver) return;
    const remaining = stage.diffs.find((d) => !found.has(d.id));
    if (remaining) {
      setHintId(remaining.id);
      setHintsUsed((h) => h + 1);
    }
  };

  const switchStage = (idx: number) => {
    const nextStage = SPOT_STAGES[idx];
    setStageIdx(idx);
    setFound(new Set());
    setHintId(null);
    setHintsUsed(0);
    setWrongClicks(0);
    setLastScore(null);
    setTimeLeft(getStageTimeLimit(nextStage.id));
  };

  const totalScore = Object.values(records).reduce((acc, r) => acc + r.bestScore, 0);
  const clearedCount = Object.keys(records).length;
  const timePct = Math.round((timeLeft / timeLimit) * 100);
  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");

  return (
    <div
      ref={rootRef}
      className="rounded-[2rem] border border-sky-400/25 bg-gradient-to-b from-[#101c36] to-[#080f20] p-4 sm:p-7 shadow-[0_24px_65px_rgba(0,0,0,0.6)] space-y-5"
    >
      <style>{`
        @keyframes drawHandCircle {
          from { stroke-dashoffset: 260; }
          to { stroke-dashoffset: 0; }
        }
        @keyframes wrongPop {
          0% { transform: scale(0.5); opacity: 0; }
          25% { transform: scale(1.25); opacity: 1; }
          100% { transform: scale(0.95); opacity: 0; }
        }
      `}</style>
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            STAGE {stage.id} / {SPOT_STAGES.length} · {stage.title}
          </div>
          <p className="text-[11px] text-slate-400">
            클리어 {clearedCount}/{SPOT_STAGES.length} · 누적 최고점수{" "}
            <strong className="text-amber-300">{totalScore.toLocaleString()}점</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono ring-1 ${
              timeLeft <= 15
                ? "bg-rose-500/20 text-rose-300 ring-rose-400/50 animate-pulse"
                : "bg-sky-500/15 text-sky-200 ring-sky-400/30"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {mins}:{secs}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300 ring-1 ring-emerald-400/30">
            <Eye className="h-3.5 w-3.5" />
            {found.size} / {stage.diffs.length}
          </span>
          <span className="rounded-full bg-rose-500/15 px-3 py-1 text-rose-300">
            오답 {wrongClicks} (-5초)
          </span>
          <button
            type="button"
            onClick={handleHint}
            disabled={cleared || timeOver}
            className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-3 py-1 text-amber-200 hover:bg-amber-400/30 disabled:opacity-40 transition"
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

      {/* Countdown Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            timeLeft <= 15
              ? "bg-gradient-to-r from-rose-500 to-orange-500"
              : "bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400"
          }`}
          style={{ width: `${timePct}%` }}
        />
      </div>

      {/* Stage Clear Banner with Score & Grade */}
      {cleared && lastScore && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3.5 text-amber-100">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-lg font-black text-slate-950 shadow">
              {lastScore.grade}
            </span>
            <div className="text-xs sm:text-sm">
              <div className="font-black text-white">
                스테이지 {stage.id} 클리어! +{lastScore.score.toLocaleString()}점
              </div>
              <div className="text-amber-200/90">
                클리어 시간 {lastScore.elapsed}초 · 남은 시간 보너스 +{timeLeft * 20}점
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => switchStage((stageIdx + 1) % SPOT_STAGES.length)}
            className="inline-flex items-center gap-1 rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {stageIdx + 1 < SPOT_STAGES.length ? `스테이지 ${stage.id + 1} 도전 →` : "처음부터 다시"}
          </button>
        </div>
      )}

      {/* Time Over Banner */}
      {timeOver && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/50 bg-rose-950/70 px-4 py-3.5 text-rose-100">
          <div className="flex items-center gap-2 text-sm font-bold">
            <AlertTriangle className="h-5 w-5 text-rose-400" />
            시간 초과! 아쉽지만 다시 도전해 보세요.
          </div>
          <button
            type="button"
            onClick={() => switchStage(stageIdx)}
            className="inline-flex items-center gap-1 rounded-xl bg-rose-500 px-4 py-2 text-xs font-black text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            다시 도전
          </button>
        </div>
      )}

      {/* Side-by-side Real Pixel-Edited Image Panels */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { src: stage.imageA, label: "원본 그림" },
          { src: stage.imageB, label: "다른 그림" },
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
                const rx = d.r * 0.95;
                const ry = d.r * 0.88;
                // Organic hand-drawn circle SVG path
                const handPath = `M ${d.x - rx * 0.85} ${d.y - ry * 0.35} C ${d.x - rx * 0.6} ${d.y - ry * 1.15}, ${d.x + rx * 0.95} ${d.y - ry * 1.05}, ${d.x + rx * 0.92} ${d.y + ry * 0.05} C ${d.x + rx * 0.88} ${d.y + ry * 1.1}, ${d.x - rx * 0.88} ${d.y + ry * 1.05}, ${d.x - rx * 0.92} ${d.y - ry * 0.1} C ${d.x - rx * 0.94} ${d.y - ry * 0.55}, ${d.x - rx * 0.5} ${d.y - ry * 0.85}, ${d.x - rx * 0.2} ${d.y - ry * 0.9}`;
                return isFound ? (
                  <path
                    key={`mark-${d.id}`}
                    d={handPath}
                    fill="none"
                    stroke="#34d399"
                    strokeWidth={4.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="260"
                    style={{
                      animation: "drawHandCircle 0.45s cubic-bezier(0.22, 1, 0.36, 1) forwards",
                      filter: "drop-shadow(0 0 6px rgba(52,211,153,0.9))",
                    }}
                  />
                ) : (
                  <circle
                    key={`mark-${d.id}`}
                    cx={d.x}
                    cy={d.y}
                    r={d.r * 0.9}
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth={3}
                    strokeDasharray="6 4"
                    className="animate-pulse"
                  />
                );
              })}
              {wrongMark && (
                <g
                  transform={`translate(${wrongMark.x},${wrongMark.y})`}
                  style={{ animation: "wrongPop 0.55s ease-out forwards" }}
                >
                  <line x1="-10" y1="-10" x2="10" y2="10" stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
                  <line x1="10" y1="-10" x2="-10" y2="10" stroke="#fb7185" strokeWidth="4" strokeLinecap="round" />
                </g>
              )}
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
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-400">
          <span>전체 20 스테이지 선택</span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">랭킹 닉네임:</span>
            <input
              type="text"
              maxLength={12}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                try {
                  localStorage.setItem("spot_nickname_v1", e.target.value);
                } catch {
                  // ignore
                }
              }}
              className="w-28 rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 text-xs text-white focus:border-sky-400 focus:outline-none"
            />
          </div>
        </div>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {SPOT_STAGES.map((st, i) => {
            const rec = records[st.id];
            const isCurrent = stageIdx === i;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => switchStage(i)}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  isCurrent
                    ? "bg-gradient-to-r from-sky-400 to-indigo-500 text-slate-950 shadow"
                    : rec
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/30"
                    : "bg-white/5 text-slate-400 hover:bg-white/15 hover:text-white"
                }`}
              >
                {rec ? `${st.id} (${rec.grade})` : st.id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ranking Leaderboard */}
      {rankings.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Award className="h-4 w-4" />
            명예의 전당 · 최고 기록 랭킹 TOP {rankings.length}
          </div>
          <div className="divide-y divide-white/5 text-xs">
            {rankings.slice(0, 5).map((r, i) => (
              <div key={`${r.stageId}-${r.score}-${i}`} className="flex items-center justify-between py-1.5">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 shrink-0 whitespace-nowrap text-center font-black text-amber-300">{i + 1}위</span>
                  <span className="font-bold text-white">{r.nickname}</span>
                  <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-sky-300">
                    S{r.stageId}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono">
                  <span className="text-slate-400">{r.elapsed}초</span>
                  <span className="font-black text-amber-300">{r.score.toLocaleString()}점</span>
                  <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-black text-amber-300">
                    {r.grade}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
