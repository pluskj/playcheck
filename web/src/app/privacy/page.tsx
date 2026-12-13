import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = { title: "개인정보처리방침" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <Link href="/" className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        홈으로
      </Link>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 space-y-4 text-sm text-slate-300">
        <h1 className="text-2xl font-bold text-white">개인정보처리방침</h1>
        <p>
          본 사이트는 회원가입 없이 제공되며 모든 게임 상태는 브라우저 내에서만 동작합니다.
        </p>
        <p>
          Google AdSense 등 제3자 광고가 게재될 수 있으며,{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">
            Google 광고 설정
          </a>
          에서 맞춤형 광고를 해제할 수 있습니다.
        </p>
      </div>
    </article>
  );
}
