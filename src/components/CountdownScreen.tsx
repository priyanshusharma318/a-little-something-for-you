"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Lock, Sparkles, Flower2 } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";

export interface CountdownRemaining {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownScreenProps {
  remaining: CountdownRemaining;
}

const FLOATING_HEARTS = [
  { left: "12%", top: "20%", delay: 0, size: 16 },
  { left: "86%", top: "24%", delay: 0.7, size: 18 },
  { left: "18%", top: "76%", delay: 1.1, size: 14 },
  { left: "82%", top: "72%", delay: 0.4, size: 16 },
];

export function CountdownScreen({ remaining }: CountdownScreenProps) {
  const [tapCount, setTapCount] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const hints = birthdayConfig.opening.lockedTapHints;
  const activeHint = tapCount > 0 ? hints[(tapCount - 1) % hints.length] : null;

  const handleLockedBoxTap = () => {
    soundEngine.playBoing();
    setTapCount((prev) => prev + 1);
    setShakeKey((prev) => prev + 1);
  };

  const units = [
    { label: "Days", value: remaining.days },
    { label: "Hours", value: remaining.hours },
    { label: "Minutes", value: remaining.minutes },
    { label: "Seconds", value: remaining.seconds },
  ];

  return (
    <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12 text-center">
      {/* Extra floating hearts & flowers for the opening screen */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {FLOATING_HEARTS.map((item, idx) => (
          <motion.div
            key={idx}
            style={{ left: item.left, top: item.top }}
            className="absolute text-rosegold-deep/55"
            animate={{ y: [0, -14, 0], rotate: [-6, 6, -6] }}
            transition={{
              duration: 4.5 + idx * 0.5,
              repeat: Infinity,
              delay: item.delay,
              ease: "easeInOut",
            }}
          >
            {idx % 2 === 0 ? (
              <Heart size={item.size} fill="currentColor" className="opacity-50" />
            ) : (
              <Flower2 size={item.size + 4} className="opacity-60" />
            )}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: "easeOut" }}
        className="w-full max-w-2xl"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-white/75 border border-rosegold/40 px-4 py-1.5 text-xs sm:text-sm font-medium text-burgundy-soft shadow-sm mb-6">
          <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
          <span>12 December 2026 · 12:00 AM IST</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-6xl font-semibold tracking-tight text-burgundy mb-4">
          {birthdayConfig.opening.heading}
        </h1>

        <p className="text-base sm:text-lg text-burgundy-soft max-w-lg mx-auto leading-relaxed mb-10">
          {birthdayConfig.opening.subheading}
        </p>

        {/* Live IST Countdown Grid */}
        <div
          aria-label="Countdown to 12 December 2026 midnight IST"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-10"
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className="glass-card rounded-2xl px-4 py-5 flex flex-col items-center justify-center relative overflow-hidden"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-300/70 via-rosegold/70 to-violet-300/70" />
              <motion.span
                key={unit.value}
                initial={{ y: -6, opacity: 0.7 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="font-serif text-4xl sm:text-5xl font-bold text-burgundy tabular-nums"
              >
                {String(unit.value).padStart(2, "0")}
              </motion.span>
              <span className="mt-1.5 text-xs uppercase tracking-[0.2em] text-burgundy-soft font-medium">
                {unit.label}
              </span>
            </div>
          ))}
        </div>

        {/* Locked Gift Box */}
        <motion.div
          key={shakeKey}
          animate={
            shakeKey > 0
              ? { rotate: [0, -6, 6, -4, 4, 0], scale: [1, 1.03, 1] }
              : { y: [0, -5, 0] }
          }
          transition={
            shakeKey > 0
              ? { duration: 0.45 }
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
          className="mx-auto max-w-md"
        >
          <button
            type="button"
            onClick={handleLockedBoxTap}
            className="w-full glass-card rounded-3xl p-6 sm:p-7 text-center group cursor-pointer transition-all hover:shadow-xl hover:border-rosegold-deep/60 active:scale-[0.98]"
          >
            <div className="relative mx-auto w-20 h-20 mb-4 flex items-center justify-center">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-pink-200 via-rosegold/60 to-violet-200 blur-md opacity-70 group-hover:opacity-95 transition-opacity" />
              <div className="relative w-18 h-18 rounded-2xl bg-gradient-to-br from-pink-100 via-cream to-lavender border border-rosegold/50 flex items-center justify-center shadow-inner">
                {/* Ribbon cross */}
                <div className="absolute inset-y-0 w-3 bg-rosegold/35" />
                <div className="absolute inset-x-0 h-3 bg-rosegold/35" />
                <div className="relative z-10 w-10 h-10 rounded-full bg-white/95 border border-rosegold/50 flex items-center justify-center shadow-sm">
                  <Lock className="w-4 h-4 text-burgundy" />
                </div>
              </div>
            </div>

            <p className="font-handwritten text-2xl sm:text-[26px] leading-snug text-burgundy">
              {birthdayConfig.opening.lockedBoxText}
            </p>

            <AnimatePresence mode="wait">
              {activeHint ? (
                <motion.p
                  key={tapCount}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-3 text-xs sm:text-sm font-medium text-burgundy-soft bg-blush/65 rounded-full px-3.5 py-1 inline-block"
                >
                  {activeHint}
                </motion.p>
              ) : (
                <p className="mt-3 text-xs text-burgundy-soft/75">
                  Unlocks automatically at midnight IST ✨
                </p>
              )}
            </AnimatePresence>
          </button>
        </motion.div>
      </motion.div>
    </main>
  );
}
