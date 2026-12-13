"use client";

import { useRef } from "react";
import { Maximize2, ExternalLink } from "lucide-react";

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
  minHeight = "760px",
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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 px-4 py-3">
        <h1 className="text-base font-bold text-white sm:text-lg">{title}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 transition"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            전체 화면
          </button>
          <a
            href={src}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 transition"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            새 창
          </a>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-black shadow-2xl"
        style={{ height: minHeight }}
      >
        <iframe
          src={src}
          title={title}
          className="h-full w-full border-0"
          allow="fullscreen; autoplay"
        />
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
