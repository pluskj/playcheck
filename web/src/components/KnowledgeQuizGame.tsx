"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Award, BookOpen, CheckCircle2, Maximize2, RotateCcw, Sparkles, Trophy, Volume2, VolumeX, XCircle } from "lucide-react";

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
  // 추가 사자성어 & 속담 (랜덤 출제용)
  {
    category: "idiom",
    prompt: "일곱 번 넘어져도 여덟 번 일어난다는 불굴의 의지를 뜻하는 사자성어는?",
    hint: "七顚八起",
    options: ["칠전팔기", "권토중래", "와신상담", "배수지진"],
    answer: 0,
    explanation: "칠전팔기(七顚八起): 여러 번 실패하더라도 굴하지 않고 끝까지 도전하는 정신을 뜻합니다.",
  },
  {
    category: "idiom",
    prompt: "원수를 갚거나 목표를 이루기 위해 온갖 고생을 참고 견딘다는 뜻은?",
    hint: "臥薪嘗膽",
    options: ["와신상담", "동병상련", "설상가상", "오월동주"],
    answer: 0,
    explanation: "와신상담(臥薪嘗膽): 섶에 눕고 쓸개를 씹는다는 뜻으로, 큰 뜻을 이루기 위해 고난을 이겨냄을 비유합니다.",
  },
  {
    category: "idiom",
    prompt: "같은 처지에 있는 사람들끼리 서로 가엾게 여기고 돕는다는 뜻은?",
    hint: "同病相憐",
    options: ["동병상련", "이심전심", "일심동체", "상부상조"],
    answer: 0,
    explanation: "동병상련(同病相憐): 같은 병을 앓는 사람끼리 서로 불쌍히 여긴다는 뜻입니다.",
  },
  {
    category: "idiom",
    prompt: "눈 위에 서리가 덮인다는 뜻으로, 안 좋은 일이 겹쳐 일어남을 뜻하는 말은?",
    hint: "雪上加霜",
    options: ["설상가상", "금상첨화", "사면초가", "진퇴양난"],
    answer: 0,
    explanation: "설상가상(雪上加霜): 어려운 상황 위에 또 다른 불행이 겹쳐 닥침을 이르는 말입니다.",
  },
  {
    category: "idiom",
    prompt: "나아갈 수도 물러설 수도 없는 난처한 처지를 뜻하는 사자성어는?",
    hint: "進退兩難",
    options: ["진퇴양난", "우왕좌왕", "동분서주", "좌충우돌"],
    answer: 0,
    explanation: "진퇴양난(進退兩難): 이러지도 저러지도 못할 만큼 곤란한 상황에 놓였을 때 쓰는 말입니다.",
  },
  {
    category: "idiom",
    prompt: "가장 중요한 마지막 부분을 완성하여 전체를 빛나게 한다는 뜻은?",
    hint: "畫龍點睛",
    options: ["화룡점정", "금의환향", "백년해로", "만사형통"],
    answer: 0,
    explanation: "화룡점정(畫龍點睛): 용을 그린 뒤 마지막으로 눈동자를 찍어 넣는다는 뜻으로, 결정적인 마무리를 이릅니다.",
  },
  {
    category: "idiom",
    prompt: "말하지 않아도 마음과 마음이 서로 통한다는 뜻의 사자성어는?",
    hint: "以心傳心",
    options: ["이심전심", "동문서답", "유구무언", "구밀복검"],
    answer: 0,
    explanation: "이심전심(以心傳心): 굳이 말로 설명하지 않아도 서로의 뜻을 깊이 이해하고 통함을 뜻합니다.",
  },
  {
    category: "idiom",
    prompt: "어려움이 지나고 나면 반드시 바른 이치대로 돌아간다는 뜻은?",
    hint: "事必歸正",
    options: ["사필귀정", "인과응보", "자업자득", "권선징악"],
    answer: 0,
    explanation: "사필귀정(事必歸正): 모든 일은 결국 옳고 바른 이치대로 돌아가게 되어 있다는 뜻입니다.",
  },
  {
    category: "proverb",
    prompt: "빈칸에 알맞은 말은? '세 살 버릇 (     )까지 간다'",
    hint: "어릴 때 습관",
    options: ["여든", "마흔", "예순", "백 살"],
    answer: 0,
    explanation: "어릴 적에 몸에 밴 습관은 나이가 들어도 쉽게 고쳐지지 않는다는 뜻입니다.",
  },
  {
    category: "proverb",
    prompt: "'원숭이도 나무에서 떨어질 때가 있다'의 올바른 뜻은?",
    hint: "전문가의 실수",
    options: ["아무리 익숙하고 뛰어난 사람도 가끔 실수할 수 있다", "높은 곳에 오르면 위험하다", "방심하면 남에게 진다", "연습을 게을리하면 안 된다"],
    answer: 0,
    explanation: "아무리 능숙하고 잘하는 사람이라도 때로는 뜻밖의 실수를 저지를 수 있음을 일깨우는 속담입니다.",
  },
  {
    category: "proverb",
    prompt: "빈칸에 알맞은 말은? '돌다리도 (     ) 건너라'",
    hint: "신중함",
    options: ["두들겨 보고", "뛰어가며", "웃으면서", "함께"],
    answer: 0,
    explanation: "아무리 확실하고 안전해 보이는 일이라도 한 번 더 꼼꼼히 확인하고 신중하게 행동하라는 뜻입니다.",
  },
  {
    category: "proverb",
    prompt: "'빈 수레가 요란하다'가 비유하는 상황은?",
    hint: "실속과 겉치레",
    options: ["실속이 없는 사람일수록 겉으로 더 떠들고 자랑한다", "짐이 가벼우면 빨리 갈 수 있다", "준비 없이 떠나면 고생한다", "혼자 일하면 소리가 크다"],
    answer: 0,
    explanation: "지식이나 실력이 부족한 사람일수록 오히려 더 아는 체하고 요란하게 떠든다는 뜻입니다.",
  },
];

function getTodayKstKey() {
  const kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = String(kst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(kst.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shufflePool(arr: QuizItem[], limit = 15, seedStr?: string): QuizItem[] {
  let rand: () => number = Math.random;
  if (seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    rand = mulberry32(h);
  }
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(limit, copy.length));
}

export function KnowledgeQuizGame() {
  const [tab, setTab] = useState<"all" | "idiom" | "proverb" | "daily">("all");
  const [dailyCleared, setDailyCleared] = useState(false);
  const [pool, setPool] = useState<QuizItem[]>(() => QUESTIONS.slice(0, 15));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [finished, setFinished] = useState(false);
  const [muted, setMuted] = useState(false);
  const [floatMsg, setFloatMsg] = useState<string | null>(null);
  const [nickname, setNickname] = useState("플레이어");
  const [rankings, setRankings] = useState<{ nickname: string; score: number; date: string }[]>([]);
  const [saved, setSaved] = useState(false);

  const audioRef = useRef<AudioContext | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const r = localStorage.getItem("quiz_rankings_v1");
      if (r) setRankings(JSON.parse(r));
      const n = localStorage.getItem("quiz_nickname_v1");
      if (n) setNickname(n);
      const dc = localStorage.getItem(`quiz_daily_${getTodayKstKey()}`);
      if (dc === "1") setDailyCleared(true);
    } catch {
      // ignore
    }
  }, []);

  const playSfx = useCallback(
    (type: "ok" | "wrong" | "finish", curStreak = 0) => {
      if (muted || typeof window === "undefined") return;
      try {
        if (!audioRef.current) {
          const AC =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          audioRef.current = new AC();
        }
        const ctx = audioRef.current;
        if (ctx.state === "suspended") ctx.resume();
        const now = ctx.currentTime;

        if (type === "ok") {
          const base = 523.25 + Math.min(curStreak, 6) * 45;
          [base, base * 1.25, base * 1.5].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(f, now + i * 0.065);
            g.gain.setValueAtTime(0.15, now + i * 0.065);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.25);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.065);
            osc.stop(now + i * 0.065 + 0.27);
          });
        } else if (type === "wrong") {
          [220, 155].forEach((f, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(f, now + i * 0.11);
            g.gain.setValueAtTime(0.13, now + i * 0.11);
            g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.18);
            osc.connect(g);
            g.connect(ctx.destination);
            osc.start(now + i * 0.11);
            osc.stop(now + i * 0.11 + 0.2);
          });
        } else {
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
        }
      } catch {
        // ignore
      }
    },
    [muted]
  );

  const toggleFullscreen = () => {
    const el = rootRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else el.requestFullscreen().catch(() => {});
  };

  const current = pool[idx] ?? pool[0];

  const switchTab = (next: "all" | "idiom" | "proverb" | "daily") => {
    setTab(next);
    if (next === "daily") {
      setPool(shufflePool(QUESTIONS, 10, `quiz-${getTodayKstKey()}`));
    } else {
      const filtered = next === "all" ? QUESTIONS : QUESTIONS.filter((q) => q.category === next);
      setPool(shufflePool(filtered, 15));
    }
    setIdx(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setFinished(false);
    setSaved(false);
    setFloatMsg(null);
  };

  const handlePick = (optIdx: number) => {
    if (picked !== null) return;
    setPicked(optIdx);
    if (optIdx === current.answer) {
      const gained = 100 + streak * 20;
      playSfx("ok", streak);
      setScore((s) => s + gained);
      setStreak((st) => st + 1);
      setFloatMsg(streak >= 1 ? `🎉 +${gained}점 (${streak + 1}연속!)` : `✨ +${gained}점!`);
      setTimeout(() => setFloatMsg(null), 1100);
    } else {
      playSfx("wrong");
      setStreak(0);
      setFloatMsg("앗! 오답입니다");
      setTimeout(() => setFloatMsg(null), 900);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= pool.length) {
      playSfx("finish");
      setFinished(true);
      if (tab === "daily") {
        setDailyCleared(true);
        try {
          localStorage.setItem(`quiz_daily_${getTodayKstKey()}`, "1");
        } catch {
          // ignore
        }
      }
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const handleSaveRank = () => {
    if (saved) return;
    const entry = {
      nickname: nickname.trim() || "플레이어",
      score,
      date: new Date().toLocaleDateString("ko-KR"),
    };
    const next = [...rankings, entry].sort((a, b) => b.score - a.score).slice(0, 10);
    setRankings(next);
    setSaved(true);
    try {
      localStorage.setItem("quiz_rankings_v1", JSON.stringify(next));
      localStorage.setItem("quiz_nickname_v1", entry.nickname);
    } catch {
      // ignore
    }
  };

  const progressPct = Math.round(((idx + (picked !== null ? 1 : 0)) / pool.length) * 100);

  return (
    <div ref={rootRef} className="mx-auto max-w-3xl space-y-6">
      <style>{`
        @keyframes quizSlideIn {
          0% { transform: translateX(18px); opacity: 0; }
          100% { transform: translateX(0); opacity: 1; }
        }
        @keyframes quizShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
      <div className="relative rounded-3xl border border-indigo-400/25 bg-gradient-to-b from-[#131a33] to-[#0c1124] p-5 sm:p-8 shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-full border border-white/10 bg-black/30 p-1">
            {[
              { id: "all", label: "전체 퀴즈" },
              { id: "idiom", label: "사자성어" },
              { id: "proverb", label: "속담 풀이" },
              { id: "daily", label: dailyCleared ? "✓ 오늘의 10문제" : "★ 오늘의 10문제" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => switchTab(t.id as "all" | "idiom" | "proverb" | "daily")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  tab === t.id
                    ? t.id === "daily"
                      ? "bg-amber-400 text-slate-950 shadow"
                      : "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                    : t.id === "daily"
                    ? "text-amber-300 hover:text-amber-200"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-amber-400/15 px-3 py-1 text-amber-300">
              점수 {score}
            </span>
            <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-emerald-300">
              🔥 {streak}연속
            </span>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="rounded-full bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
              title="사운드"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-300" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-300" />}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded-full bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
              title="전체 화면"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {floatMsg && (
          <div className="text-center text-sm font-black text-amber-300 animate-bounce">
            {floatMsg}
          </div>
        )}

        {finished ? (
          <div className="py-8 text-center space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-400/20 text-amber-300">
              <Trophy className="h-9 w-9" />
            </div>
            <h2 className="text-2xl font-black text-white">퀴즈 완주 완료!</h2>
            <p className="text-sm text-slate-300">
              최종 점수 <strong className="text-amber-300 text-lg">{score.toLocaleString()}점</strong>을 기록했습니다.
            </p>
            {!saved ? (
              <div className="mx-auto flex max-w-xs gap-2">
                <input
                  type="text"
                  maxLength={12}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="닉네임"
                  className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleSaveRank}
                  className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
                >
                  랭킹 등록
                </button>
              </div>
            ) : (
              <div className="text-xs font-bold text-emerald-300">✓ 명예의 전당에 등록되었습니다!</div>
            )}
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
          <div key={idx} style={{ animation: "quizSlideIn 0.28s ease-out" }} className="space-y-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-300">
                <BookOpen className="h-3.5 w-3.5" />
                {current.category === "idiom" ? "사자성어" : "속담 풀이"}
              </span>
              <span>
                {idx + 1} / {pool.length}
              </span>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6 space-y-2.5">
              <h2 className="break-keep text-lg font-semibold tracking-normal text-white sm:text-xl leading-relaxed">
                {current.prompt}
              </h2>
              <p className="text-sm font-normal text-violet-300">힌트: {current.hint}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {current.options.map((opt, i) => {
                const isPicked = picked === i;
                const isCorrect = i === current.answer;
                let cls =
                  "border-white/10 bg-white/[0.04] text-slate-100 hover:border-indigo-400/50 hover:bg-indigo-500/10 hover:-translate-y-0.5";
                if (picked !== null) {
                  if (isCorrect) cls = "border-emerald-400 bg-emerald-500/20 text-emerald-200 scale-[1.02]";
                  else if (isPicked) cls = "border-rose-400 bg-rose-500/20 text-rose-200 animate-[quizShake_0.3s_ease-in-out]";
                  else cls = "border-white/5 bg-white/[0.02] text-slate-500";
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handlePick(i)}
                    className={`flex items-center justify-between rounded-2xl border p-4 text-left text-base font-medium transition ${cls}`}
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

        {rankings.length > 0 && (
          <div className="rounded-2xl border border-white/10 bg-black/30 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Award className="h-4 w-4" />
              퀴즈 명예의 전당 TOP {Math.min(5, rankings.length)}
            </div>
            <div className="divide-y divide-white/5 text-xs">
              {rankings.slice(0, 5).map((r, i) => (
                <div key={`${r.nickname}-${r.score}-${i}`} className="flex items-center justify-between py-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-12 shrink-0 whitespace-nowrap font-black text-amber-300">
                      {i === 0 ? "👑 1위" : `${i + 1}위`}
                    </span>
                    <span className="font-bold text-white">{r.nickname}</span>
                  </div>
                  <span className="font-mono font-black text-amber-300">{r.score.toLocaleString()}점</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
