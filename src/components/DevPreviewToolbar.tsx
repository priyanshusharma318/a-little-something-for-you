"use client";

import { useState } from "react";
import { Wrench, Lock, Sparkles, Unlock, RotateCcw, ChevronUp, ChevronDown, Terminal } from "lucide-react";

export type DevPreviewStage = "real" | "midnight" | "beyond-reality" | "unlocked";

interface DevPreviewToolbarProps {
  stage: DevPreviewStage;
  onChangeStage: (stage: DevPreviewStage) => void;
  onResetPreview: () => void;
}

const SECTION_LINKS = [
  { id: "welcome", label: "Intro" },
  { id: "story-scroll", label: "Scroll Story" },
  { id: "memories", label: "Memory Wall" },
  { id: "flipbook", label: "Photo Album" },
  { id: "cinema", label: "Memory Cinema" },
  { id: "mosaic", label: "Mosaic" },
  { id: "curtain", label: "Curtain" },
  { id: "puzzle", label: "Puzzle" },
  { id: "vault", label: "Photo Vault" },
  { id: "balloons", label: "Balloons" },
  { id: "cake", label: "Cake" },
  { id: "about-you", label: "About You" },
  { id: "little-things", label: "Appreciate" },
  { id: "compliments", label: "Compliments" },
  { id: "quiz", label: "Quiz" },
  { id: "wish-jar", label: "Wish Jar" },
  { id: "constellation", label: "Sky Wishes" },
  { id: "open-when", label: "Open When" },
  { id: "spin-wheel", label: "Spin Wheel" },
  { id: "adventure", label: "Adventure" },
  { id: "mystery-photo", label: "Mystery Gift" },
  { id: "scratch", label: "Scratch Text" },
  { id: "scratch-photo", label: "Scratch Photo" },
  { id: "door", label: "Mystery Door" },
  { id: "project-six-figures", label: "Six Figures" },
  { id: "living-ascii", label: "Living ASCII" },
  { id: "letter", label: "Secret Letter" },
  { id: "dont-click", label: "Don't Click" },
  { id: "finale", label: "Final Surprise" },
];

export function DevPreviewToolbar({
  stage,
  onChangeStage,
  onResetPreview,
}: DevPreviewToolbarProps) {
  const [expanded, setExpanded] = useState(true);

  const jumpTo = (id: string) => {
    if (stage !== "unlocked") {
      onChangeStage("unlocked");
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <aside
      aria-label="Developer Preview Controls"
      className="fixed bottom-3 right-3 z-50 max-w-[355px] w-[calc(100vw-1.5rem)] rounded-2xl bg-slate-900/95 text-slate-100 border border-slate-700/80 shadow-2xl backdrop-blur-md text-xs"
    >
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2 font-semibold text-amber-300">
          <Wrench className="w-3.5 h-3.5" />
          <span>Dev Preview Mode</span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-slate-300 hover:text-white p-1 cursor-pointer"
          aria-label={expanded ? "Collapse developer preview" : "Expand developer preview"}
        >
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="p-3 space-y-3">
          <p className="text-[11px] text-slate-400 leading-snug">
            Only visible in local <code className="text-amber-200">dev</code> mode. Uses isolated
            preview storage so real birthday progress stays untouched.
          </p>

          {/* View State Toggle */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onChangeStage("real")}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-2 font-medium cursor-pointer transition-colors ${
                stage === "real"
                  ? "bg-amber-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Lock className="w-3 h-3" />
              <span>Locked</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeStage("beyond-reality")}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-2 font-medium cursor-pointer transition-colors ${
                stage === "beyond-reality"
                  ? "bg-violet-300 text-slate-950 font-bold"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Terminal className="w-3 h-3" />
              <span>Beyond Reality</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeStage("midnight")}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-2 font-medium cursor-pointer transition-colors ${
                stage === "midnight"
                  ? "bg-pink-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>Midnight</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeStage("unlocked")}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-2 font-medium cursor-pointer transition-colors ${
                stage === "unlocked"
                  ? "bg-emerald-400 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Unlock className="w-3 h-3" />
              <span>All Open</span>
            </button>
          </div>

          {/* Quick Section Jumpers */}
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">
              Jump to section
            </p>
            <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
              {SECTION_LINKS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpTo(sec.id)}
                  className="rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 text-[11px] cursor-pointer transition-colors"
                >
                  {sec.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-800">
            <span className="text-[10px] text-slate-400">Unlock: 12 Dec 2026 IST</span>
            <button
              type="button"
              onClick={onResetPreview}
              className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset preview
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
