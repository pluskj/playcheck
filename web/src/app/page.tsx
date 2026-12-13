import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";

const SOLITAIRE_GAMES = [
  {
    slug: "klondike",
    name: "Klondike",
    subtitle: "Classic Solitaire",
    desc: "7줄 카드 정석 솔리테어",
    gradient: "from-sky-500 to-blue-700",
    emoji: "🐻‍❄️",
  },
  {
    slug: "spider",
    name: "Spider",
    subtitle: "10 Columns Puzzle",
    desc: "K부터 A까지 8세트 완성",
    gradient: "from-purple-500 to-indigo-800",
    emoji: "🕸️",
  },
  {
    slug: "freecell",
    name: "FreeCell",
    subtitle: "4 Free Cells",
    desc: "4개 빈 칸 전략 두뇌게임",
    gradient: "from-rose-500 to-red-800",
    emoji: "👑",
  },
  {
    slug: "pyramid",
    name: "Pyramid",
    subtitle: "Sum to 13",
    desc: "두 카드 합 13 맞추기",
    gradient: "from-amber-500 to-orange-800",
    emoji: "🔺",
  },
  {
    slug: "tripeaks",
    name: "TriPeaks",
    subtitle: "±1 Streak Clear",
    desc: "연속 숫자 콤보 클리어",
    gradient: "from-emerald-500 to-green-800",
    emoji: "⛰️",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12 space-y-10">
      <section className="space-y-2 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          Microsoft Solitaire Collection 스타일 5종
        </h1>
        <p className="text-sm text-slate-300 sm:text-base">
          설치·로그인 없이 브라우저에서 바로 즐기는 무료 클래식 카드게임 5종입니다.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {SOLITAIRE_GAMES.map((g) => (
          <Link
            key={g.slug}
            href={`/${g.slug}/`}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-5 transition hover:-translate-y-1 hover:border-amber-400"
          >
            <div className={`absolute inset-0 bg-gradient-to-b ${g.gradient} opacity-80 group-hover:opacity-95 transition`} />
            <div className="relative z-10 space-y-2">
              <div className="text-3xl">{g.emoji}</div>
              <div className="text-xl font-extrabold text-white">{g.name}</div>
              <div className="text-xs font-semibold text-white/80">{g.subtitle}</div>
            </div>
            <div className="relative z-10 mt-8 pt-4 border-t border-white/20 text-xs font-bold text-white">
              {g.desc} →
            </div>
          </Link>
        ))}
      </div>

      <AdSlot slotName="play-home-mid" />
    </div>
  );
}
