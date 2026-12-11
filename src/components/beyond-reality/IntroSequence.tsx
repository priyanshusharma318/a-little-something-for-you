"use client";

import { RotateCcw, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { ASCIIPortrait } from "./ASCIIPortrait";

interface IntroSequenceProps {
  onReplayAll: () => void;
  onEnterBirthdaySite: () => void;
}

export function IntroSequence({
  onReplayAll,
  onEnterBirthdaySite,
}: IntroSequenceProps) {
  return (
    <div className="space-y-8 text-center font-mono">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="rounded-3xl bg-zinc-950/90 border border-purple-500/35 p-8 sm:p-12 shadow-[0_0_80px_rgba(168,85,247,0.2)] space-y-5"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/15 border border-amber-200/40 px-4 py-1 text-[11px] uppercase tracking-[0.22em] text-amber-200">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Beyond Reality · Living ASCII Finale</span>
        </span>

        <h2 className="text-4xl sm:text-6xl font-black tracking-[0.16em] text-white">
          {beyondRealityConfig.ending.headline}
        </h2>

        <p className="text-base sm:text-xl text-purple-200 font-sans">
          {beyondRealityConfig.ending.subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onReplayAll}
            className="inline-flex items-center gap-2 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay Experience</span>
          </button>

          <button
            type="button"
            onClick={onEnterBirthdaySite}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400 text-slate-950 px-7 py-3 text-xs font-bold uppercase tracking-wider shadow-lg cursor-pointer hover:opacity-95"
          >
            <span>Open Full Birthday Experience</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Portrait ASCII animation sourced from photo2.jpeg (photo9.jpeg reserved for FinalSurprise) */}
      <ASCIIPortrait imageUrl={beyondRealityConfig.sourcePortraitUrl} />
    </div>
  );
}
