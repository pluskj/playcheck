"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Lightbulb,
  Maximize2,
  RotateCcw,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Card, Suit, createDeck } from "@/lib/cards";
import { CardView } from "./CardView";

type SpiderDiff = 1 | 2 | 4;

interface SpiderState {
  columns: Card[][];
  stock: Card[];
  completedSets: number;
  moves: number;
}

interface SpiderRankEntry {
  nickname: string;
  suits: SpiderDiff;
  score: number;
  seconds: number;
  moves: number;
  date: string;
}

function initSpider(suits: SpiderDiff): SpiderState {
  const suitList: Suit[] =
    suits === 1
      ? ["S", "S", "S", "S"]
      : suits === 2
      ? ["S", "H", "S", "H"]
      : ["S", "H", "D", "C"];
  const deck = [...createDeck(suitList, false), ...createDeck(suitList, false)];
  // Shuffle combined 104-card deck
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const columns: Card[][] = Array.from({ length: 10 }, () => []);
  let idx = 0;
  for (let i = 0; i < 54; i++) {
    const col = i % 10;
    const isTop = i >= 44;
    columns[col].push({ ...deck[idx++], faceUp: isTop });
  }
  const stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));
  return { columns, stock, completedSets: 0, moves: 0 };
}

function isSameSuitRun(cards: Card[]): boolean {
  if (cards.length === 0 || !cards[0].faceUp) return false;
  for (let i = 0; i < cards.length - 1; i++) {
    if (
      !cards[i + 1].faceUp ||
      cards[i].suit !== cards[i + 1].suit ||
      cards[i].rank !== cards[i + 1].rank + 1
    ) {
      return false;
    }
  }
  return true;
}

function checkCompleteRun(col: Card[]): { nextCol: Card[]; completed: boolean } {
  if (col.length < 13) return { nextCol: col, completed: false };
  const tail = col.slice(-13);
  const s = tail[0].suit;
  const valid = tail.every((c, i) => c.faceUp && c.suit === s && c.rank === 13 - i);
  if (!valid) return { nextCol: col, completed: false };
  const remaining = col.slice(0, -13);
  if (remaining.length > 0) {
    remaining[remaining.length - 1] = { ...remaining[remaining.length - 1], faceUp: true };
  }
  return { nextCol: remaining, completed: true };
}

function playCardSfx(
  muted: boolean,
  type: "pick" | "place" | "multi" | "deal" | "win" | "invalid",
  ctxRef: React.MutableRefObject<AudioContext | null>
) {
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
    const now = ctx.currentTime;

    const triggerSnap = (delay: number, pitchMult = 1, vol = 0.26) => {
      const t = now + delay;
      const dur = 0.055;
      const samples = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < samples; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (samples * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2600 * pitchMult, t);
      filter.frequency.exponentialRampToValueAtTime(950 * pitchMult, t + dur);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);
    };

    if (type === "invalid") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.14);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    if (type === "win") {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        g.gain.setValueAtTime(0.16, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.34);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.36);
      });
      return;
    }

    if (type === "multi" || type === "deal") {
      triggerSnap(0, 0.92, 0.22);
      triggerSnap(0.042, 1.05, 0.25);
      triggerSnap(0.084, 1.18, 0.28);
      return;
    }

    triggerSnap(0, type === "pick" ? 1.25 : 1.0, type === "pick" ? 0.2 : 0.28);
  } catch {
    // ignore
  }
}

export function SpiderGame() {
  const [suits, setSuits] = useState<SpiderDiff>(1);
  const [state, setState] = useState<SpiderState>(() => initSpider(1));
  const [history, setHistory] = useState<SpiderState[]>([]);
  const [sel, setSel] = useState<{ col: number; idx: number } | null>(null);
  const [hintTarget, setHintTarget] = useState<{ col: number; idx: number } | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [justMovedId, setJustMovedId] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [nickname, setNickname] = useState("플레이어");
  const [rankings, setRankings] = useState<SpiderRankEntry[]>([]);
  const [saved, setSaved] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const won = state.completedSets >= 8;

  useEffect(() => {
    try {
      const r = localStorage.getItem("spider_rankings_v1");
      if (r) setRankings(JSON.parse(r));
      const n = localStorage.getItem("spider_nickname_v1");
      if (n) setNickname(n);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (won) {
      playCardSfx(muted, "win", audioCtxRef);
      return;
    }
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [won, muted]);

  const triggerShake = (cardId: string) => {
    playCardSfx(muted, "invalid", audioCtxRef);
    setShakeId(cardId);
    setTimeout(() => setShakeId((cur) => (cur === cardId ? null : cur)), 320);
  };

  const markMoved = (cardId: string) => {
    setJustMovedId(cardId);
    setTimeout(() => setJustMovedId((cur) => (cur === cardId ? null : cur)), 240);
  };

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen().catch(() => {});
  };

  const moveRun = (fromCol: number, fromIdx: number, toCol: number) => {
    const col = state.columns[fromCol];
    const moving = col.slice(fromIdx);
    if (!isSameSuitRun(moving)) return false;
    const target = state.columns[toCol];
    const top = target[target.length - 1];
    if (top && top.rank !== moving[0].rank + 1) return false;

    setHistory((h) => [...h.slice(-29), state]);
    playCardSfx(muted, moving.length > 1 ? "multi" : "place", audioCtxRef);
    markMoved(moving[moving.length - 1].id);
    setState((prev) => {
      let completedAdd = 0;
      const nextCols = prev.columns.map((c, idx) => {
        if (idx === fromCol) {
          const rest = c.slice(0, fromIdx);
          if (rest.length > 0) rest[rest.length - 1] = { ...rest[rest.length - 1], faceUp: true };
          return rest;
        }
        if (idx === toCol) {
          const res = checkCompleteRun([...c, ...moving]);
          if (res.completed) {
            completedAdd += 1;
            playCardSfx(muted, "win", audioCtxRef);
          }
          return res.nextCol;
        }
        return c;
      });
      return {
        ...prev,
        columns: nextCols,
        completedSets: prev.completedSets + completedAdd,
        moves: prev.moves + 1,
      };
    });
    setSel(null);
    setHintTarget(null);
    return true;
  };

  // Single-click smart auto-move: prefer same-suit stack -> any-suit stack -> empty column
  const handleAutoMove = (colIdx: number, cardIdx: number) => {
    const col = state.columns[colIdx];
    const moving = col.slice(cardIdx);
    if (!isSameSuitRun(moving)) {
      if (col[cardIdx]) triggerShake(col[cardIdx].id);
      return;
    }
    const lead = moving[0];

    // 1. Same-suit rank + 1
    let targetCol = state.columns.findIndex(
      (c, i) =>
        i !== colIdx &&
        c.length > 0 &&
        c[c.length - 1].suit === lead.suit &&
        c[c.length - 1].rank === lead.rank + 1
    );
    // 2. Any-suit rank + 1
    if (targetCol === -1) {
      targetCol = state.columns.findIndex(
        (c, i) => i !== colIdx && c.length > 0 && c[c.length - 1].rank === lead.rank + 1
      );
    }
    // 3. Empty column (only if not already at bottom of column)
    if (targetCol === -1 && cardIdx > 0) {
      targetCol = state.columns.findIndex((c, i) => i !== colIdx && c.length === 0);
    }

    if (targetCol !== -1) {
      moveRun(colIdx, cardIdx, targetCol);
    } else {
      triggerShake(lead.id);
    }
  };

  const dealRow = () => {
    if (state.stock.length < 10) return;
    setHistory((h) => [...h.slice(-29), state]);
    playCardSfx(muted, "deal", audioCtxRef);
    setState((prev) => {
      const dealt = prev.stock.slice(0, 10).map((c) => ({ ...c, faceUp: true }));
      let completedAdd = 0;
      const nextCols = prev.columns.map((col, idx) => {
        const res = checkCompleteRun([...col, dealt[idx]]);
        if (res.completed) completedAdd += 1;
        return res.nextCol;
      });
      return {
        columns: nextCols,
        stock: prev.stock.slice(10),
        completedSets: prev.completedSets + completedAdd,
        moves: prev.moves + 1,
      };
    });
    setSel(null);
    setHintTarget(null);
  };

  const findSpiderHint = (): { col: number; idx: number } | { deal: true } | null => {
    for (let ci = 0; ci < 10; ci++) {
      const col = state.columns[ci];
      if (col.length === 0) continue;
      let start = col.length - 1;
      while (
        start > 0 &&
        col[start - 1].faceUp &&
        col[start - 1].suit === col[start].suit &&
        col[start - 1].rank === col[start].rank + 1
      ) {
        start--;
      }
      const lead = col[start];
      for (let ti = 0; ti < 10; ti++) {
        if (ti === ci) continue;
        const target = state.columns[ti];
        if (target.length > 0 && target[target.length - 1].rank === lead.rank + 1) {
          return { col: ci, idx: start };
        }
      }
    }
    const emptyCol = state.columns.findIndex((c) => c.length === 0);
    if (emptyCol !== -1) {
      const srcCol = state.columns.findIndex((c) => c.length > 1);
      if (srcCol !== -1) return { col: srcCol, idx: state.columns[srcCol].length - 1 };
    }
    if (state.stock.length >= 10) return { deal: true };
    return null;
  };

  const noMoves = !won && findSpiderHint() === null;

  // 8-second idle auto-hint highlight
  useEffect(() => {
    if (won || noMoves) return;
    setHintTarget(null);
    const id = setTimeout(() => {
      const h = findSpiderHint();
      if (h && "col" in h) setHintTarget(h);
    }, 8000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.moves, won, noMoves]);

  const handleHint = () => {
    const h = findSpiderHint();
    if (!h) return;
    playCardSfx(muted, "pick", audioCtxRef);
    if ("col" in h) setHintTarget(h);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSel(null);
    setHintTarget(null);
  };

  const reset = (nextSuits: SpiderDiff = suits) => {
    setSuits(nextSuits);
    setSel(null);
    setHintTarget(null);
    setHistory([]);
    setSeconds(0);
    setSaved(false);
    setState(initSpider(nextSuits));
  };

  const finalScore = Math.max(500, suits * 1500 + state.completedSets * 250 - state.moves * 4 - seconds);

  const handleSaveRank = () => {
    if (saved) return;
    const entry: SpiderRankEntry = {
      nickname: nickname.trim() || "플레이어",
      suits,
      score: finalScore,
      seconds,
      moves: state.moves,
      date: new Date().toLocaleDateString("ko-KR"),
    };
    const next = [...rankings, entry].sort((a, b) => b.score - a.score).slice(0, 10);
    setRankings(next);
    setSaved(true);
    try {
      localStorage.setItem("spider_rankings_v1", JSON.stringify(next));
      localStorage.setItem("spider_nickname_v1", entry.nickname);
    } catch {
      // ignore
    }
  };

  const timeStr = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <div
      ref={rootRef}
      className="flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-700/60 shadow-2xl"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 50% 35%, rgba(28,138,82,0.22), rgba(4,30,18,0.68)), url('/games/freecell/img/table_felt.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <style>{`
        @keyframes cardShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        @keyframes cardArrive {
          0% { transform: translateY(-16px) scale(1.06); }
          100% { transform: translateY(0) scale(1); }
        }
      `}</style>

      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-black/45 px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold text-white backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-purple-500/25 border border-purple-400/40 px-2.5 py-0.5 text-purple-200">
            Spider
          </span>
          <div className="inline-flex rounded-full border border-white/15 bg-black/30 p-0.5 text-[11px]">
            {([1, 2, 4] as SpiderDiff[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => reset(s)}
                className={`rounded-full px-2.5 py-0.5 font-bold transition ${
                  suits === s ? "bg-emerald-500 text-slate-950" : "text-slate-300 hover:text-white"
                }`}
              >
                {s === 1 ? "1수트" : s === 2 ? "2수트" : "4수트"}
              </button>
            ))}
          </div>
          <span className="text-emerald-200 text-xs">완성 {state.completedSets}/8 · 이동 {state.moves}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-white/90">{timeStr}</span>
          <button type="button" onClick={() => setMuted((m) => !m)} className="text-white/80 hover:text-white" title="사운드">
            {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs text-white hover:bg-white/20 transition"
            title="전체 화면"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">전체 화면</span>
          </button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[960px] xl:max-w-[1080px] flex-1 overflow-hidden p-3 sm:p-5 pb-6 space-y-4">
        {won && (
          <div className="rounded-2xl border border-amber-300/60 bg-slate-950/80 p-4 text-center text-amber-100 space-y-3 shadow-xl">
            <div className="flex items-center justify-center gap-2 text-base font-black text-amber-300">
              <Trophy className="h-5 w-5" />
              🎉 Spider {suits}수트 클리어! {finalScore.toLocaleString()}점 ({timeStr})
            </div>
            {!saved ? (
              <div className="mx-auto flex max-w-xs gap-2">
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
              <div className="text-xs font-bold text-emerald-300">✓ 명예의 전당에 등록되었습니다!</div>
            )}
          </div>
        )}

        {noMoves && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/50 bg-rose-950/75 px-4 py-3 text-rose-100 font-bold">
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-400" />
              게임 오버! 더 이상 이동하거나 돌릴 수 있는 카드가 없습니다.
            </div>
            <div className="flex gap-2">
              {history.length > 0 && (
                <button type="button" onClick={undo} className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950">
                  실행 취소
                </button>
              )}
              <button type="button" onClick={() => reset(suits)} className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-black text-white">
                새 게임
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2.5 min-h-[380px]">
          {state.columns.map((col, colIdx) => {
            const overlapUp =
              col.length <= 8 ? "-98%" : col.length <= 12 ? "-110%" : "-120%";
            const overlapDown = col.length <= 8 ? "-118%" : "-126%";

            return (
              <div
                key={colIdx}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => sel && moveRun(sel.col, sel.idx, colIdx)}
                className="flex flex-col items-center w-full"
              >
                {col.length === 0 ? (
                  <button
                    type="button"
                    onClick={() => sel && moveRun(sel.col, sel.idx, colIdx)}
                    className="w-full aspect-[5/7] rounded-lg sm:rounded-xl border-2 border-dashed border-emerald-200/25 bg-black/10 text-[10px] text-emerald-100/40"
                  >
                    빈칸
                  </button>
                ) : (
                  col.map((card, cardIdx) => {
                    const canMove = isSameSuitRun(col.slice(cardIdx));
                    const isHinted = hintTarget?.col === colIdx && hintTarget.idx === cardIdx;
                    return (
                      <div
                        key={card.id}
                        className="relative w-full"
                        style={{
                          marginTop: cardIdx === 0 ? 0 : card.faceUp ? overlapUp : overlapDown,
                          zIndex: cardIdx + 1,
                        }}
                      >
                        <CardView
                          card={card}
                          small
                          draggable={canMove}
                          onDragStart={() => canMove && setSel({ col: colIdx, idx: cardIdx })}
                          selected={sel?.col === colIdx && cardIdx >= sel.idx}
                          hinted={isHinted}
                          shaking={shakeId === card.id}
                          justPlaced={justMovedId === card.id}
                          onClick={() => handleAutoMove(colIdx, cardIdx)}
                        />
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>

        {rankings.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5 space-y-2 backdrop-blur-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Award className="h-4 w-4" />
              Spider 명예의 전당 TOP {Math.min(5, rankings.length)}
            </div>
            <div className="divide-y divide-white/5 text-xs">
              {rankings.slice(0, 5).map((r, i) => (
                <div key={`${r.nickname}-${r.score}-${i}`} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <span className="w-12 shrink-0 whitespace-nowrap font-black text-amber-300">
                      {i === 0 ? "👑 1위" : `${i + 1}위`}
                    </span>
                    <span className="font-bold text-white">{r.nickname}</span>
                    <span className="rounded bg-purple-500/25 px-1.5 py-0.5 text-[10px] text-purple-200">
                      {r.suits}수트
                    </span>
                  </div>
                  <span className="font-mono font-black text-amber-300">{r.score.toLocaleString()}점</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Toolbar */}
      <div className="flex items-center justify-between bg-black/45 px-5 py-3 text-xs font-bold text-slate-200">
        <div className="flex items-center gap-6">
          <button type="button" onClick={() => reset(suits)} className="flex flex-col items-center gap-1 hover:text-white">
            <RotateCcw className="h-4 w-4 text-sky-400" />
            신규
          </button>
          <button
            type="button"
            onClick={handleHint}
            disabled={won || noMoves}
            className="flex flex-col items-center gap-1 hover:text-white disabled:opacity-40"
          >
            <Lightbulb className="h-4 w-4 text-cyan-300" />
            힌트
          </button>
          <button
            type="button"
            onClick={undo}
            disabled={history.length === 0}
            className="flex flex-col items-center gap-1 hover:text-white disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4 text-amber-400" />
            실행 취소
          </button>
        </div>

        <button
          type="button"
          onClick={dealRow}
          disabled={state.stock.length < 10}
          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-500 disabled:opacity-40"
        >
          카드 10장 돌리기 ({Math.floor(state.stock.length / 10)}회 남음)
        </button>
      </div>
    </div>
  );
}
