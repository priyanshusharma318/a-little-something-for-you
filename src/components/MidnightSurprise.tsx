"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { Cake, Sparkles, ArrowRight } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { fireCelebrationBurst } from "@/lib/celebration";
import { soundEngine } from "@/lib/audio";

interface MidnightSurpriseProps {
  onEnter: () => void;
}

const CELEBRATION_BALLOONS = [
  { left: "8%", color: "#f472b6", delay: 0, duration: 5.5 },
  { left: "22%", color: "#c4b5fd", delay: 0.4, duration: 6.2 },
  { left: "38%", color: "#f9a8d4", delay: 0.8, duration: 5.8 },
  { left: "58%", color: "#e2a4a8", delay: 0.2, duration: 6.0 },
  { left: "75%", color: "#ddd6fe", delay: 0.6, duration: 5.4 },
  { left: "90%", color: "#fda4af", delay: 1.0, duration: 6.4 },
];

export function MidnightSurprise({ onEnter }: MidnightSurpriseProps) {
  useEffect(() => {
    fireCelebrationBurst();
    const timer = window.setTimeout(() => {
      fireCelebrationBurst();
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  const handleStart = () => {
    soundEngine.startBgm();
    soundEngine.playCelebration();
    fireCelebrationBurst();
    onEnter();
  };

  return (
    <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-5 py-12 text-center overflow-hidden">
      {/* Balloons floating across the screen */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {CELEBRATION_BALLOONS.map((b, i) => (
          <motion.div
            key={i}
            style={{ left: b.left }}
            initial={{ y: "110vh", opacity: 0.9 }}
            animate={{
              y: "-25vh",
              x: [0, i % 2 === 0 ? 30 : -30, 0],
            }}
            transition={{
              duration: b.duration,
              delay: b.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="absolute bottom-0"
          >
            <svg width="58" height="86" viewBox="0 0 60 88" fill="none">
              <ellipse cx="30" cy="30" rx="22" ry="27" fill={b.color} />
              <ellipse cx="22" cy="20" rx="6" ry="9" fill="white" fillOpacity="0.45" />
              <path d="M27 56L33 56L30 61Z" fill={b.color} />
              <path d="M30 61C25 70 34 78 29 86" stroke="#c97d82" strokeWidth="1.3" />
            </svg>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, ease: "easeOut" }}
        className="glass-card rounded-[2rem] max-w-xl w-full p-8 sm:p-12 relative"
      >
        <motion.div
          animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.07, 1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
          className="mx-auto mb-6 w-20 h-20 rounded-full bg-gradient-to-br from-pink-200 via-cream to-violet-200 border border-rosegold/50 flex items-center justify-center shadow-lg"
        >
          <Cake className="w-9 h-9 text-burgundy" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-burgundy-soft font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
            <span>12 December 2026</span>
            <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-burgundy leading-tight mb-5">
            {birthdayConfig.midnight.headline}
          </h1>

          <p className="font-handwritten text-2xl sm:text-3xl text-burgundy-soft mb-9">
            {birthdayConfig.midnight.subtext}
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleStart}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-8 py-4 text-base sm:text-lg font-semibold text-white shadow-xl shadow-burgundy/20 cursor-pointer transition-all hover:shadow-2xl"
          >
            <span>{birthdayConfig.midnight.buttonText}</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </motion.div>
    </main>
  );
}
