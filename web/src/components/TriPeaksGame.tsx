"use client";

import { useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { Card, createDeck } from "@/lib/cards";
import { CardView } from "./CardView";

interface TriPeaksState {
  board: (Card | null)[]; // 28 cards: 18 face-down + 10 bottom row face-up
  stock: Card[];
  waste: Card;
  streak: number;
}

// Simple 28-card 3-row pyramid-like layout for clean responsive play (rows of 3, 6, 9, 10)
function initTriPeaks(): TriPeaksState {
  const deck = createDeck(["S", "H", "D", "C"], true);
  const board = deck.slice(0, 28).map((c, i) => ({ ...c, faceUp: i >= 18 }));
  const waste = deck[28];
  const stock = deck.slice(29);
  return { board, stock, waste, streak: 0 };
}

function isAdjacentRank(a: number, b: number): boolean {
  const diff = Math.abs(a - b);
  return diff === 1 || diff === 12; // A <-> K wrap-around
}

export function TriPeaksGame() {
  const [state, setState] = useState<TriPeaksState>(() => initTriPeaks());

  const won = state.board.every((c) => c === null);

  const isPlayable = (idx: number) => {
    if (!state.board[idx]) return false;
    if (idx >= 18) return true;
    // Row 2 (9..17) covered by Row 3 (18..27)
    if (idx >= 9) {
      const c1 = idx + 9;
      const c2 = idx + 10;
      return !state.board[c1] && !state.board[c2];
    }
    // Row 1 (3..8) covered by Row 2 (9..17)
    if (idx >= 3) {
      const offset = idx - 3;
      const base = 9 + offset + Math.floor(offset / 2);
      return !state.board[base] && !state.board[base + 1];
    }
    // Row 0 (0..2) covered by Row 1 (3..8)
    const c1 = 3 + idx * 2;
    const c2 = c1 + 1;
    return !state.board[c1] && !state.board[c2];
  };

  const playCard = (idx: number) => {
    const card = state.board[idx];
    if (!card || !isPlayable(idx)) return;
    if (!isAdjacentRank(card.rank, state.waste.rank)) return;

    setState((prev) => {
      const nextBoard = [...prev.board];
      nextBoard[idx] = null;
      return {
        ...prev,
        board: nextBoard,
        waste: { ...card, faceUp: true },
        streak: prev.streak + 1,
      };
    });
  };

  const drawStock = () => {
    if (state.stock.length === 0) return;
    setState((prev) => ({
      ...prev,
      stock: prev.stock.slice(0, -1),
      waste: { ...prev.stock[prev.stock.length - 1], faceUp: true },
      streak: 0,
    }));
  };

  const renderSlice = (start: number, end: number) =>
    state.board.slice(start, end).map((card, offset) => {
      const idx = start + offset;
      if (!card) return <div key={`e-${idx}`} className="h-16 w-11" />;
      const playable = isPlayable(idx);
      const displayCard = playable ? { ...card, faceUp: true } : card;
      return (
        <CardView
          key={card.id}
          card={displayCard}
          small
          onClick={() => playCard(idx)}
        />
      );
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm">
        <div className="font-bold text-white">
          TriPeaks (트라이픽스 · ±1 숫자 연속 제거) · 콤보 {state.streak}
        </div>
        <button
          type="button"
          onClick={() => setState(initTriPeaks())}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 게임
        </button>
      </div>

      {won && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-emerald-200 font-bold">
          <Trophy className="h-5 w-5 text-amber-400" />
          축하합니다! TriPeaks를 클리어했습니다!
        </div>
      )}

      <div className="rounded-2xl bg-emerald-950/40 border border-white/10 p-4 space-y-4">
        <div className="flex flex-col items-center space-y-[-20px]">
          <div className="flex gap-12 sm:gap-20">{renderSlice(0, 3)}</div>
          <div className="flex gap-3 sm:gap-6">{renderSlice(3, 9)}</div>
          <div className="flex gap-1 sm:gap-2">{renderSlice(9, 18)}</div>
          <div className="flex gap-1 sm:gap-1.5">{renderSlice(18, 28)}</div>
        </div>

        <div className="flex items-center justify-center gap-4 pt-6 border-t border-white/10">
          <button
            type="button"
            onClick={drawStock}
            disabled={state.stock.length === 0}
            className="flex h-16 w-14 items-center justify-center rounded-lg border-2 border-dashed border-white/25 bg-emerald-900/40 text-xs font-bold text-slate-200 disabled:opacity-40"
          >
            {state.stock.length > 0 ? `덱 (${state.stock.length})` : "소진"}
          </button>
          <CardView card={state.waste} small />
        </div>
      </div>
    </div>
  );
}
