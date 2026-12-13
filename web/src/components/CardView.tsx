"use client";

import { Card, SUIT_SYMBOL, Suit, isRed, rankLabel } from "@/lib/cards";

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

const SUIT_NAME: Record<Suit, string> = {
  S: "spade",
  H: "heart",
  D: "diamond",
  C: "club",
};

// Classic playing card pip positions [x%, y%, flipped?]
const PIP_LAYOUTS: Record<number, [number, number, boolean?][]> = {
  2: [[50, 20], [50, 80, true]],
  3: [[50, 18], [50, 50], [50, 82, true]],
  4: [[32, 20], [68, 20], [32, 80, true], [68, 80, true]],
  5: [[32, 20], [68, 20], [50, 50], [32, 80, true], [68, 80, true]],
  6: [[32, 18], [68, 18], [32, 50], [68, 50], [32, 82, true], [68, 82, true]],
  7: [[32, 18], [68, 18], [50, 34], [32, 50], [68, 50], [32, 82, true], [68, 82, true]],
  8: [[32, 18], [68, 18], [50, 34], [32, 50], [68, 50], [50, 66, true], [32, 82, true], [68, 82, true]],
  9: [
    [32, 16], [68, 16],
    [32, 38], [68, 38],
    [50, 50],
    [32, 62, true], [68, 62, true],
    [32, 84, true], [68, 84, true],
  ],
  10: [
    [32, 16], [68, 16],
    [50, 28],
    [32, 39], [68, 39],
    [32, 61, true], [68, 61, true],
    [50, 72, true],
    [32, 84, true], [68, 84, true],
  ],
};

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
  const sizeCls = small
    ? "w-full aspect-[5/7] min-w-[52px]"
    : "w-20 sm:w-28 aspect-[5/7]";

  if (!card.faceUp) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`relative select-none rounded-lg sm:rounded-xl border border-amber-300/45 bg-gradient-to-br from-[#1b4696] via-[#102a63] to-[#081638] shadow-[0_4px_12px_rgba(0,0,0,0.45)] transition hover:brightness-110 ${sizeCls} ${className}`}
      >
        <div className="m-1 h-[calc(100%-8px)] rounded-md sm:rounded-lg border border-amber-200/40 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.32)_1px,transparent_1px)] bg-[length:6px_6px] flex items-center justify-center">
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
  const courtName = card.rank === 11 ? "jack" : card.rank === 12 ? "queen" : "king";
  const courtImg = `/games/freecell/img/faces/face-${courtName}-${SUIT_NAME[card.suit]}.png`;
  const pips = PIP_LAYOUTS[card.rank];

  return (
    <button
      type="button"
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      draggable={draggable}
      onDragStart={onDragStart}
      className={`relative overflow-hidden select-none rounded-lg sm:rounded-xl border bg-white text-left shadow-[0_4px_12px_rgba(0,0,0,0.42)] transition-all duration-150 ${
        draggable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
      } ${
        selected
          ? "border-amber-400 ring-2 ring-amber-300 -translate-y-1.5 z-20 shadow-[0_10px_22px_rgba(251,191,36,0.55)]"
          : "border-slate-300 hover:border-amber-300"
      } ${red ? "text-[#dc1428]" : "text-[#111827]"} ${sizeCls} ${className}`}
    >
      {/* Top-left vertical rank + suit (Microsoft Solitaire style) */}
      <div className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 flex flex-col items-center leading-none z-10">
        <span className="text-[12px] sm:text-[16px] lg:text-[18px] font-black tracking-tighter">
          {label}
        </span>
        <span className="text-[11px] sm:text-[14px] lg:text-[16px] -mt-0.5">{sym}</span>
      </div>

      {/* Bottom-right inverted rank + suit */}
      <div className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center leading-none rotate-180 z-10">
        <span className="text-[12px] sm:text-[16px] lg:text-[18px] font-black tracking-tighter">
          {label}
        </span>
        <span className="text-[11px] sm:text-[14px] lg:text-[16px] -mt-0.5">{sym}</span>
      </div>

      {/* Center Art */}
      {isCourt ? (
        <div className="absolute inset-x-[18%] inset-y-[10%] flex items-center justify-center overflow-hidden rounded-md border border-amber-300/60 bg-amber-50/30">
          <img
            src={courtImg}
            alt={`${label}${sym}`}
            draggable={false}
            className="h-full w-full object-contain pointer-events-none"
          />
        </div>
      ) : isAce ? (
        <div className="absolute inset-0 flex items-center justify-center text-4xl sm:text-5xl lg:text-6xl leading-none">
          {sym}
        </div>
      ) : (
        <div className="absolute inset-x-[14%] inset-y-[8%]">
          {pips?.map(([x, y, flip], i) => (
            <span
              key={i}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 text-sm sm:text-xl lg:text-2xl leading-none ${
                flip ? "rotate-180" : ""
              }`}
            >
              {sym}
            </span>
          ))}
        </div>
      )}
    </button>
  );
}
