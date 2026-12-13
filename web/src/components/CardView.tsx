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
        className={`relative select-none rounded-xl border border-sky-300/40 bg-gradient-to-br from-blue-600 via-indigo-700 to-slate-900 shadow-md transition hover:brightness-110 ${
          small ? "h-16 w-11 sm:h-20 sm:w-14" : "h-22 w-15 sm:h-26 sm:w-18"
        } ${className}`}
      >
        <div className="m-1 h-[calc(100%-8px)] rounded-lg border border-sky-200/30 bg-[radial-gradient(circle_at_center,_rgba(255,255,255,0.22)_1px,_transparent_1px)] bg-[length:6px_6px]" />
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
      className={`relative flex flex-col justify-between select-none rounded-xl border bg-gradient-to-b from-white to-slate-50 p-1.5 text-left shadow-[0_4px_10px_rgba(0,0,0,0.35)] transition ${
        selected
          ? "border-amber-400 ring-2 ring-amber-400 -translate-y-1.5 shadow-[0_8px_18px_rgba(251,191,36,0.35)]"
          : "border-slate-300/90 hover:border-sky-400 hover:-translate-y-0.5"
      } ${red ? "text-rose-600" : "text-slate-900"} ${
        small ? "h-16 w-11 sm:h-20 sm:w-14 text-xs" : "h-22 w-15 sm:h-26 sm:w-18 text-sm"
      } ${className}`}
    >
      <div className="flex items-center justify-between leading-none font-extrabold tracking-tight">
        <span>{label}</span>
        <span className="text-[11px]">{sym}</span>
      </div>
      <div className="text-center text-xl sm:text-2xl leading-none drop-shadow-xs">{sym}</div>
      <div className="flex items-center justify-between leading-none font-extrabold tracking-tight rotate-180">
        <span>{label}</span>
        <span className="text-[11px]">{sym}</span>
      </div>
    </button>
  );
}
