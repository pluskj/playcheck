import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";

const FEATURED_GAMES = [
  {
    slug: "spider",
    name: "Spider Solitaire",
    kr: "스파이더 솔리테어",
    badge: "인기 카드게임",
    desc: "10줄 카드에서 K부터 A까지 8세트를 완성하는 중독성 퍼즐",
    gradient: "from-purple-600 via-indigo-700 to-slate-900",
    emoji: "🕸️",
  },
  {
    slug: "freecell",
    name: "FreeCell",
    kr: "프리셀",
    badge: "두뇌 전략",
    desc: "4개의 프리셀을 활용해 모든 카드를 4개 홈으로 옮기는 전략 게임",
    gradient: "from-rose-600 via-red-700 to-slate-900",
    emoji: "👑",
  },
  {
    slug: "jewel",
    name: "Jewel 2",
    kr: "쥬얼리 2 (매치3)",
    badge: "아케이드 퍼즐",
    desc: "같은 보석 3개 이상을 맞춰 연쇄 콤보 점수를 터뜨리는 퍼즐",
    gradient: "from-sky-500 via-blue-700 to-slate-900",
    emoji: "💎",
  },
];

const ARCADE_SET = [
  {
    slug: "sudoku",
    name: "Sudoku 9×9",
    kr: "스도쿠",
    desc: "초급·중급·고급 난이도로 즐기는 정통 9×9 논리 숫자 퍼즐",
    gradient: "from-emerald-500 to-teal-800",
    emoji: "🧩",
  },
  {
    slug: "spot",
    name: "Spot the Difference",
    kr: "틀린그림 찾기",
    desc: "두 그림을 비교해 숨은 5곳의 다른 점을 찾아내는 관찰력 게임",
    gradient: "from-sky-500 to-indigo-800",
    emoji: "🔍",
  },
  {
    slug: "quiz",
    name: "사자성어 · 속담 퀴즈",
    kr: "상식 · 어휘력 퀴즈",
    desc: "풀이 해설과 함께 사자성어와 한국어 속담을 재미있게 익히는 지식 퀴즈",
    gradient: "from-violet-500 to-fuchsia-800",
    emoji: "📚",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12 space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 p-8 sm:p-12 text-center space-y-4 shadow-2xl">
        <span className="inline-block rounded-full bg-amber-400/20 border border-amber-400/30 px-3.5 py-1 text-xs font-bold text-amber-300">
          설치 · 로그인 없이 100% 무료 플레이
        </span>
        <h1 className="break-keep text-2xl font-extrabold tracking-tight text-white sm:text-5xl">
          Game Collection — 스파이더 · 프리셀 · 쥬얼리2
        </h1>
        <p className="mx-auto max-w-2xl break-keep text-sm text-slate-300 sm:text-base">
          클래식 스파이더·프리셀·쥬얼리2부터 스도쿠, 틀린그림 찾기, 사자성어·속담 지식 퀴즈까지
          PC와 모바일 브라우저에서 바로 즐기세요.
        </p>
      </section>

      {/* Main 3: Spider, FreeCell, Jewel 2 */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-white">대표 클래식 컬렉션</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          {FEATURED_GAMES.map((g) => (
            <Link
              key={g.slug}
              href={`/${g.slug}/`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 p-6 shadow-lg transition hover:-translate-y-1.5 hover:border-amber-400"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${g.gradient} opacity-90 group-hover:opacity-100 transition`} />
              <div className="relative z-10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-4xl drop-shadow">{g.emoji}</span>
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {g.badge}
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white">{g.kr}</div>
                  <div className="text-xs font-semibold text-white/75">{g.name}</div>
                </div>
                <p className="text-xs leading-relaxed text-white/90">{g.desc}</p>
              </div>
              <div className="relative z-10 mt-6 inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-xs group-hover:bg-amber-400 group-hover:text-slate-950 transition w-fit">
                지금 플레이 →
              </div>
            </Link>
          ))}
        </div>
      </section>

      <AdSlot slotName="play-home-mid" />

      {/* Recommended Arcade Set */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-white">인기 두뇌 · 기록 도전 게임</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {ARCADE_SET.map((g) => (
            <Link
              key={g.slug}
              href={`/${g.slug}/`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 p-6 transition hover:-translate-y-1 hover:border-sky-400"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${g.gradient} opacity-80 group-hover:opacity-95 transition`} />
              <div className="relative z-10 space-y-2">
                <div className="text-3xl">{g.emoji}</div>
                <div className="text-xl font-extrabold text-white">{g.kr}</div>
                <div className="text-xs text-white/80">{g.desc}</div>
              </div>
              <div className="relative z-10 mt-5 text-xs font-bold text-white">
                도전하기 →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Extra Solitaire Classics */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-300">기타 클래식 솔리테어:</span>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <Link href="/klondike/" className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">Klondike (클론다이크)</Link>
          <Link href="/pyramid/" className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">Pyramid (피라미드)</Link>
          <Link href="/tripeaks/" className="rounded-lg bg-white/10 px-3 py-1.5 hover:bg-white/20">TriPeaks (트라이픽스)</Link>
        </div>
      </section>
    </div>
  );
}
