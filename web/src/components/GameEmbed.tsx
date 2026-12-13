"use client";

import { useRef } from "react";
import { Maximize2, ExternalLink, Sparkles } from "lucide-react";

interface GameEmbedProps {
  title: string;
  src: string;
  minHeight?: string;
  creditName: string;
  creditUrl: string;
  license?: string;
}

export function GameEmbed({
  title,
  src,
  minHeight = "780px",
  creditName,
  creditUrl,
  license = "MIT License",
}: GameEmbedProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-b from-[#0b2a1d] to-[#061811] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-400/15 bg-black/35 px-5 py-3.5 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
              <Sparkles className="h-4 w-4" />
            </span>
            <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-900/40 hover:from-emerald-400 hover:to-teal-400 transition"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              전체 화면
            </button>
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-100 hover:bg-white/10 transition"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              새 창
            </a>
          </div>
        </div>

        <div
          ref={containerRef}
          className="relative w-full bg-[#09291b]"
          style={{ height: minHeight }}
        >
          <iframe
            src={src}
            title={title}
            className="h-full w-full border-0"
            allow="fullscreen; autoplay"
          />
        </div>
      </div>

      <p className="text-right text-[11px] text-slate-500">
        Open Source Game:{" "}
        <a
          href={creditUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-slate-300"
        >
          {creditName}
        </a>{" "}
        ({license})
      </p>
    </div>
  );
}
