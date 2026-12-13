"use client";

import { useState } from "react";
import { RotateCcw, Trophy } from "lucide-react";

const WORDS = [
  "무지개", "고양이", "바나나", "비행기", "해바라", "자동차", "소나기", "도서관",
  "컴퓨터", "스마트", "커피숍", "떡볶이", "삼겹살", "김치찌", "서울역", "한강변",
  "별빛이", "봄바람", "가을비", "겨울눈", "운동장", "놀이터", "선생님", "대통령",
];

function getDailyWord(seedOffset = 0): string {
  const days = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) + seedOffset;
  return WORDS[days % WORDS.length];
}

export function WordleKrGame() {
  const [seedOffset, setSeedOffset] = useState(0);
  const target = getDailyWord(seedOffset);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [input, setInput] = useState("");

  const won = guesses.includes(target);
  const lost = !won && guesses.length >= 6;

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = input.trim();
    if (cleaned.length !== 3 || won || lost) return;
    setGuesses((prev) => [...prev, cleaned]);
    setInput("");
  };

  const getCellStyle = (ch: string, idx: number) => {
    if (target[idx] === ch) return "bg-emerald-600 border-emerald-500 text-white";
    if (target.includes(ch)) return "bg-amber-500 border-amber-400 text-white";
    return "bg-slate-700 border-slate-600 text-slate-300";
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-5 py-3.5">
        <div className="text-sm font-bold text-white">
          한국어 3글자 단어 퀴즈 (6번의 기회) · 시도 {guesses.length}/6
        </div>
        <button
          type="button"
          onClick={() => {
            setSeedOffset((s) => s + 1);
            setGuesses([]);
            setInput("");
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          다른 단어 풀기
        </button>
      </div>

      {won && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/20 p-4 text-emerald-200 font-bold">
          <Trophy className="h-5 w-5 text-amber-400" />
          정답입니다! ({guesses.length}번 만에 성공)
        </div>
      )}
      {lost && (
        <div className="rounded-2xl border border-rose-400/40 bg-rose-500/20 p-4 text-rose-200 font-bold">
          아쉽네요! 정답은 <span className="text-white underline">{target}</span> 이었습니다.
        </div>
      )}

      <div className="mx-auto max-w-sm rounded-3xl border border-white/15 bg-slate-900 p-6 space-y-5">
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, rowIdx) => {
            const word = guesses[rowIdx] || "";
            return (
              <div key={rowIdx} className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((colIdx) => {
                  const ch = word[colIdx] || "";
                  return (
                    <div
                      key={colIdx}
                      className={`h-16 rounded-xl border-2 flex items-center justify-center text-2xl font-extrabold ${
                        ch ? getCellStyle(ch, colIdx) : "border-white/15 bg-white/5 text-white"
                      }`}
                    >
                      {ch}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        <form onSubmit={submitGuess} className="flex gap-2">
          <input
            type="text"
            maxLength={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="3글자 단어 (예: 무지개)"
            className="flex-1 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={input.trim().length !== 3 || won || lost}
            className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-40"
          >
            확인
          </button>
        </form>
      </div>
    </div>
  );
}
