"use client";

import { useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { Card, createDeck } from "@/lib/cards";
import { CardView } from "./CardView";

interface SpiderState {
  columns: Card[][];
  stock: Card[];
  completedSets: number;
  moves: number;
}

function initSpider(): SpiderState {
  // 2 decks of Spades (104 cards, 1-suit mode for smooth browser play)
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
  const valid = tail.every(
    (c, i) => c.faceUp && c.rank === 13 - i
  );
  if (!valid) return { nextCol: col, completed: false };
  const remaining = col.slice(0, -13);
  if (remaining.length > 0) {
    remaining[remaining.length - 1] = { ...remaining[remaining.length - 1], faceUp: true };
  }
  return { nextCol: remaining, completed: true };
}

export function SpiderGame() {
  const [state, setState] = useState<SpiderState>(() => initSpider());
  const [sel, setSel] = useState<{ col: number; idx: number } | null>(null);

  const dealRow = () => {
    if (state.stock.length < 10) return;
    setSel(null);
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
    if (!card.faceUp) return;

    if (!sel) {
      // Verify descending sequence from cardIdx to bottom
      const slice = col.slice(cardIdx);
      const isRun = slice.every((c, i) => i === 0 || slice[i - 1].rank === c.rank + 1);
      if (isRun) setSel({ col: colIdx, idx: cardIdx });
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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm">
        <div className="font-bold text-white">
          Spider (스파이더) · 완성 세트 {state.completedSets}/8 · 이동 {state.moves}회
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={dealRow}
            disabled={state.stock.length < 10}
            className="rounded-lg bg-purple-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-purple-500 disabled:opacity-40"
          >
            카드 10장 돌리기 ({Math.floor(state.stock.length / 10)}회 남음)
          </button>
          <button
            type="button"
            onClick={() => {
              setSel(null);
              setState(initSpider());
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            새 게임
          </button>
        </div>
      </div>

      {state.completedSets >= 8 && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-emerald-200 font-bold">
          <Trophy className="h-5 w-5 text-amber-400" />
          축하합니다! Spider 솔리테어 8세트를 모두 완성했습니다!
        </div>
      )}

      <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 rounded-2xl bg-purple-950/40 border border-white/10 p-3 min-h-[380px]">
        {state.columns.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col items-center">
            {col.length === 0 ? (
              <button
                type="button"
                onClick={() => handleCardClick(colIdx, 0)}
                className="h-16 w-11 rounded-lg border-2 border-dashed border-white/15 bg-white/5 text-xs text-white/30"
              >
                빈칸
              </button>
            ) : (
              col.map((card, cardIdx) => (
                <div
                  key={card.id}
                  style={{ marginTop: cardIdx === 0 ? 0 : card.faceUp ? -44 : -54 }}
                >
                  <CardView
                    card={card}
                    small
                    selected={sel?.col === colIdx && sel.idx === cardIdx}
                    onClick={() => handleCardClick(colIdx, cardIdx)}
                  />
                </div>
              ))
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
