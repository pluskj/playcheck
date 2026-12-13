"use client";

import { useRef, useState } from "react";
import { Zap, Brain, Share2 } from "lucide-react";

export function ReactionGame() {
  const [phase, setPhase] = useState<"idle" | "waiting" | "ready" | "result" | "tooSoon">("idle");
  const [ms, setMs] = useState<number | null>(null);
  const [bestMs, setBestMs] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const startRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Number memory state
  const [memLevel, setMemLevel] = useState(1);
  const [memPhase, setMemPhase] = useState<"idle" | "show" | "input" | "fail">("idle");
  const [memNumber, setMemNumber] = useState("");
  const [memInput, setMemInput] = useState("");

  const startReaction = () => {
    setPhase("waiting");
    const delay = 1500 + Math.floor(Math.random() * 2500);
    timerRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setPhase("ready");
    }, delay);
  };

  const handleBoxClick = () => {
    if (phase === "idle" || phase === "result" || phase === "tooSoon") {
      startReaction();
      return;
    }
    if (phase === "waiting") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setPhase("tooSoon");
      return;
    }
    if (phase === "ready") {
      const elapsed = Math.round(performance.now() - startRef.current);
      setMs(elapsed);
      setBestMs((prev) => (prev === null || elapsed < prev ? elapsed : prev));
      setPhase("result");
    }
  };

  const startMemory = (lvl: number) => {
    const digits = Array.from({ length: lvl + 2 }, () => Math.floor(Math.random() * 10)).join("");
    setMemNumber(digits);
    setMemInput("");
    setMemPhase("show");
    setTimeout(() => setMemPhase("input"), 1400 + lvl * 250);
  };

  const submitMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (memInput.trim() === memNumber) {
      const next = memLevel + 1;
      setMemLevel(next);
      startMemory(next);
    } else {
      setMemPhase("fail");
    }
  };

  const shareScore = async () => {
    const text = `내 반응속도 기록: ${bestMs ?? ms}ms! 너도 도전해 봐 👉 https://play.mpluskj.com/reaction/`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      {/* 1. Reaction Speed Test */}
      <section className="rounded-3xl border border-white/15 bg-white/5 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-white">
            <Zap className="h-5 w-5 text-amber-400" />
            <span>반응속도 테스트 (ms)</span>
          </div>
          {bestMs !== null && (
            <button
              type="button"
              onClick={shareScore}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-300"
            >
              <Share2 className="h-3.5 w-3.5" />
              {copied ? "복사 완료!" : `최고 기록 ${bestMs}ms 공유`}
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleBoxClick}
          className={`w-full h-56 rounded-2xl flex flex-col items-center justify-center text-center p-6 transition select-none ${
            phase === "waiting"
              ? "bg-rose-600 text-white"
              : phase === "ready"
                ? "bg-emerald-500 text-slate-950"
                : "bg-slate-800 text-white hover:bg-slate-700"
          }`}
        >
          {phase === "idle" && (
            <>
              <div className="text-2xl font-extrabold">클릭해서 시작하기</div>
              <p className="mt-2 text-xs text-slate-300">화면이 초록색으로 바뀌는 순간 최대한 빠르게 클릭하세요!</p>
            </>
          )}
          {phase === "waiting" && <div className="text-2xl font-extrabold">초록색이 될 때까지 기다리세요...</div>}
          {phase === "ready" && <div className="text-3xl font-extrabold">지금 클릭하세요!!</div>}
          {phase === "tooSoon" && (
            <>
              <div className="text-2xl font-extrabold text-amber-400">너무 빨랐어요!</div>
              <p className="mt-2 text-xs text-slate-300">다시 클릭해서 재도전</p>
            </>
          )}
          {phase === "result" && (
            <>
              <div className="text-4xl font-extrabold text-emerald-400">{ms} ms</div>
              <p className="mt-2 text-xs text-slate-300">
                {(ms || 999) < 220 ? "⚡ 프로게이머급 반사신경!" : (ms || 999) < 300 ? "👍 평균 이상 빠른 반응속도" : "🙂 한 번 더 클릭해서 기록 단축!"}
              </p>
            </>
          )}
        </button>
      </section>

      {/* 2. Number Memory Test */}
      <section className="rounded-3xl border border-white/15 bg-white/5 p-6 space-y-4">
        <div className="flex items-center gap-2 font-bold text-white">
          <Brain className="h-5 w-5 text-sky-400" />
          <span>숫자 기억력 테스트 (레벨 {memLevel} · {memLevel + 2}자리)</span>
        </div>

        <div className="rounded-2xl bg-slate-900 p-6 text-center space-y-4">
          {memPhase === "idle" && (
            <button
              type="button"
              onClick={() => { setMemLevel(1); startMemory(1); }}
              className="rounded-xl bg-sky-600 px-6 py-3 text-sm font-bold text-white hover:bg-sky-500"
            >
              기억력 테스트 시작
            </button>
          )}
          {memPhase === "show" && (
            <div className="font-mono text-4xl font-extrabold tracking-widest text-sky-400">
              {memNumber}
            </div>
          )}
          {memPhase === "input" && (
            <form onSubmit={submitMemory} className="flex flex-col items-center gap-3">
              <input
                type="text"
                autoFocus
                value={memInput}
                onChange={(e) => setMemInput(e.target.value)}
                placeholder="방금 본 숫자를 입력하세요"
                className="w-full max-w-xs rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-center font-mono text-xl font-bold text-white"
              />
              <button type="submit" className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white">
                제출
              </button>
            </form>
          )}
          {memPhase === "fail" && (
            <div className="space-y-3">
              <div className="text-lg font-bold text-rose-400">아쉽네요! 도달 레벨: {memLevel} ({memLevel + 2}자리)</div>
              <div className="text-xs text-slate-400">정답: {memNumber}</div>
              <button
                type="button"
                onClick={() => { setMemLevel(1); startMemory(1); }}
                className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                다시 도전
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
