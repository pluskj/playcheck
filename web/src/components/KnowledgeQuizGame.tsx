"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, RotateCcw, Sparkles, Trophy, XCircle } from "lucide-react";

interface QuizItem {
  category: "idiom" | "proverb";
  prompt: string;
  hint: string;
  options: string[];
  answer: number;
  explanation: string;
}

const QUESTIONS: QuizItem[] = [
  // 사자성어
  {
    category: "idiom",
    prompt: "작은 것을 탐내다가 큰 것을 잃는다는 뜻의 사자성어는?",
    hint: "小貪大失",
    options: ["소탐대실", "일석이조", "자업자득", "오리무중"],
    answer: 0,
    explanation: "소탐대실(小貪大失): 작은 이익을 탐내다가 도리어 큰 손해를 보게 됨을 이르는 말입니다.",
  },
  {
    category: "idiom",
    prompt: "한 번의 행동으로 두 가지 이익을 동시에 얻는다는 뜻은?",
    hint: "一石二鳥",
    options: ["금상첨화", "일석이조", "동문서답", "유비무환"],
    answer: 1,
    explanation: "일석이조(一石二鳥): 돌 하나를 던져 새 두 마리를 잡는다는 뜻으로, 한 가지 일로 두 가지 이득을 얻음입니다.",
  },
  {
    category: "idiom",
    prompt: "미리 준비가 되어 있으면 근심할 것이 없다는 뜻의 사자성어는?",
    hint: "有備無患",
    options: ["고진감래", "유비무환", "사필귀정", "인과응보"],
    answer: 1,
    explanation: "유비무환(有備無患): 평소에 미리 대비해 두면 훗날 어려움이 닥쳐도 걱정이 없다는 뜻입니다.",
  },
  {
    category: "idiom",
    prompt: "좋은 일 위에 또 좋은 일이 겹친다는 뜻의 사자성어는?",
    hint: "錦上添花",
    options: ["설상가상", "금상첨화", "화룡점정", "청출어람"],
    answer: 1,
    explanation: "금상첨화(錦上添花): 비단 위에 꽃을 더한다는 뜻으로, 좋은 조건에 더욱 좋은 일이 더해짐을 말합니다.",
  },
  {
    category: "idiom",
    prompt: "제자가 스승보다 더 나아짐을 비유하는 사자성어는?",
    hint: "靑出於藍",
    options: ["청출어람", "온고지신", "대기만성", "괄목상대"],
    answer: 0,
    explanation: "청출어람(靑出於藍): 쪽에서 뽑아낸 푸른 물감이 쪽보다 더 푸르다는 뜻으로, 제자가 스승을 능가함을 이릅니다.",
  },
  {
    category: "idiom",
    prompt: "고생 끝에 낙이 온다는 뜻의 사자성어는?",
    hint: "苦盡甘來",
    options: ["새옹지마", "고진감래", "전화위복", "칠전팔기"],
    answer: 1,
    explanation: "고진감래(苦盡甘來): 쓴 것이 다하면 단 것이 온다는 뜻으로, 힘든 과정을 견디면 좋은 결과가 찾아옴을 뜻합니다.",
  },
  {
    category: "idiom",
    prompt: "옛것을 익히고 그것을 미루어 새것을 안다는 뜻은?",
    hint: "溫故知新",
    options: ["온고지신", "역지사지", "이심전심", "동고동락"],
    answer: 0,
    explanation: "온고지신(溫故知新): 과거의 지식과 경험을 바탕으로 새로운 지식을 깨닫는 태도를 말합니다.",
  },
  {
    category: "idiom",
    prompt: "상대방의 처지에 서서 생각해 본다는 뜻의 사자성어는?",
    hint: "易地思之",
    options: ["역지사지", "아전인수", "자승자박", "갑론을박"],
    answer: 0,
    explanation: "역지사지(易地思之): 처지를 바꾸어 생각해 본다는 뜻으로, 상대를 이해하고 배려할 때 쓰는 말입니다.",
  },
  {
    category: "idiom",
    prompt: "큰 그릇은 늦게 이루어진다는 뜻의 사자성어는?",
    hint: "大器晩成",
    options: ["대기만성", "일취월장", "파죽지세", "군계일학"],
    answer: 0,
    explanation: "대기만성(大器晩成): 크게 될 사람은 많은 노력과 시간이 쌓여 늦게 성공을 이룬다는 뜻입니다.",
  },
  {
    category: "idiom",
    prompt: "화가 바뀌어 오히려 복이 된다는 뜻의 사자성어는?",
    hint: "轉禍爲福",
    options: ["전화위복", "설상가상", "어부지리", "결초보은"],
    answer: 0,
    explanation: "전화위복(轉禍爲福): 불행한 일을 겪었으나 잘 대처하여 오히려 좋은 기회나 복으로 바꿈을 이릅니다.",
  },
  // 속담
  {
    category: "proverb",
    prompt: "빈칸에 알맞은 말은? '가는 말이 고와야 (     ) 곱다'",
    hint: "말과 행동의 상호작용",
    options: ["오는 말이", "듣는 귀가", "웃는 얼굴이", "세상이"],
    answer: 0,
    explanation: "내가 남에게 말이나 행동을 좋게 해야 남도 나에게 좋게 대한다는 뜻의 대표 속담입니다.",
  },
  {
    category: "proverb",
    prompt: "'소 잃고 외양간 고친다'와 가장 가까운 뜻은?",
    hint: "사후 대처",
    options: ["미리 대비하여 피해를 막는다", "이미 일이 잘못된 뒤에야 뒤늦게 수습한다", "작은 일에도 정성을 다한다", "남의 탓만 하며 책임을 미룬다"],
    answer: 1,
    explanation: "일이 이미 그르친 뒤에야 뒤늦게 뉘우치고 고치려 해 봐야 소용없음을 비유하는 속담입니다.",
  },
  {
    category: "proverb",
    prompt: "빈칸에 알맞은 말은? '낮말은 새가 듣고 (     ) 쥐가 듣는다'",
    hint: "말조심",
    options: ["밤말은", "뒷말은", "큰말은", "속말은"],
    answer: 0,
    explanation: "아무도 안 듣는 것 같아도 비밀은 결국 새어 나가므로 언제나 말조심을 해야 한다는 뜻입니다.",
  },
  {
    category: "proverb",
    prompt: "'등잔 밑이 어둡다'의 올바른 뜻은?",
    hint: "가까운 곳",
    options: ["밤에는 일을 하기 어렵다", "가까이 있는 것을 오히려 잘 알아차리지 못한다", "겸손해야 복이 온다", "준비 없이 시작하면 실패한다"],
    answer: 1,
    explanation: "멀리 있는 것은 잘 보면서 정작 자기 바로 가까이에 있는 사실은 깨닫지 못함을 뜻합니다.",
  },
  {
    category: "proverb",
    prompt: "빈칸에 알맞은 말은? '천 리 길도 (     )부터'",
    hint: "시작의 중요성",
    options: ["한 걸음", "첫 마음", "큰 계획", "작은 돌"],
    answer: 0,
    explanation: "아무리 크고 어려운 일이라도 가장 작은 첫걸음부터 차근차근 시작해야 이룰 수 있다는 뜻입니다.",
  },
  {
    category: "proverb",
    prompt: "'티끌 모아 태산'과 의미가 가장 잘 통하는 것은?",
    hint: "꾸준한 저축과 노력",
    options: ["작은 것도 꾸준히 모으면 큰 성과가 된다", "욕심이 크면 모든 것을 잃는다", "서두르면 일을 그르친다", "남과 비교하면 불행해진다"],
    answer: 0,
    explanation: "아무리 작고 하찮은 것이라도 꾸준히 모으고 쌓으면 결국 큰 결실을 맺는다는 뜻입니다.",
  },
  {
    category: "proverb",
    prompt: "'우물 안 개구리'가 비유하는 사람은?",
    hint: "좁은 시야",
    options: ["목소리가 큰 사람", "세상 물정을 모르고 자기 생각에만 갇힌 사람", "부지런히 일하는 사람", "위험을 무릅쓰는 사람"],
    answer: 1,
    explanation: "넓은 세상을 보지 못하고 좁은 소견으로 자기가 전부인 줄 아는 사람을 비유합니다.",
  },
  {
    category: "proverb",
    prompt: "빈칸에 알맞은 말은? '백지장도 (     ) 낫다'",
    hint: "협동의 힘",
    options: ["맞들면", "접으면", "펼치면", "나누면"],
    answer: 0,
    explanation: "아주 가벼운 일이라도 혼자 하는 것보다 여럿이 힘을 합쳐 협력하면 훨씬 쉽다는 뜻입니다.",
  },
];

export function KnowledgeQuizGame() {
  const [tab, setTab] = useState<"all" | "idiom" | "proverb">("all");
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);

  const pool = tab === "all" ? QUESTIONS : QUESTIONS.filter((q) => q.category === tab);
  const current = pool[idx] ?? pool[0];

  const switchTab = (next: "all" | "idiom" | "proverb") => {
    setTab(next);
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
  };

  const handlePick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === current.answer) {
      setScore((s) => s + 100 + streak * 20);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= pool.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl border border-indigo-400/25 bg-gradient-to-b from-[#131a33] to-[#0c1124] p-5 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-white/10 bg-black/30 p-1">
            {[
              { id: "all", label: "전체 퀴즈" },
              { id: "idiom", label: "사자성어" },
              { id: "proverb", label: "속담 풀이" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id as "all" | "idiom" | "proverb")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  tab === t.id
                    ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="rounded-full bg-amber-400/15 px-3 py-1 text-amber-300">
              점수 {score}
            </span>
            <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-300">
              연속 {streak}
            </span>
          </div>
        </div>

        {finished ? (
          <div className="py-10 text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-400/20 text-amber-300">
              <Trophy className="h-9 w-9" />
            </div>
            <h2 className="text-2xl font-black text-white">퀴즈 완주 완료!</h2>
            <p className="text-sm text-slate-300">
              최종 점수 <strong className="text-amber-300 text-lg">{score.toLocaleString()}점</strong>을 기록했습니다.
            </p>
            <button
              type="button"
              onClick={() => switchTab(tab)}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 to-violet-500 px-6 py-3 text-sm font-bold text-white shadow-lg hover:brightness-110 transition"
            >
              <RotateCcw className="h-4 w-4" />
              다시 도전하기
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-300">
                <BookOpen className="h-3.5 w-3.5" />
                {current.category === "idiom" ? "사자성어" : "속담 풀이"}
              </span>
              <span>
                {idx + 1} / {pool.length}
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6 space-y-2">
              <h2 className="break-keep text-lg font-extrabold text-white sm:text-xl leading-snug">
                {current.prompt}
              </h2>
              <p className="text-xs text-violet-300">힌트: {current.hint}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {current.options.map((opt, i) => {
                const isPicked = picked === i;
                const isCorrect = i === current.answer;
                let cls =
                  "border-white/10 bg-white/[0.04] text-slate-100 hover:border-indigo-400/50 hover:bg-indigo-500/10";
                if (picked !== null) {
                  if (isCorrect) cls = "border-emerald-400 bg-emerald-500/20 text-emerald-200";
                  else if (isPicked) cls = "border-rose-400 bg-rose-500/20 text-rose-200";
                  else cls = "border-white/5 bg-white/[0.02] text-slate-500";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handlePick(i)}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left text-sm font-bold transition ${cls}`}
                  >
                    <span className="break-keep">{opt}</span>
                    {picked !== null && isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />}
                    {picked !== null && isPicked && !isCorrect && <XCircle className="h-4 w-4 shrink-0 text-rose-300" />}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="rounded-2xl border border-indigo-400/30 bg-indigo-950/60 p-4 space-y-3">
                <div className="flex items-start gap-2 text-xs leading-relaxed text-indigo-100">
                  <Sparkles className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                  <p className="break-keep">{current.explanation}</p>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-xl bg-indigo-500 px-5 py-2 text-xs font-bold text-white hover:bg-indigo-400 transition"
                  >
                    {idx + 1 >= pool.length ? "결과 보기 →" : "다음 문제 →"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
