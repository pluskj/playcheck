"use client";

import { Card, SUIT_SYMBOL, isRed, rankLabel } from "@/lib/cards";

interface CardViewProps {
  card: Card;
  selected?: boolean;
  onClick?: () => void;
  small?: boolean;
  className?: string;
}

export function CardView({
  card,
  selected = false,
  onClick,
  small = false,
  className = "",
}: CardViewProps) {
  if (!card.faceUp) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`relative select-none rounded-lg border border-blue-400/40 bg-gradient-to-br from-blue-700 to-indigo-900 shadow-sm ${
          small ? "h-16 w-11" : "h-20 w-14 sm:h-24 sm:w-16"
        } ${className}`}
      >
        <div className="m-1 h-[calc(100%-8px)] rounded border border-blue-300/30 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.18)_1px,_transparent_1px)] bg-[length:6px_6px]" />
      </button>
    );
  }

  const red = isRed(card.suit);
  const sym = SUIT_SYMBOL[card.suit];
  const label = rankLabel(card.rank);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col justify-between select-none rounded-lg border bg-white p-1.5 text-left shadow-sm transition ${
        selected
          ? "border-amber-400 ring-2 ring-amber-400 -translate-y-1"
          : "border-slate-300 hover:border-blue-400"
      } ${red ? "text-rose-600" : "text-slate-900"} ${
        small ? "h-16 w-11 text-xs" : "h-20 w-14 sm:h-24 sm:w-16 text-sm"
      } ${className}`}
    >
      <div className="flex items-center justify-between leading-none font-bold">
        <span>{label}</span>
        <span>{sym}</span>
      </div>
      <div className="text-center text-lg sm:text-2xl leading-none">{sym}</div>
      <div className="flex items-center justify-between leading-none font-bold rotate-180">
        <span>{label}</span>
        <span>{sym}</span>
      </div>
    </button>
  );
}
