"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Award, Lightbulb, Maximize2, RotateCcw, Trophy, Undo2, Volume2, VolumeX } from "lucide-react";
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

function playCardSfx(
  muted: boolean,
  type: "pick" | "place" | "multi" | "auto" | "win" | "invalid",
  ctxRef: React.MutableRefObject<AudioContext | null>,
  rankBoost = 0
) {
  if (muted || typeof window === "undefined") return;
  try {
    if (!ctxRef.current) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new AC();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") ctx.resume();
    const now = ctx.currentTime;

    const triggerSnap = (delay: number, pitchMult = 1, vol = 0.28) => {
      const t = now + delay;
      const dur = 0.058;
      const samples = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, samples, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < samples; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (samples * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;

      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2800 * pitchMult, t);
      filter.frequency.exponentialRampToValueAtTime(950 * pitchMult, t + dur);
      filter.Q.value = 1.4;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);

      // Soft felt thump
      const thump = ctx.createOscillator();
      const tg = ctx.createGain();
      thump.type = "sine";
      thump.frequency.setValueAtTime(185 * pitchMult, t);
      thump.frequency.exponentialRampToValueAtTime(68, t + 0.05);
      tg.gain.setValueAtTime(0.15, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
      thump.connect(tg);
      tg.connect(ctx.destination);
      thump.start(t);
      thump.stop(t + 0.06);
    };

    if (type === "invalid") {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.14);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    if (type === "win") {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + i * 0.08);
        g.gain.setValueAtTime(0.16, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.32);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.34);
      });
      return;
    }

    if (type === "multi") {
      // Crisp "차-자-작" 3-card ruffle snap!
      triggerSnap(0, 0.92, 0.22);
      triggerSnap(0.042, 1.05, 0.26);
      triggerSnap(0.084, 1.18, 0.3);
      return;
    }

    if (type === "auto") {
      // Crisp "착!" + subtle rising crystal ping for auto-foundation
      triggerSnap(0, 1 + rankBoost * 0.04, 0.28);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520 + rankBoost * 45, now);
      g.gain.setValueAtTime(0.07, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
      return;
    }

    triggerSnap(0, type === "pick" ? 1.25 : 1.0, type === "pick" ? 0.2 : 0.3);
  } catch {
    // ignore
  }
}

export function FreeCellGame() {
  const [state, setState] = useState<FreeCellState>(() => initFreeCell());
  const [history, setHistory] = useState<FreeCellState[]>([]);
  const [sel, setSel] = useState<{ from: "free" | "col"; index: number; cardIdx?: number } | null>(null);
  const [hintTarget, setHintTarget] = useState<{ from: "free" | "col"; index: number; text: string } | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [justMovedId, setJustMovedId] = useState<string | null>(null);

  const markMoved = (cardId: string) => {
    setJustMovedId(cardId);
    setTimeout(() => setJustMovedId((cur) => (cur === cardId ? null : cur)), 260);
  };

  const triggerShake = (cardId: string) => {
    playCardSfx(muted, "invalid", audioCtxRef);
    setShakeId(cardId);
    setTimeout(() => setShakeId((cur) => (cur === cardId ? null : cur)), 320);
  };
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [nickname, setNickname] = useState("플레이어");
  const [rankings, setRankings] = useState<{ nickname: string; score: number; seconds: number; moves: number }[]>([]);
  const [saved, setSaved] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const r = localStorage.getItem("freecell_rankings_v1");
      if (r) setRankings(JSON.parse(r));
      const n = localStorage.getItem("freecell_nickname_v1");
      if (n) setNickname(n);
    } catch {
      // ignore
    }
  }, []);

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen().catch(() => {});
  };

  const won =
    state.foundations.S.length === 13 &&
    state.foundations.H.length === 13 &&
    state.foundations.D.length === 13 &&
    state.foundations.C.length === 13;

  // Auto-complete condition: every column is strictly descending in rank (100% guaranteed win!)
  const canAutoComplete =
    !won &&
    state.columns.every((col) => {
      for (let i = 0; i < col.length - 1; i++) {
        if (col[i].rank < col[i + 1].rank) return false;
      }
      return true;
    });

  // Safe auto-foundation rule (Microsoft FreeCell standard):
  // - Aces (1) and Twos (2) ALWAYS auto-move to Foundation
  // - Rank >= 3 auto-moves when both opposite-color foundations are >= rank - 1 (or when all columns are strictly descending)
  const isSafeToAutoFoundation = (c: Card) => {
    if (c.rank !== state.foundations[c.suit].length + 1) return false;
    if (canAutoComplete || c.rank <= 2) return true;
    const oppSuits: Suit[] = isRed(c.suit) ? ["S", "C"] : ["H", "D"];
    return oppSuits.every((s) => state.foundations[s].length >= c.rank - 1);
  };

  // Rhythmic "착-착-착" safe auto-foundation & end-game auto-complete cascade
  useEffect(() => {
    if (won) return;
    let best: { from: "free" | "col"; index: number; card: Card } | null = null;
    for (let i = 0; i < 4; i++) {
      const c = state.freeCells[i];
      if (c && isSafeToAutoFoundation(c)) {
        if (!best || c.rank < best.card.rank) best = { from: "free", index: i, card: c };
      }
    }
    for (let ci = 0; ci < 8; ci++) {
      const col = state.columns[ci];
      const c = col[col.length - 1];
      if (c && isSafeToAutoFoundation(c)) {
        if (!best || c.rank < best.card.rank) best = { from: "col", index: ci, card: c };
      }
    }
    if (!best) return;

    const id = setTimeout(() => {
      playCardSfx(muted, "auto", audioCtxRef, best!.card.rank);
      markMoved(best!.card.id);
      setState((prev) => {
        const nextFree = [...prev.freeCells];
        const nextCols = prev.columns.map((c) => [...c]);
        if (best!.from === "free") nextFree[best!.index] = null;
        else nextCols[best!.index].pop();
        return {
          ...prev,
          freeCells: nextFree,
          columns: nextCols,
          foundations: {
            ...prev.foundations,
            [best!.card.suit]: [...prev.foundations[best!.card.suit], best!.card],
          },
          moves: prev.moves + 1,
        };
      });
    }, canAutoComplete ? 115 : 150);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAutoComplete, state, muted, won]);

  useEffect(() => {
    if (won) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [won]);

  const timeStr = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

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

  const pushState = (next: FreeCellState) => {
    setHistory((h) => [...h.slice(-20), state]);
    setState(next);
    playCardSfx(muted, "place", audioCtxRef);
  };

  const moveToFreeCell = (cellIdx: number) => {
    if (state.freeCells[cellIdx]) {
      playCardSfx(muted, "pick", audioCtxRef);
      setSel(
        sel?.from === "free" && sel.index === cellIdx ? null : { from: "free", index: cellIdx }
      );
      return;
    }
    const card = getSelectedCard();
    if (!card) return;
    const cleaned = removeSelectedFromSource(state);
    const nextFree = [...cleaned.freeCells];
    nextFree[cellIdx] = card;
    pushState({ ...cleaned, freeCells: nextFree, moves: state.moves + 1 });
    setSel(null);
  };

  const moveToFoundation = (suit: Suit) => {
    const card = getSelectedCard();
    if (!card || card.suit !== suit) return;
    const pile = state.foundations[suit];
    const top = pile[pile.length - 1];
    const valid = (!top && card.rank === 1) || (!!top && top.rank + 1 === card.rank);
    if (!valid) return;

    const cleaned = removeSelectedFromSource(state);
    pushState({
      ...cleaned,
      foundations: { ...cleaned.foundations, [suit]: [...cleaned.foundations[suit], card] },
      moves: state.moves + 1,
    });
    setSel(null);
  };

  const isValidRun = (cards: Card[]) => {
    for (let i = 0; i < cards.length - 1; i++) {
      if (isRed(cards[i].suit) === isRed(cards[i + 1].suit) || cards[i].rank !== cards[i + 1].rank + 1) {
        return false;
      }
    }
    return true;
  };

  const getSelectedCards = (): Card[] => {
    if (!sel) return [];
    if (sel.from === "free") {
      const c = state.freeCells[sel.index];
      return c ? [c] : [];
    }
    const col = state.columns[sel.index];
    const start = sel.cardIdx ?? col.length - 1;
    return col.slice(start);
  };

  const maxSupermove = (targetIsEmpty: boolean) => {
    const emptyFree = state.freeCells.filter((c) => c === null).length;
    const emptyCols = Math.max(
      0,
      state.columns.filter((c) => c.length === 0).length - (targetIsEmpty ? 1 : 0)
    );
    return (1 + emptyFree) * Math.pow(2, emptyCols);
  };

  const handleColClick = (colIdx: number, cardIdx?: number) => {
    if (!sel) {
      const col = state.columns[colIdx];
      if (col.length === 0) return;
      const start = cardIdx ?? col.length - 1;
      const run = col.slice(start);
      if (!isValidRun(run)) return;
      playCardSfx(muted, "pick", audioCtxRef);
      setSel({ from: "col", index: colIdx, cardIdx: start });
      return;
    }
    if (sel.from === "col" && sel.index === colIdx) {
      setSel(null);
      return;
    }
    const moving = getSelectedCards();
    if (moving.length === 0) {
      setSel(null);
      return;
    }
    const targetCol = state.columns[colIdx];
    const targetTop = targetCol[targetCol.length - 1];
    const lead = moving[0];
    const validStack =
      !targetTop ||
      (isRed(targetTop.suit) !== isRed(lead.suit) && targetTop.rank === lead.rank + 1);
    const withinLimit = moving.length <= maxSupermove(targetCol.length === 0);

    if (!validStack || !withinLimit) {
      setSel(null);
      return;
    }

    const nextFree = [...state.freeCells];
    const nextCols = state.columns.map((c) => [...c]);
    if (sel.from === "free") {
      nextFree[sel.index] = null;
    } else {
      const start = sel.cardIdx ?? nextCols[sel.index].length - 1;
      nextCols[sel.index] = nextCols[sel.index].slice(0, start);
    }
    nextCols[colIdx] = [...nextCols[colIdx], ...moving];

    pushState({
      ...state,
      freeCells: nextFree,
      columns: nextCols,
      moves: state.moves + 1,
    });
    setSel(null);
  };

  const undo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setState(prev);
    setSel(null);
  };

  const handleDoubleClick = (from: "col" | "free", index: number, cardIdx?: number) => {
    if (from === "col") {
      const col = state.columns[index];
      const start = cardIdx ?? col.length - 1;
      const moving = col.slice(start);
      if (moving.length > 1 && isValidRun(moving)) {
        const lead = moving[0];
        // 1. Try matching non-empty column within supermove limit
        const matchCol = state.columns.findIndex((c, ci) => {
          if (ci === index || c.length === 0) return false;
          const top = c[c.length - 1];
          return (
            isRed(top.suit) !== isRed(lead.suit) &&
            top.rank === lead.rank + 1 &&
            moving.length <= maxSupermove(false)
          );
        });
        if (matchCol !== -1) {
          setHistory((h) => [...h.slice(-29), state]);
          playCardSfx(muted, "multi", audioCtxRef);
          markMoved(moving[moving.length - 1].id);
          setState((prev) => {
            const nextCols = prev.columns.map((c) => [...c]);
            nextCols[index] = nextCols[index].slice(0, start);
            nextCols[matchCol] = [...nextCols[matchCol], ...moving];
            return { ...prev, columns: nextCols, moves: prev.moves + 1 };
          });
          setSel(null);
          return;
        }
        // 2. Try empty column within supermove limit
        const emptyCol = state.columns.findIndex((c, ci) => ci !== index && c.length === 0);
        if (emptyCol !== -1 && start > 0 && moving.length <= maxSupermove(true)) {
          setHistory((h) => [...h.slice(-29), state]);
          playCardSfx(muted, "multi", audioCtxRef);
          markMoved(moving[moving.length - 1].id);
          setState((prev) => {
            const nextCols = prev.columns.map((c) => [...c]);
            nextCols[index] = nextCols[index].slice(0, start);
            nextCols[emptyCol] = [...moving];
            return { ...prev, columns: nextCols, moves: prev.moves + 1 };
          });
          setSel(null);
          return;
        }
        triggerShake(moving[0].id);
        return;
      }
    }

    const card =
      from === "free"
        ? state.freeCells[index]
        : state.columns[index][state.columns[index].length - 1];
    if (!card) return;

    // 1. Try auto-moving to Foundation
    const pile = state.foundations[card.suit];
    if (card.rank === pile.length + 1) {
      setHistory((h) => [...h.slice(-29), state]);
      playCardSfx(muted, "place", audioCtxRef);
      setState((prev) => {
        const nextFree = [...prev.freeCells];
        const nextCols = prev.columns.map((c) => [...c]);
        if (from === "free") nextFree[index] = null;
        else nextCols[index].pop();
        return {
          ...prev,
          freeCells: nextFree,
          columns: nextCols,
          foundations: { ...prev.foundations, [card.suit]: [...prev.foundations[card.suit], card] },
          moves: prev.moves + 1,
        };
      });
      setSel(null);
      return;
    }

    // 2. Try moving to a matching non-empty column (alternating color, rank + 1)
    const matchCol = state.columns.findIndex((c, ci) => {
      if (from === "col" && ci === index) return false;
      const top = c[c.length - 1];
      return !!top && isRed(top.suit) !== isRed(card.suit) && top.rank === card.rank + 1;
    });
    if (matchCol !== -1) {
      setHistory((h) => [...h.slice(-29), state]);
      playCardSfx(muted, "place", audioCtxRef);
      setState((prev) => {
        const nextFree = [...prev.freeCells];
        const nextCols = prev.columns.map((c) => [...c]);
        const moved = from === "free" ? nextFree[index]! : nextCols[index].pop()!;
        if (from === "free") nextFree[index] = null;
        nextCols[matchCol].push(moved);
        return { ...prev, freeCells: nextFree, columns: nextCols, moves: prev.moves + 1 };
      });
      setSel(null);
      return;
    }

    // 3. Try moving to an empty column
    const emptyCol = state.columns.findIndex((c, ci) => c.length === 0 && !(from === "col" && ci === index));
    if (emptyCol !== -1 && (from === "free" || state.columns[index].length > 1)) {
      setHistory((h) => [...h.slice(-29), state]);
      playCardSfx(muted, "place", audioCtxRef);
      setState((prev) => {
        const nextFree = [...prev.freeCells];
        const nextCols = prev.columns.map((c) => [...c]);
        const moved = from === "free" ? nextFree[index]! : nextCols[index].pop()!;
        if (from === "free") nextFree[index] = null;
        nextCols[emptyCol].push(moved);
        return { ...prev, freeCells: nextFree, columns: nextCols, moves: prev.moves + 1 };
      });
      setSel(null);
      return;
    }

    // 4. Otherwise, if from column, move to first empty FreeCell
    if (from === "col") {
      const emptyIdx = state.freeCells.findIndex((c) => c === null);
      if (emptyIdx !== -1) {
        setHistory((h) => [...h.slice(-29), state]);
        playCardSfx(muted, "place", audioCtxRef);
        setState((prev) => {
          const nextFree = [...prev.freeCells];
          const nextCols = prev.columns.map((c) => [...c]);
          nextFree[emptyIdx] = nextCols[index].pop()!;
          return { ...prev, freeCells: nextFree, columns: nextCols, moves: prev.moves + 1 };
        });
        setSel(null);
        return;
      }
    }
    triggerShake(card.id);
  };

  const findBestHint = (): { from: "free" | "col"; index: number; text: string } | null => {
    // 1. Any card -> Foundation
    for (let i = 0; i < 4; i++) {
      const c = state.freeCells[i];
      if (c && c.rank === state.foundations[c.suit].length + 1) {
        return { from: "free", index: i, text: `프리셀 ${i + 1} 카드를 홈으로 올리세요` };
      }
    }
    for (let ci = 0; ci < 8; ci++) {
      const col = state.columns[ci];
      const c = col[col.length - 1];
      if (c && c.rank === state.foundations[c.suit].length + 1) {
        return { from: "col", index: ci, text: `${ci + 1}번 줄 카드를 홈으로 올리세요` };
      }
    }
    // 2. FreeCell -> Column (stacking)
    for (let i = 0; i < 4; i++) {
      const c = state.freeCells[i];
      if (!c) continue;
      for (let ti = 0; ti < 8; ti++) {
        const top = state.columns[ti][state.columns[ti].length - 1];
        if (top && isRed(top.suit) !== isRed(c.suit) && top.rank === c.rank + 1) {
          return { from: "free", index: i, text: `프리셀 ${i + 1} → ${ti + 1}번 줄로 이동` };
        }
      }
    }
    // 3. Column -> Column (stacking)
    for (let ci = 0; ci < 8; ci++) {
      const col = state.columns[ci];
      const c = col[col.length - 1];
      if (!c) continue;
      for (let ti = 0; ti < 8; ti++) {
        if (ci === ti) continue;
        const top = state.columns[ti][state.columns[ti].length - 1];
        if (top && isRed(top.suit) !== isRed(c.suit) && top.rank === c.rank + 1) {
          return { from: "col", index: ci, text: `${ci + 1}번 줄 → ${ti + 1}번 줄로 이동` };
        }
      }
    }
    // 4. Column -> Empty Column or Empty FreeCell
    const hasEmptyCol = state.columns.some((c) => c.length === 0);
    const hasEmptyFree = state.freeCells.some((c) => c === null);
    if (hasEmptyCol || hasEmptyFree) {
      const ci = state.columns.findIndex((c) => c.length > 0);
      if (ci !== -1) {
        return {
          from: "col",
          index: ci,
          text: hasEmptyFree ? `${ci + 1}번 줄 카드를 빈 프리셀로 이동` : `${ci + 1}번 줄 카드를 빈 열로 이동`,
        };
      }
    }
    return null;
  };

  const noMoves = !won && findBestHint() === null;

  // Auto-hint highlight after 8 seconds of inactivity
  useEffect(() => {
    if (won || noMoves || canAutoComplete) return;
    setHintTarget(null);
    const id = setTimeout(() => {
      const h = findBestHint();
      if (h) setHintTarget(h);
    }, 8000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.moves, won, noMoves, canAutoComplete]);

  const handleHint = () => {
    const h = findBestHint();
    if (h) {
      playCardSfx(muted, "pick", audioCtxRef);
      setHintTarget(h);
      setSel({ from: h.from, index: h.index });
    }
  };

  const finalScore = Math.max(500, 3000 - state.moves * 8 - seconds * 2);

  const handleSaveRank = () => {
    if (saved) return;
    const entry = {
      nickname: nickname.trim() || "플레이어",
      score: finalScore,
      seconds,
      moves: state.moves,
    };
    const next = [...rankings, entry].sort((a, b) => b.score - a.score).slice(0, 10);
    setRankings(next);
    setSaved(true);
    try {
      localStorage.setItem("freecell_rankings_v1", JSON.stringify(next));
      localStorage.setItem("freecell_nickname_v1", entry.nickname);
    } catch {
      // ignore
    }
  };

  const reset = () => {
    setSel(null);
    setHintTarget(null);
    setHistory([]);
    setSeconds(0);
    setSaved(false);
    setState(initFreeCell());
  };

  return (
    <div
      ref={rootRef}
      className="flex flex-col justify-between overflow-hidden rounded-3xl border border-emerald-700/60 shadow-2xl"
      style={{
        backgroundImage:
          "radial-gradient(ellipse at 50% 35%, rgba(28,138,82,0.22), rgba(4,30,18,0.68)), url('/games/freecell/img/table_felt.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <style>{`
        @keyframes cardShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
        @keyframes cardArrive {
          0% { transform: translateY(-16px) scale(1.06); }
          100% { transform: translateY(0) scale(1); }
        }
      `}</style>
      {/* Top Microsoft-style HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-black/40 px-5 py-3 text-xs sm:text-sm font-bold text-white backdrop-blur-xs">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-rose-500/20 border border-rose-400/40 px-2.5 py-0.5 text-rose-200">
            FreeCell
          </span>
          <span className="text-emerald-200">이동 {state.moves}회</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-mono text-white/90">{timeStr}</span>
          <button type="button" onClick={() => setMuted((m) => !m)} className="text-white/80 hover:text-white" title="사운드">
            {muted ? <VolumeX className="h-4 w-4 text-rose-300" /> : <Volume2 className="h-4 w-4 text-emerald-300" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs text-white hover:bg-white/20 transition"
            title="전체 화면"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">전체 화면</span>
          </button>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[820px] xl:max-w-[960px] flex-1 overflow-hidden p-3 sm:p-5 pb-6 space-y-4">
        {won && (
          <div className="rounded-2xl border border-amber-300/60 bg-slate-950/80 p-4 text-center text-amber-100 space-y-3 shadow-xl">
            <div className="flex items-center justify-center gap-2 text-base font-black text-amber-300">
              <Trophy className="h-5 w-5" />
              🎉 FreeCell 클리어! {finalScore.toLocaleString()}점 ({timeStr} · {state.moves}회)
            </div>
            {!saved ? (
              <div className="mx-auto flex max-w-xs gap-2">
                <input
                  type="text"
                  maxLength={12}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="닉네임"
                  className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleSaveRank}
                  className="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-black text-slate-950"
                >
                  랭킹 등록
                </button>
              </div>
            ) : (
              <div className="text-xs font-bold text-emerald-300">✓ 명예의 전당에 등록되었습니다!</div>
            )}
          </div>
        )}

        {noMoves && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/50 bg-rose-950/75 px-4 py-3.5 text-rose-100 font-bold">
            <div className="flex items-center gap-2 text-sm">
              <AlertTriangle className="h-5 w-5 text-rose-400" />
              게임 오버! 더 이상 이동할 수 있는 카드가 없습니다.
            </div>
            <div className="flex gap-2">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={undo}
                  className="rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950"
                >
                  실행 취소
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-black text-white"
              >
                새 게임
              </button>
            </div>
          </div>
        )}

        {/* Top Row: Left 4 FreeCells + Right 4 Foundations (clearly separated) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-10 lg:gap-14 items-start">
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {state.freeCells.map((card, i) =>
              card ? (
                <div
                  key={card.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => moveToFreeCell(i)}
                  className="w-full"
                >
                  <CardView
                    card={card}
                    small
                    draggable
                    onDragStart={() => setSel({ from: "free", index: i })}
                    selected={sel?.from === "free" && sel.index === i}
                    justPlaced={justMovedId === card.id}
                    shaking={shakeId === card.id}
                    onClick={() => handleDoubleClick("free", i)}
                  />
                </div>
              ) : (
                <button
                  key={i}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => moveToFreeCell(i)}
                  onClick={() => moveToFreeCell(i)}
                  className="flex w-full aspect-[5/7] items-center justify-center rounded-lg sm:rounded-xl border-2 border-emerald-200/35 bg-black/15 text-[10px] sm:text-xs font-bold text-emerald-100/40 hover:border-amber-300"
                >
                  FREE
                </button>
              )
            )}
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {(["H", "C", "D", "S"] as Suit[]).map((suit) => {
              const pile = state.foundations[suit];
              const top = pile[pile.length - 1];
              return top ? (
                <div key={suit} onDragOver={(e) => e.preventDefault()} onDrop={() => moveToFoundation(suit)} className="w-full">
                  <CardView card={top} small justPlaced={justMovedId === top.id} onClick={() => moveToFoundation(suit)} />
                </div>
              ) : (
                <button
                  key={suit}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => moveToFoundation(suit)}
                  onClick={() => moveToFoundation(suit)}
                  className="flex w-full aspect-[5/7] items-center justify-center rounded-lg sm:rounded-xl border-2 border-emerald-200/35 bg-black/15 text-3xl sm:text-5xl text-emerald-100/25 hover:border-amber-300"
                >
                  {suit === "S" ? "♠" : suit === "H" ? "♥" : suit === "D" ? "♦" : "♣"}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8 Columns */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-4 lg:gap-5 min-h-[340px]">
          {state.columns.map((col, ci) => (
            <div
              key={ci}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleColClick(ci)}
              className="flex flex-col items-center w-full"
            >
              {col.length === 0 ? (
                <button
                  type="button"
                  onClick={() => handleColClick(ci)}
                  className="w-full aspect-[5/7] rounded-lg sm:rounded-xl border-2 border-dashed border-emerald-200/25 bg-black/10 text-[10px] text-emerald-100/40"
                >
                  빈칸
                </button>
              ) : (
                col.map((card, idx) => {
                  const isTop = idx === col.length - 1;
                  const canDragStack = isValidRun(col.slice(idx));
                  const isSelected =
                    sel?.from === "col" &&
                    sel.index === ci &&
                    idx >= (sel.cardIdx ?? col.length - 1);
                  const isHinted =
                    hintTarget?.from === "col" && hintTarget.index === ci && isTop;
                  // Dynamic stack compression so tall columns never cause scrollbars!
                  const overlap =
                    col.length <= 7
                      ? "-96%"
                      : col.length <= 10
                      ? "-106%"
                      : col.length <= 13
                      ? "-115%"
                      : "-122%";
                  return (
                    <div
                      key={card.id}
                      className="relative w-full"
                      style={{ marginTop: idx === 0 ? 0 : overlap, zIndex: idx + 1 }}
                    >
                      <CardView
                        card={card}
                        small
                        draggable={canDragStack}
                        onDragStart={() =>
                          canDragStack && setSel({ from: "col", index: ci, cardIdx: idx })
                        }
                        selected={isSelected}
                        hinted={isHinted}
                        justPlaced={justMovedId === card.id}
                        shaking={shakeId === card.id}
                        onClick={() => (canDragStack ? handleDoubleClick("col", ci, idx) : triggerShake(card.id))}
                      />
                    </div>
                  );
                })
              )}
            </div>
          ))}
        </div>

        {rankings.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-black/35 p-3.5 space-y-2 backdrop-blur-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Award className="h-4 w-4" />
              FreeCell 명예의 전당 TOP {Math.min(5, rankings.length)}
            </div>
            <div className="divide-y divide-white/5 text-xs">
              {rankings.slice(0, 5).map((r, i) => (
                <div key={`${r.nickname}-${r.score}-${i}`} className="flex items-center justify-between py-1">
                  <div className="flex items-center gap-2">
                    <span className="w-12 shrink-0 whitespace-nowrap font-black text-amber-300">
                      {i === 0 ? "👑 1위" : `${i + 1}위`}
                    </span>
                    <span className="font-bold text-white">{r.nickname}</span>
                    <span className="text-[10px] text-slate-400">{r.moves}회</span>
                  </div>
                  <span className="font-mono font-black text-amber-300">{r.score.toLocaleString()}점</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Microsoft-style Toolbar */}
      <div className="flex items-center justify-center gap-6 bg-black/45 px-5 py-3 text-xs font-bold text-slate-200">
        <button type="button" onClick={reset} className="flex flex-col items-center gap-1 hover:text-white">
          <RotateCcw className="h-4 w-4 text-sky-400" />
          신규
        </button>
        <button
          type="button"
          onClick={handleHint}
          disabled={won || noMoves}
          className="flex flex-col items-center gap-1 hover:text-white disabled:opacity-40"
        >
          <Lightbulb className="h-4 w-4 text-cyan-300" />
          힌트
        </button>
        <button
          type="button"
          onClick={undo}
          disabled={history.length === 0}
          className="flex flex-col items-center gap-1 hover:text-white disabled:opacity-40"
        >
          <Undo2 className="h-4 w-4 text-amber-400" />
          실행 취소
        </button>
      </div>
    </div>
  );
}
