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
        className={`relative select-none rounded-xl border border-amber-300/40 bg-gradient-to-br from-[#173a7a] via-[#0e2352] to-[#081330] shadow-[0_6px_14px_rgba(0,0,0,0.45)] transition hover:brightness-110 ${
          small ? "h-16 w-11 sm:h-20 sm:w-14" : "h-24 w-16 sm:h-28 sm:w-20"
        } ${className}`}
      >
        <div className="m-1 h-[calc(100%-8px)] rounded-lg border border-amber-200/35 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.28)_1px,transparent_1px)] bg-[length:6px_6px] flex items-center justify-center">
          <div className="h-5 w-5 rotate-45 rounded-xs border border-amber-300/50 bg-amber-400/15" />
        </div>
      </button>
    );
  }

  const red = isRed(card.suit);
  const sym = SUIT_SYMBOL[card.suit];
  const label = rankLabel(card.rank);
  const isCourt = card.rank >= 11;
  const isAce = card.rank === 1;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex flex-col justify-between select-none rounded-xl border bg-gradient-to-b from-[#ffffff] via-[#fdfbf7] to-[#f1ece2] p-1.5 text-left shadow-[0_6px_14px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.9)] transition-all duration-150 ${
        selected
          ? "border-amber-400 ring-2 ring-amber-300 -translate-y-2 scale-[1.03] z-20 shadow-[0_12px_24px_rgba(251,191,36,0.45)]"
          : "border-slate-300/95 hover:border-amber-300 hover:-translate-y-0.5"
      } ${red ? "text-[#dc143c]" : "text-[#111827]"} ${
        small ? "h-16 w-11 sm:h-20 sm:w-14 text-xs" : "h-24 w-16 sm:h-28 sm:w-20 text-sm"
      } ${className}`}
    >
      {/* Top Index */}
      <div className="flex items-center justify-between leading-none font-black tracking-tight">
        <span>{label}</span>
        <span className="text-[11px] sm:text-xs">{sym}</span>
      </div>

      {/* Center Art */}
      {isCourt ? (
        <div
          className={`mx-auto my-0.5 flex flex-col items-center justify-center rounded-lg border px-1.5 py-0.5 ${
            red
              ? "border-rose-300/80 bg-gradient-to-b from-rose-50 to-amber-50/70"
              : "border-slate-300/90 bg-gradient-to-b from-slate-100 to-amber-50/50"
          }`}
        >
          <span className="text-[10px] leading-none text-amber-500">♛</span>
          <span className="text-base sm:text-lg font-black leading-none">{sym}</span>
        </div>
      ) : isAce ? (
        <div className="text-center text-2xl sm:text-3xl leading-none drop-shadow-[0_2px_3px_rgba(0,0,0,0.18)]">
          {sym}
        </div>
      ) : (
        <div className="text-center text-xl sm:text-2xl leading-none opacity-90">{sym}</div>
      )}

      {/* Bottom Mirrored Index */}
      <div className="flex items-center justify-between leading-none font-black tracking-tight rotate-180">
        <span>{label}</span>
        <span className="text-[11px] sm:text-xs">{sym}</span>
      </div>
    </button>
  );
}
