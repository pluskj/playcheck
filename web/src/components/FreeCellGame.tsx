"use client";

import { useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { Card, Suit, createDeck, isRed } from "@/lib/cards";
import { CardView } from "./CardView";

interface FreeCellState {
  freeCells: (Card | null)[];
  foundations: Record<Suit, Card[]>;
  columns: Card[][];
  moves: number;
}

function initFreeCell(): FreeCellState {
  const deck = createDeck(["S", "H", "D", "C"], true);
  const columns: Card[][] = Array.from({ length: 8 }, () => []);
  deck.forEach((c, i) => columns[i % 8].push(c));
  return {
    freeCells: [null, null, null, null],
    foundations: { S: [], H: [], D: [], C: [] },
    columns,
    moves: 0,
  };
}

export function FreeCellGame() {
  const [state, setState] = useState<FreeCellState>(() => initFreeCell());
  const [sel, setSel] = useState<{ from: "free" | "col"; index: number } | null>(null);

  const won =
    state.foundations.S.length === 13 &&
    state.foundations.H.length === 13 &&
    state.foundations.D.length === 13 &&
    state.foundations.C.length === 13;

  const getSelectedCard = (): Card | null => {
    if (!sel) return null;
    if (sel.from === "free") return state.freeCells[sel.index];
    const col = state.columns[sel.index];
    return col[col.length - 1] || null;
  };

  const removeSelectedFromSource = (prev: FreeCellState): FreeCellState => {
    if (!sel) return prev;
    if (sel.from === "free") {
      const nextFree = [...prev.freeCells];
      nextFree[sel.index] = null;
      return { ...prev, freeCells: nextFree };
    }
    return {
      ...prev,
      columns: prev.columns.map((c, i) => (i === sel.index ? c.slice(0, -1) : c)),
    };
  };

  const moveToFreeCell = (cellIdx: number) => {
    if (state.freeCells[cellIdx]) {
      setSel(
        sel?.from === "free" && sel.index === cellIdx ? null : { from: "free", index: cellIdx }
      );
      return;
    }
    const card = getSelectedCard();
    if (!card) return;
    setState((prev) => {
      const cleaned = removeSelectedFromSource(prev);
      const nextFree = [...cleaned.freeCells];
      nextFree[cellIdx] = card;
      return { ...cleaned, freeCells: nextFree, moves: prev.moves + 1 };
    });
    setSel(null);
  };

  const moveToFoundation = (suit: Suit) => {
    const card = getSelectedCard();
    if (!card || card.suit !== suit) return;
    const pile = state.foundations[suit];
    const top = pile[pile.length - 1];
    const valid = (!top && card.rank === 1) || (!!top && top.rank + 1 === card.rank);
    if (!valid) return;

    setState((prev) => {
      const cleaned = removeSelectedFromSource(prev);
      return {
        ...cleaned,
        foundations: { ...cleaned.foundations, [suit]: [...cleaned.foundations[suit], card] },
        moves: prev.moves + 1,
      };
    });
    setSel(null);
  };

  const handleColClick = (colIdx: number) => {
    if (!sel) {
      if (state.columns[colIdx].length > 0) setSel({ from: "col", index: colIdx });
      return;
    }
    if (sel.from === "col" && sel.index === colIdx) {
      setSel(null);
      return;
    }
    const card = getSelectedCard();
    if (!card) {
      setSel(null);
      return;
    }
    const targetCol = state.columns[colIdx];
    const targetTop = targetCol[targetCol.length - 1];
    const valid =
      !targetTop ||
      (isRed(targetTop.suit) !== isRed(card.suit) && targetTop.rank === card.rank + 1);
    if (!valid) {
      setSel(null);
      return;
    }
    setState((prev) => {
      const cleaned = removeSelectedFromSource(prev);
      return {
        ...cleaned,
        columns: cleaned.columns.map((c, i) => (i === colIdx ? [...c, card] : c)),
        moves: prev.moves + 1,
      };
    });
    setSel(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm">
        <div className="font-bold text-white">FreeCell (프리셀) · 이동 {state.moves}회</div>
        <button
          type="button"
          onClick={() => {
            setSel(null);
            setState(initFreeCell());
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-rose-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 게임
        </button>
      </div>

      {won && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-emerald-200 font-bold">
          <Trophy className="h-5 w-5 text-amber-400" />
          축하합니다! FreeCell을 클리어했습니다!
        </div>
      )}

      {/* Top Row: 4 FreeCells + 4 Foundations */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-rose-950/40 border border-white/10 p-4">
        <div className="flex gap-2">
          {state.freeCells.map((card, i) =>
            card ? (
              <CardView
                key={card.id}
                card={card}
                small
                selected={sel?.from === "free" && sel.index === i}
                onClick={() => moveToFreeCell(i)}
              />
            ) : (
              <button
                key={i}
                type="button"
                onClick={() => moveToFreeCell(i)}
                className="flex h-16 w-11 items-center justify-center rounded-lg border-2 border-dashed border-white/20 bg-white/5 text-[10px] text-white/40 hover:border-amber-400"
              >
                FREE
              </button>
            )
          )}
        </div>

        <div className="flex gap-2">
          {(["S", "H", "D", "C"] as Suit[]).map((suit) => {
            const pile = state.foundations[suit];
            const top = pile[pile.length - 1];
            return top ? (
              <CardView key={suit} card={top} small onClick={() => moveToFoundation(suit)} />
            ) : (
              <button
                key={suit}
                type="button"
                onClick={() => moveToFoundation(suit)}
                className="flex h-16 w-11 items-center justify-center rounded-lg border-2 border-dashed border-white/20 bg-white/5 text-lg text-white/40 hover:border-amber-400"
              >
                {suit === "S" ? "♠" : suit === "H" ? "♥" : suit === "D" ? "♦" : "♣"}
              </button>
            );
          })}
        </div>
      </div>

      {/* 8 Columns */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 rounded-2xl bg-rose-950/40 border border-white/10 p-3 min-h-[340px]">
        {state.columns.map((col, ci) => (
          <div key={ci} className="flex flex-col items-center">
            {col.length === 0 ? (
              <button
                type="button"
                onClick={() => handleColClick(ci)}
                className="h-16 w-11 rounded-lg border-2 border-dashed border-white/15 bg-white/5 text-[10px] text-white/30"
              >
                빈칸
              </button>
            ) : (
              col.map((card, idx) => (
                <div key={card.id} style={{ marginTop: idx === 0 ? 0 : -44 }}>
                  <CardView
                    card={card}
                    small
                    selected={sel?.from === "col" && sel.index === ci && idx === col.length - 1}
                    onClick={() => handleColClick(ci)}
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
