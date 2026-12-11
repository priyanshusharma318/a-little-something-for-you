"use client";

import { ArrowRight, Sparkles } from "lucide-react";

export type BeyondRealityTab =
  | "bloom-portrait"
  | "ascii"
  | "rotation-3d"
  | "dot-matrix"
  | "living-ascii"
  | "portal"
  | "hologram"
  | "stones"
  | "avengers-ar"
  | "ending";

interface ExperienceControlsProps {
  activeTab: BeyondRealityTab;
  onSelectTab: (tab: BeyondRealityTab) => void;
  onExitToBirthdaySite: () => void;
}

const NAV_ITEMS: { id: BeyondRealityTab; label: string }[] = [
  { id: "bloom-portrait", label: "FLOWER BLOOM" },
  { id: "rotation-3d", label: "3D ASCII" },
  { id: "dot-matrix", label: "DOT MATRIX" },
  { id: "living-ascii", label: "LIVING ASCII" },
  { id: "portal", label: "PORTAL" },
  { id: "hologram", label: "HOLOGRAM" },
  { id: "stones", label: "SIX STONES" },
  { id: "avengers-ar", label: "AVENGERS AR STUDIO" },
];

export function ExperienceControls({
  activeTab,
  onSelectTab,
  onExitToBirthdaySite,
}: ExperienceControlsProps) {
  return (
    <nav
      aria-label="Beyond Reality Navigation"
      className="sticky top-0 z-40 bg-[#07070d]/90 backdrop-blur-md border-b border-zinc-800/80 px-3 sm:px-6 py-3 font-mono"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span className="text-xs font-bold tracking-[0.22em] uppercase text-zinc-100">
            BEYOND REALITY
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`rounded-full px-3 py-1.5 text-[10px] sm:text-[11px] font-semibold tracking-wider transition-colors cursor-pointer ${
                  isActive
                    ? "bg-amber-200 text-slate-950"
                    : "bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onExitToBirthdaySite}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-1.5 text-[11px] font-semibold text-pink-100 cursor-pointer transition-colors"
        >
          <span>Back to Birthday Story</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </nav>
  );
}
