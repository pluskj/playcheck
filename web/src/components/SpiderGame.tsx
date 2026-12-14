"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Lightbulb, Maximize2, RotateCcw, Trophy, Undo2, Volume2, VolumeX } from "lucide-react";
import { Card, createDeck } from "@/lib/cards";
import { CardView } from "./CardView";

interface SpiderState {
  columns: Card[][];
  stock: Card[];
  completedSets: number;
  moves: number;
}

function initSpider(): SpiderState {
  const deck = [
    ...createDeck(["S", "S", "S", "S"], false),
    ...createDeck(["S", "S", "S", "S"], false),
  ];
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

function checkCompleteRun(col: Card[]): { nextCol: Card[]; completed: boolean } {
  if (col.length < 13) return { nextCol: col, completed: false };
  const tail = col.slice(-13);
  const valid = tail.every((c, i) => c.faceUp && c.rank === 13 - i);
  if (!valid) return { nextCol: col, completed: false };
  const remaining = col.slice(0, -13);
  if (remaining.length > 0) {
    remaining[remaining.length - 1] = { ...remaining[remaining.length - 1], faceUp: true };
  }
  return { nextCol: remaining, completed: true };
}

function playCardSfx(muted: boolean, type: "pick" | "place" | "deal", ctxRef: React.MutableRefObject<AudioContext | null>) {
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
    osc.type = "sine";
    osc.frequency.setValueAtTime(type === "pick" ? 440 : type === "deal" ? 560 : 300, ctx.currentTime);
    gain.gain.setValueAtTime(0.11, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  } catch {
    // ignore
  }
}

export function SpiderGame() {
  const [state, setState] = useState<SpiderState>(() => initSpider());
  const [history, setHistory] = useState<SpiderState[]>([]);
  const [sel, setSel] = useState<{ col: number; idx: number } | null>(null);
  const [hintMsg, setHintMsg] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen().catch(() => {});
  };

  const won = state.completedSets >= 8;

  useEffect(() => {
    if (won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [won]);

  const timeStr = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  const dealRow = () => {
    if (state.stock.length < 10) return;
    setSel(null);
    setHistory((h) => [...h.slice(-20), state]);
    playCardSfx(muted, "deal", audioCtxRef);
    setState((prev) => {
      const deal = prev.stock.slice(0, 10).map((c) => ({ ...c, faceUp: true }));
      let completedAdd = 0;
      const nextCols = prev.columns.map((col, ci) => {
        const res = checkCompleteRun([...col, deal[ci]]);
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
  };

  const handleCardClick = (colIdx: number, cardIdx: number) => {
    const col = state.columns[colIdx];
    const card = col[cardIdx];
    if (card && !card.faceUp) return;

    if (!sel) {
      if (!card) return;
      const slice = col.slice(cardIdx);
      const isRun = slice.every((c, i) => i === 0 || slice[i - 1].rank === c.rank + 1);
      if (isRun) {
        playCardSfx(muted, "pick", audioCtxRef);
        setSel({ col: colIdx, idx: cardIdx });
      }
      return;
    }

    if (sel.col === colIdx) {
      setSel(null);
      return;
    }

    const moving = state.columns[sel.col].slice(sel.idx);
    const targetTop = col[col.length - 1];
    const valid = !targetTop || targetTop.rank === moving[0].rank + 1;
    if (!valid) {
      setSel(null);
      return;
    }

    setHistory((h) => [...h.slice(-20), state]);
    playCardSfx(muted, "place", audioCtxRef);
    setState((prev) => {
      let completedAdd = 0;
      const nextCols = prev.columns.map((c, ci) => {
        if (ci === sel.col) {
          const sliced = c.slice(0, sel.idx);
          if (sliced.length > 0) {
            sliced[sliced.length - 1] = { ...sliced[sliced.length - 1], faceUp: true };
          }
          return sliced;
        }
        if (ci === colIdx) {
          const res = checkCompleteRun([...c, ...moving]);
          if (res.completed) completedAdd += 1;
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
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSel(null);
  };

  const handleDoubleClick = (colIdx: number, cardIdx: number) => {
    const col = state.columns[colIdx];
    const moving = col.slice(cardIdx);
    if (moving.length === 0 || !moving[0].faceUp) return;
    for (let i = 0; i < moving.length - 1; i++) {
      if (moving[i].rank !== moving[i + 1].rank + 1) return;
    }

    // Prefer a column whose top card is rank + 1, else an empty column
    let targetCol = state.columns.findIndex(
      (c, i) => i !== colIdx && c.length > 0 && c[c.length - 1].rank === moving[0].rank + 1
    );
    if (targetCol === -1) {
      targetCol = state.columns.findIndex((c, i) => i !== colIdx && c.length === 0);
    }
    if (targetCol === -1) return;

    setHistory((h) => [...h.slice(-29), state]);
    playCardSfx(muted, "place", audioCtxRef);
    setState((prev) => {
      let completedAdd = 0;
      const nextCols = prev.columns.map((c, idx) => {
        if (idx === colIdx) {
          const rest = c.slice(0, cardIdx);
          if (rest.length > 0) rest[rest.length - 1] = { ...rest[rest.length - 1], faceUp: true };
          return rest;
        }
        if (idx === targetCol) {
          const res = checkCompleteRun([...c, ...moving]);
          if (res.completed) completedAdd += 1;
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
  };

  const findSpiderHint = (): { col: number; idx: number; text: string } | { deal: true; text: string } | null => {
    // 1. Find a face-up run that can stack onto rank + 1
    for (let ci = 0; ci < 10; ci++) {
      const col = state.columns[ci];
      if (col.length === 0) continue;
      // Find topmost valid descending run start
      let start = col.length - 1;
      while (start > 0 && col[start - 1].faceUp && col[start - 1].rank === col[start].rank + 1) {
        start--;
      }
      const lead = col[start];
      for (let ti = 0; ti < 10; ti++) {
        if (ti === ci) continue;
        const target = state.columns[ti];
        if (target.length > 0 && target[target.length - 1].rank === lead.rank + 1) {
          return { col: ci, idx: start, text: `${ci + 1}번 줄 → ${ti + 1}번 줄로 이동` };
        }
      }
    }
    // 2. Move to an empty column
    const emptyCol = state.columns.findIndex((c) => c.length === 0);
    if (emptyCol !== -1) {
      const srcCol = state.columns.findIndex((c) => c.length > 1);
      if (srcCol !== -1) {
        return { col: srcCol, idx: state.columns[srcCol].length - 1, text: `${srcCol + 1}번 줄 카드를 빈 열(${emptyCol + 1}번)로 이동` };
      }
    }
    // 3. Deal new row if stock available
    if (state.stock.length >= 10) {
      return { deal: true, text: "하단의 '카드 10장 돌리기'를 눌러 새 카드를 받으세요" };
    }
    return null;
  };

  const noMoves = !won && findSpiderHint() === null;

  const handleHint = () => {
    const h = findSpiderHint();
    if (!h) return;
    playCardSfx(muted, "pick", audioCtxRef);
    setHintMsg(h.text);
    if ("col" in h) setSel({ col: h.col, idx: h.idx });
  };

  const reset = () => {
    setSel(null);
    setHintMsg(null);
    setHistory([]);
    setSeconds(0);
    setState(initSpider());
  };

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
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-black/40 px-5 py-3 text-xs sm:text-sm font-bold text-white backdrop-blur-xs">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-purple-500/25 border border-purple-400/40 px-2.5 py-0.5 text-purple-200">
            Spider
          </span>
          <span className="text-emerald-200">완성 {state.completedSets}/8 · 이동 {state.moves}회</span>
        </div>
        <div className="flex items-center gap-4">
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

      <div className="mx-auto w-full max-w-[920px] xl:max-w-[1060px] flex-1 overflow-y-auto p-3 sm:p-5 pb-6 space-y-3">
        {won && (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-300/50 bg-amber-500/25 p-4 text-amber-100 font-bold">
            <Trophy className="h-5 w-5 text-amber-300" />
            축하합니다! Spider 솔리테어 8세트를 {timeStr} 만에 완성했습니다!
          </div>
        )}

        {noMoves && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/50 bg-rose-950/75 px-4 py-3.5 text-rose-100 font-bold">
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-400" />
              게임 오버! 더 이상 이동하거나 돌릴 수 있는 카드가 없습니다.
            </div>
            <div className="flex gap-2">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={undo}
                  className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950"
                >
                  실행 취소
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-black text-white"
              >
                새 게임
              </button>
            </div>
          </div>
        )}

        {hintMsg && !won && !noMoves && (
          <div className="rounded-xl border border-cyan-400/40 bg-cyan-950/60 px-4 py-2 text-center text-xs font-bold text-cyan-200">
            💡 힌트: {hintMsg}
          </div>
        )}

        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 sm:gap-2 min-h-[360px]">
          {state.columns.map((col, colIdx) => (
            <div
              key={colIdx}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleCardClick(colIdx, col.length)}
              className="flex flex-col items-center w-full"
            >
              {col.length === 0 ? (
                <button
                  type="button"
                  onClick={() => handleCardClick(colIdx, 0)}
                  className="w-full aspect-[5/7] rounded-lg sm:rounded-xl border-2 border-dashed border-emerald-200/25 bg-black/10 text-[10px] text-emerald-100/40"
                >
                  빈칸
                </button>
              ) : (
                col.map((card, cardIdx) => (
                  <div
                    key={card.id}
                    className="relative w-full"
                    style={{ marginTop: cardIdx === 0 ? 0 : card.faceUp ? "-105%" : "-120%", zIndex: cardIdx + 1 }}
                  >
                    <CardView
                      card={card}
                      small
                      draggable={card.faceUp}
                      onDragStart={() => card.faceUp && setSel({ col: colIdx, idx: cardIdx })}
                      selected={sel?.col === colIdx && sel.idx === cardIdx}
                      onClick={() => handleCardClick(colIdx, cardIdx)}
                      onDoubleClick={() => card.faceUp && handleDoubleClick(colIdx, cardIdx)}
                    />
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Toolbar */}
      <div className="flex items-center justify-between bg-black/45 px-5 py-3 text-xs font-bold text-slate-200">
        <div className="flex items-center gap-6">
          <button type="button" onClick={reset} className="flex flex-col items-center gap-1 hover:text-white">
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
