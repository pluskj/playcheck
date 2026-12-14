"use client";

import { Card, SUIT_SYMBOL, Suit, isRed, rankLabel } from "@/lib/cards";

const SUIT_NAME: Record<Suit, string> = {
  S: "spade",
  H: "heart",
  D: "diamond",
  C: "club",
};

interface CardViewProps {
  card: Card;
  selected?: boolean;
  hinted?: boolean;
  shaking?: boolean;
  justPlaced?: boolean;
  onClick?: () => void;
  onDoubleClick?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  small?: boolean;
  className?: string;
}

// Classic playing card pip positions [x%, y%, flipped?]
const PIP_LAYOUTS: Record<number, [number, number, boolean?][]> = {
  2: [[50, 20], [50, 80, true]],
  3: [[50, 18], [50, 50], [50, 82, true]],
  4: [[30, 20], [70, 20], [30, 80, true], [70, 80, true]],
  5: [[30, 20], [70, 20], [50, 50], [30, 80, true], [70, 80, true]],
  6: [[30, 18], [70, 18], [30, 50], [70, 50], [30, 82, true], [70, 82, true]],
  7: [[30, 18], [70, 18], [50, 34], [30, 50], [70, 50], [30, 82, true], [70, 82, true]],
  8: [[30, 18], [70, 18], [50, 34], [30, 50], [70, 50], [50, 66, true], [30, 82, true], [70, 82, true]],
  9: [
    [28, 17], [72, 17],
    [28, 39], [72, 39],
    [50, 50],
    [28, 61, true], [72, 61, true],
    [28, 83, true], [72, 83, true],
  ],
  10: [
    [28, 16], [72, 16],
    [50, 28],
    [28, 39], [72, 39],
    [28, 61, true], [72, 61, true],
    [50, 72, true],
    [28, 84, true], [72, 84, true],
  ],
};

// Clean MS-Solitaire style royal portrait (no duplicate suit icons inside)
function CourtPortrait({ rank, red }: { rank: number; red: boolean }) {
  const robe = red ? "#c81e3a" : "#1e293b";
  const accent = red ? "#f59e0b" : "#38bdf8";
  const crown = "#eab308";

  return (
    <svg viewBox="0 0 80 112" className="h-full w-full pointer-events-none">
      {/* Subtle royal frame */}
      <rect x="2" y="2" width="76" height="108" rx="4" fill="#fffdf7" stroke="#e2d9c8" strokeWidth="1.5" />
      {/* Top half character */}
      <g>
        {/* Crown / Hat */}
        {rank === 13 ? (
          <path d="M24,22 L28,10 L35,17 L40,8 L45,17 L52,10 L56,22 Z" fill={crown} stroke="#92400e" strokeWidth="1.2" />
        ) : rank === 12 ? (
          <path d="M26,22 L31,12 L40,18 L49,12 L54,22 Z" fill={crown} stroke="#92400e" strokeWidth="1.2" />
        ) : (
          <path d="M24,22 Q40,8 56,22 Z" fill={robe} stroke={crown} strokeWidth="1.4" />
        )}
        {/* Hair / Veil */}
        <path d="M26,22 Q24,38 28,44 L52,44 Q56,38 54,22 Z" fill={rank === 12 ? "#581c87" : "#451a03"} opacity="0.85" />
        {/* Face */}
        <ellipse cx="40" cy="31" rx="10" ry="11" fill="#fde6c4" stroke="#d4a373" strokeWidth="1" />
        {/* Eyes */}
        <circle cx="36.5" cy="29.5" r="1.2" fill="#1e293b" />
        <circle cx="43.5" cy="29.5" r="1.2" fill="#1e293b" />
        {/* Beard for King */}
        {rank === 13 && (
          <path d="M31,34 Q40,45 49,34 Q46,42 40,43 Q34,42 31,34 Z" fill="#92400e" />
        )}
        {/* Royal Robe */}
        <path d="M18,56 Q22,42 40,42 Q58,42 62,56 Z" fill={robe} />
        <path d="M33,43 L40,56 L47,43 Z" fill={crown} opacity="0.85" />
        <circle cx="40" cy="49" r="2.5" fill={accent} />
      </g>

      {/* Mirrored bottom half */}
      <g transform="rotate(180 40 56)">
        {rank === 13 ? (
          <path d="M24,22 L28,10 L35,17 L40,8 L45,17 L52,10 L56,22 Z" fill={crown} stroke="#92400e" strokeWidth="1.2" />
        ) : rank === 12 ? (
          <path d="M26,22 L31,12 L40,18 L49,12 L54,22 Z" fill={crown} stroke="#92400e" strokeWidth="1.2" />
        ) : (
          <path d="M24,22 Q40,8 56,22 Z" fill={robe} stroke={crown} strokeWidth="1.4" />
        )}
        <path d="M26,22 Q24,38 28,44 L52,44 Q56,38 54,22 Z" fill={rank === 12 ? "#581c87" : "#451a03"} opacity="0.85" />
        <ellipse cx="40" cy="31" rx="10" ry="11" fill="#fde6c4" stroke="#d4a373" strokeWidth="1" />
        <circle cx="36.5" cy="29.5" r="1.2" fill="#1e293b" />
        <circle cx="43.5" cy="29.5" r="1.2" fill="#1e293b" />
        {rank === 13 && (
          <path d="M31,34 Q40,45 49,34 Q46,42 40,43 Q34,42 31,34 Z" fill="#92400e" />
        )}
        <path d="M18,56 Q22,42 40,42 Q58,42 62,56 Z" fill={robe} />
        <path d="M33,43 L40,56 L47,43 Z" fill={crown} opacity="0.85" />
        <circle cx="40" cy="49" r="2.5" fill={accent} />
      </g>
    </svg>
  );
}

export function CardView({
  card,
  selected = false,
  hinted = false,
  shaking = false,
  justPlaced = false,
  onClick,
  onDoubleClick,
  draggable = false,
  onDragStart,
  small = false,
  className = "",
}: CardViewProps) {
  const sizeCls = small
    ? "w-full aspect-[5/7] min-w-[46px]"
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
          ? "border-amber-400 ring-2 ring-amber-300 -translate-y-1.5 z-20 shadow-[0_10px_22px_rgba(251,191,36,0.6)]"
          : hinted
          ? "border-cyan-400 ring-2 ring-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.85)]"
          : "border-slate-300 hover:border-amber-300"
      } opacity-100 ${justPlaced ? "animate-[cardArrive_0.22s_ease-out]" : ""} ${shaking ? "animate-[cardShake_0.3s_ease-in-out]" : ""} ${red ? "text-[#dc1428]" : "text-[#111827]"} ${sizeCls} ${className}`}
    >
      {/* Top-left vertical rank + suit */}
      <div className="absolute top-1 left-1 sm:top-1.5 sm:left-1.5 flex flex-col items-center leading-none">
        <span className="text-[12px] sm:text-[16px] lg:text-[18px] font-black tracking-tighter">
          {label}
        </span>
        <span className="text-[11px] sm:text-[14px] lg:text-[16px] mt-1.5 sm:mt-2">{sym}</span>
      </div>

      {/* Bottom-right inverted rank + suit */}
      <div className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center leading-none rotate-180">
        <span className="text-[12px] sm:text-[16px] lg:text-[18px] font-black tracking-tighter">
          {label}
        </span>
        <span className="text-[11px] sm:text-[14px] lg:text-[16px] mt-1.5 sm:mt-2">{sym}</span>
      </div>

      {/* Center Art */}
      {isCourt ? (
        <div className="absolute inset-x-[25%] inset-y-[10%] flex items-center justify-center overflow-hidden rounded-sm">
          <img
            src={`/images/cards/face-${
              card.rank === 11 ? "jack" : card.rank === 12 ? "queen" : "king"
            }-${SUIT_NAME[card.suit]}.png`}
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
        <div className="absolute inset-x-[19%] inset-y-[10%]">
          {pips?.map(([x, y, flip], i) => (
            <span
              key={i}
              style={{ left: `${x}%`, top: `${y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 text-xs sm:text-sm lg:text-[17px] leading-none ${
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
