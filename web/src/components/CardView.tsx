"use client";

import { Card, SUIT_SYMBOL, isRed, rankLabel } from "@/lib/cards";

interface CardViewProps {
  card: Card;
  selected?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  small?: boolean;
  className?: string;
}

export function CardView({
  card,
  selected = false,
  onClick,
  onDoubleClick,
  draggable = false,
  onDragStart,
  small = false,
  className = "",
}: CardViewProps) {
  if (!card.faceUp) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`relative select-none rounded-xl border border-amber-300/45 bg-gradient-to-br from-[#1b4696] via-[#102a63] to-[#081638] shadow-[0_6px_14px_rgba(0,0,0,0.48)] transition hover:brightness-110 ${
          small ? "h-20 w-14 sm:h-24 sm:w-[68px]" : "h-24 w-16 sm:h-28 sm:w-20"
        } ${className}`}
      >
        <div className="m-1 h-[calc(100%-8px)] rounded-lg border border-amber-200/40 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.32)_1px,transparent_1px)] bg-[length:6px_6px] flex items-center justify-center">
          <div className="flex h-6 w-6 rotate-45 items-center justify-center rounded-xs border border-amber-300/60 bg-amber-400/20">
            <div className="h-2.5 w-2.5 rounded-full bg-amber-200/70" />
          </div>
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
      onDoubleClick={onDoubleClick}
      draggable={draggable}
      onDragStart={onDragStart}
      className={`relative flex flex-col justify-between select-none rounded-xl border bg-gradient-to-b from-[#ffffff] via-[#fefcf8] to-[#f2ece1] p-1.5 text-left shadow-[0_6px_16px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-150 ${
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      } ${
        selected
          ? "border-amber-400 ring-2 ring-amber-300 -translate-y-2 scale-[1.04] z-20 shadow-[0_14px_26px_rgba(251,191,36,0.5)]"
          : "border-slate-300/95 hover:border-amber-300 hover:-translate-y-0.5"
      } ${red ? "text-[#d9163a]" : "text-[#0f172a]"} ${
        small ? "h-20 w-14 sm:h-24 sm:w-[68px] text-xs sm:text-sm" : "h-24 w-16 sm:h-28 sm:w-20 text-sm"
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
          className={`mx-auto flex w-[82%] flex-col items-center justify-center rounded-lg border py-0.5 shadow-inner ${
            red
              ? "border-amber-400/70 bg-gradient-to-b from-rose-100 via-amber-50 to-rose-50"
              : "border-amber-400/60 bg-gradient-to-b from-slate-200 via-amber-50/70 to-slate-100"
          }`}
        >
          <span className="text-[10px] leading-none text-amber-500 drop-shadow-xs">
            {card.rank === 13 ? "♔" : card.rank === 12 ? "♕" : "♘"}
          </span>
          <span className="text-base sm:text-lg font-black leading-none">{sym}</span>
        </div>
      ) : isAce ? (
        <div className="text-center text-2xl sm:text-3xl leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]">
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
