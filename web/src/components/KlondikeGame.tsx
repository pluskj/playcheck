"use client";

import { useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";
import { Card, Suit, createDeck, isRed } from "@/lib/cards";
import { CardView } from "./CardView";

interface KlondikeState {
  stock: Card[];
  waste: Card[];
  foundations: Record<Suit, Card[]>;
  tableau: Card[][];
  moves: number;
}

function initKlondike(): KlondikeState {
  const deck = createDeck();
  const tableau: Card[][] = [];
  let idx = 0;
  for (let col = 0; col < 7; col++) {
    const pile: Card[] = [];
    for (let row = 0; row <= col; row++) {
      const c = { ...deck[idx++], faceUp: row === col };
      pile.push(c);
    }
    tableau.push(pile);
  }
  const stock = deck.slice(idx).map((c) => ({ ...c, faceUp: false }));
  return {
    stock,
    waste: [],
    foundations: { S: [], H: [], D: [], C: [] },
    tableau,
    moves: 0,
  };
}

export function KlondikeGame() {
  const [state, setState] = useState<KlondikeState>(() => initKlondike());
  const [sel, setSel] = useState<{ from: "waste" | "tableau"; col?: number; idx?: number } | null>(null);

  const won =
    state.foundations.S.length === 13 &&
    state.foundations.H.length === 13 &&
    state.foundations.D.length === 13 &&
    state.foundations.C.length === 13;

  const drawStock = () => {
    setSel(null);
    setState((prev) => {
      if (prev.stock.length > 0) {
        const nextStock = [...prev.stock];
        const card = { ...nextStock.pop()!, faceUp: true };
        return { ...prev, stock: nextStock, waste: [...prev.waste, card], moves: prev.moves + 1 };
      }
      if (prev.waste.length > 0) {
        const recycled = [...prev.waste].reverse().map((c) => ({ ...c, faceUp: false }));
        return { ...prev, stock: recycled, waste: [], moves: prev.moves + 1 };
      }
      return prev;
    });
  };

  const tryMoveToFoundation = (card: Card): boolean => {
    const pile = state.foundations[card.suit];
    const top = pile[pile.length - 1];
    return (!top && card.rank === 1) || (!!top && top.rank + 1 === card.rank);
  };

  const moveSelectedToFoundation = (suit: Suit) => {
    if (!sel) return;
    let card: Card | undefined;
    if (sel.from === "waste") {
      card = state.waste[state.waste.length - 1];
    } else if (sel.from === "tableau" && sel.col !== undefined && sel.idx !== undefined) {
      const colPile = state.tableau[sel.col];
      if (sel.idx !== colPile.length - 1) return;
      card = colPile[sel.idx];
    }
    if (!card || card.suit !== suit || !tryMoveToFoundation(card)) return;

    setState((prev) => {
      const nextFoundations = {
        ...prev.foundations,
        [suit]: [...prev.foundations[suit], card!],
      };
      if (sel.from === "waste") {
        return {
          ...prev,
          waste: prev.waste.slice(0, -1),
          foundations: nextFoundations,
          moves: prev.moves + 1,
        };
      }
      const nextTab = prev.tableau.map((col, ci) => {
        if (ci !== sel.col) return col;
        const sliced = col.slice(0, -1);
        if (sliced.length > 0) {
          sliced[sliced.length - 1] = { ...sliced[sliced.length - 1], faceUp: true };
        }
        return sliced;
      });
      return { ...prev, tableau: nextTab, foundations: nextFoundations, moves: prev.moves + 1 };
    });
    setSel(null);
  };

  const moveSelectedToTableau = (targetCol: number) => {
    if (!sel) return;
    const targetPile = state.tableau[targetCol];
    const targetTop = targetPile[targetPile.length - 1];

    let movingCards: Card[] = [];
    if (sel.from === "waste") {
      const c = state.waste[state.waste.length - 1];
      if (c) movingCards = [c];
    } else if (sel.from === "tableau" && sel.col !== undefined && sel.idx !== undefined) {
      if (sel.col === targetCol) {
        setSel(null);
        return;
      }
      movingCards = state.tableau[sel.col].slice(sel.idx);
    }
    if (movingCards.length === 0) return;

    const lead = movingCards[0];
    const valid =
      (!targetTop && lead.rank === 13) ||
      (!!targetTop &&
        targetTop.faceUp &&
        isRed(targetTop.suit) !== isRed(lead.suit) &&
        targetTop.rank === lead.rank + 1);

    if (!valid) {
      setSel(null);
      return;
    }

    setState((prev) => {
      const nextTab = prev.tableau.map((col, ci) => {
        if (ci === targetCol) return [...col, ...movingCards];
        if (sel.from === "tableau" && ci === sel.col) {
          const sliced = col.slice(0, sel.idx);
          if (sliced.length > 0) {
            sliced[sliced.length - 1] = { ...sliced[sliced.length - 1], faceUp: true };
          }
          return sliced;
        }
        return col;
      });
      return {
        ...prev,
        waste: sel.from === "waste" ? prev.waste.slice(0, -1) : prev.waste,
        tableau: nextTab,
        moves: prev.moves + 1,
      };
    });
    setSel(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/5 px-4 py-3 text-sm">
        <div className="font-bold text-white">Klondike (클래식 솔리테어) · 이동 {state.moves}회</div>
        <button
          type="button"
          onClick={() => {
            setSel(null);
            setState(initKlondike());
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 게임
        </button>
      </div>

      {won && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-emerald-200 font-bold">
          <Trophy className="h-5 w-5 text-amber-400" />
          축하합니다! Klondike 솔리테어를 클리어했습니다!
        </div>
      )}

      {/* Top Row: Stock/Waste + 4 Foundations */}
      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl bg-emerald-950/60 border border-white/10 p-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={drawStock}
            className="flex h-20 w-14 sm:h-24 sm:w-16 items-center justify-center rounded-lg border-2 border-dashed border-white/25 bg-blue-900/40 text-xs font-bold text-slate-300 hover:border-white/50"
          >
            {state.stock.length > 0 ? `카드 (${state.stock.length})` : "다시 돌리기"}
          </button>

          {state.waste.length > 0 ? (
            <CardView
              card={state.waste[state.waste.length - 1]}
              selected={sel?.from === "waste"}
              onClick={() =>
                setSel(sel?.from === "waste" ? null : { from: "waste" })
              }
            />
          ) : (
            <div className="h-20 w-14 sm:h-24 sm:w-16 rounded-lg border border-white/10 bg-white/5" />
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {(["S", "H", "D", "C"] as Suit[]).map((suit) => {
            const pile = state.foundations[suit];
            const top = pile[pile.length - 1];
            return top ? (
              <CardView
                key={suit}
                card={top}
                onClick={() => moveSelectedToFoundation(suit)}
              />
            ) : (
              <button
                key={suit}
                type="button"
                onClick={() => moveSelectedToFoundation(suit)}
                className="flex h-20 w-14 sm:h-24 sm:w-16 items-center justify-center rounded-lg border-2 border-dashed border-white/20 bg-white/5 text-xl text-white/40 hover:border-amber-400"
              >
                {suit === "S" ? "♠" : suit === "H" ? "♥" : suit === "D" ? "♦" : "♣"}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7 Tableau Columns */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-3 rounded-2xl bg-emerald-950/60 border border-white/10 p-3 sm:p-4 min-h-[340px]">
        {state.tableau.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col items-center">
            {col.length === 0 ? (
              <button
                type="button"
                onClick={() => moveSelectedToTableau(colIdx)}
                className="h-20 w-14 sm:h-24 sm:w-16 rounded-lg border-2 border-dashed border-white/15 bg-white/5 text-xs text-white/30 hover:border-amber-400"
              >
                K
              </button>
            ) : (
              col.map((card, cardIdx) => {
                const isSelected =
                  sel?.from === "tableau" && sel.col === colIdx && sel.idx === cardIdx;
                return (
                  <div
                    key={card.id}
                    style={{ marginTop: cardIdx === 0 ? 0 : card.faceUp ? -56 : -68 }}
                    className="relative"
                  >
                    <CardView
                      card={card}
                      selected={isSelected}
                      onClick={() => {
                        if (!card.faceUp) return;
                        if (sel && !(sel.from === "tableau" && sel.col === colIdx)) {
                          moveSelectedToTableau(colIdx);
                        } else {
                          setSel(
                            isSelected ? null : { from: "tableau", col: colIdx, idx: cardIdx }
                          );
                        }
                      }}
                    />
                  </div>
                );
              })
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
