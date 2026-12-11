"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shuffle, Sparkles } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface ComplimentGeneratorProps {
  seenIndices: number[];
  onRevealCompliment: (index: number) => void;
}

export function ComplimentGenerator({
  seenIndices,
  onRevealCompliment,
}: ComplimentGeneratorProps) {
  const compliments = birthdayConfig.complimentGenerator.compliments;
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleShuffle = () => {
    soundEngine.playSparkle();
    // Pick a different compliment than the current one (and prefer unseen ones first)
    const unseen = compliments
      .map((_, idx) => idx)
      .filter((idx) => idx !== currentIndex && !seenIndices.includes(idx));

    const pool =
      unseen.length > 0
        ? unseen
        : compliments.map((_, idx) => idx).filter((idx) => idx !== currentIndex);

    const nextIdx = pool[Math.floor(Math.random() * pool.length)] ?? 0;
    setCurrentIndex(nextIdx);
    onRevealCompliment(nextIdx);
  };

  return (
    <SectionWrapper
      id="compliments"
      chapter="Chapter 11 · Compliment Generator"
      title={birthdayConfig.complimentGenerator.title}
      subtitle={birthdayConfig.complimentGenerator.subtitle}
      completed={seenIndices.length >= 3}
    >
      <div className="max-w-2xl mx-auto text-center space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-white/95 via-blush/50 to-lavender/50 border border-rosegold/55 p-7 sm:p-10 shadow-md min-h-[160px] flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-rosegold-deep font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Note #{currentIndex + 1}</span>
              </span>

              <p className="font-handwritten text-2xl sm:text-4xl text-burgundy leading-snug">
                “{compliments[currentIndex]}”
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleShuffle}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-7 py-3 text-sm font-semibold text-white shadow-lg cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            <span>Another Compliment ✨</span>
          </motion.button>

          <span className="text-xs font-medium text-burgundy-soft">
            Discovered: <strong className="tabular-nums">{Math.max(1, seenIndices.length)} / {compliments.length}</strong>
          </span>
        </div>
      </div>
    </SectionWrapper>
  );
}
