"use client";

import { useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { Card, createDeck } from "@/lib/cards";
import { CardView } from "./CardView";

interface PyramidState {
  pyramid: (Card | null)[][]; // 7 rows (1..7 cards)
  stock: Card[];
  waste: Card[];
  removed: number;
}

function initPyramid(): PyramidState {
  const deck = createDeck(["S", "H", "D", "C"], true);
  const pyramid: (Card | null)[][] = [];
  let idx = 0;
  for (let r = 0; r < 7; r++) {
    const row: (Card | null)[] = [];
    for (let c = 0; c <= r; c++) {
      row.push(deck[idx++]);
    }
    pyramid.push(row);
  }
  return {
    pyramid,
    stock: deck.slice(idx),
    waste: [],
    removed: 0,
  };
}

export function PyramidGame() {
  const [state, setState] = useState<PyramidState>(() => initPyramid());
  const [sel, setSel] = useState<{ from: "pyramid" | "waste"; r?: number; c?: number } | null>(null);

  const isExposed = (r: number, c: number) => {
    if (r === 6) return true;
    return !state.pyramid[r + 1][c] && !state.pyramid[r + 1][c + 1];
  };

  const won = state.pyramid.every((row) => row.every((cell) => cell === null));

  const drawStock = () => {
    setSel(null);
    setState((prev) => {
      if (prev.stock.length > 0) {
        return {
          ...prev,
          stock: prev.stock.slice(0, -1),
          waste: [...prev.waste, prev.stock[prev.stock.length - 1]],
        };
      }
      if (prev.waste.length > 0) {
        return { ...prev, stock: [...prev.waste].reverse(), waste: [] };
      }
      return prev;
    });
  };

  const removeCards = (
    a: { from: "pyramid" | "waste"; r?: number; c?: number },
    b?: { from: "pyramid" | "waste"; r?: number; c?: number }
  ) => {
    setState((prev) => {
      const nextPyr = prev.pyramid.map((row) => [...row]);
      let nextWaste = [...prev.waste];
      let count = 0;

      for (const item of [a, b]) {
        if (!item) continue;
        if (item.from === "pyramid" && item.r !== undefined && item.c !== undefined) {
          nextPyr[item.r][item.c] = null;
          count += 1;
        } else if (item.from === "waste") {
          nextWaste = nextWaste.slice(0, -1);
          count += 1;
        }
      }
      return { ...prev, pyramid: nextPyr, waste: nextWaste, removed: prev.removed + count };
    });
    setSel(null);
  };

  const handleCardClick = (target: { from: "pyramid" | "waste"; r?: number; c?: number }, card: Card) => {
    if (target.from === "pyramid" && target.r !== undefined && target.c !== undefined) {
      if (!isExposed(target.r, target.c)) return;
    }

    if (card.rank === 13) {
      removeCards(target);
      return;
    }

    if (!sel) {
      setSel(target);
      return;
    }

    if (sel.from === target.from && sel.r === target.r && sel.c === target.c) {
      setSel(null);
      return;
    }

    const selCard =
      sel.from === "waste"
        ? state.waste[state.waste.length - 1]
        : sel.r !== undefined && sel.c !== undefined
          ? state.pyramid[sel.r][sel.c]
          : null;

    if (selCard && selCard.rank + card.rank === 13) {
      removeCards(sel, target);
    } else {
      setSel(target);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm">
        <div className="font-bold text-white">
          Pyramid (피라미드 · 합이 13이면 제거, K=13 단독 제거) · 제거 {state.removed}장
        </div>
        <button
          type="button"
          onClick={() => {
            setSel(null);
            setState(initPyramid());
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 게임
        </button>
      </div>

      {won && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-emerald-200 font-bold">
          <Trophy className="h-5 w-5 text-amber-400" />
          축하합니다! Pyramid 솔리테어를 클리어했습니다!
        </div>
      )}

      <div className="rounded-2xl bg-amber-950/35 border border-white/10 p-4 space-y-6">
        <div className="flex flex-col items-center space-y-[-28px]">
          {state.pyramid.map((row, r) => (
            <div key={r} className="flex justify-center gap-1.5 sm:gap-2">
              {row.map((card, c) =>
                card ? (
                  <div key={card.id} className={isExposed(r, c) ? "opacity-100" : "opacity-65"}>
                    <CardView
                      card={card}
                      small
                      selected={sel?.from === "pyramid" && sel.r === r && sel.c === c}
                      onClick={() => handleCardClick({ from: "pyramid", r, c }, card)}
                    />
                  </div>
                ) : (
                  <div key={`empty-${r}-${c}`} className="h-16 w-11" />
                )
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-4 pt-6 border-t border-white/10">
          <button
            type="button"
            onClick={drawStock}
            className="flex h-16 w-14 items-center justify-center rounded-lg border-2 border-dashed border-white/25 bg-amber-900/40 text-xs font-bold text-slate-200"
          >
            {state.stock.length > 0 ? `남은 ${state.stock.length}` : "다시"}
          </button>
          {state.waste.length > 0 ? (
            <CardView
              card={state.waste[state.waste.length - 1]}
              small
              selected={sel?.from === "waste"}
              onClick={() => handleCardClick({ from: "waste" }, state.waste[state.waste.length - 1])}
            />
          ) : (
            <div className="h-16 w-11 rounded-lg border border-white/10 bg-white/5" />
          )}
        </div>
      </div>
    </div>
  );
}
