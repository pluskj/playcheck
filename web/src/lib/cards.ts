export const CURRENT_YEAR = new Date(
  Date.now() + 9 * 60 * 60 * 1000
).getUTCFullYear();

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://play.mpluskj.com"
).replace(/\/$/, "");

export type Suit = "S" | "H" | "D" | "C";

export interface Card {
  id: string;
  suit: Suit;
  rank: number; // 1 (A) .. 13 (K)
  faceUp: boolean;
}

export const SUIT_SYMBOL: Record<Suit, string> = {
  S: "♠",
  H: "♥",
  D: "♦",
  C: "♣",
};

export function isRed(suit: Suit): boolean {
  return suit === "H" || suit === "D";
}

export function rankLabel(rank: number): string {
  if (rank === 1) return "A";
  if (rank === 11) return "J";
  if (rank === 12) return "Q";
  if (rank === 13) return "K";
  return String(rank);
}

export function createDeck(suits: Suit[] = ["S", "H", "D", "C"], faceUp = false): Card[] {
  const deck: Card[] = [];
  let idx = 0;
  for (const suit of suits) {
    for (let rank = 1; rank <= 13; rank++) {
      deck.push({ id: `${suit}-${rank}-${idx++}`, suit, rank, faceUp });
    }
  }
  return shuffle(deck);
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
