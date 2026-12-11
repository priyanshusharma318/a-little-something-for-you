"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, Sparkles, RotateCcw } from "lucide-react";
import { sixFiguresConfig } from "@/config/sixFiguresConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";

interface AchievementBadgeProps {
  revealed: boolean;
  onReveal: () => void;
}

export function AchievementBadge({ revealed, onReveal }: AchievementBadgeProps) {
  const [isRevealed, setIsRevealed] = useState(revealed);

  const handleReveal = () => {
    soundEngine.playCelebration();
    fireMiniConfetti(0.5, 0.5);
    setIsRevealed(true);
    onReveal();
  };

  return (
    <div className="text-center space-y-4">
      <AnimatePresence mode="wait">
        {!isRevealed ? (
          <motion.div
            key="badge-locked"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-lg mx-auto rounded-3xl bg-gradient-to-br from-amber-50/85 via-cream to-lavender/85 border border-amber-300/60 p-7 shadow-md"
          >
            <Award className="w-10 h-10 text-amber-600 mx-auto mb-3" />
            <h4 className="font-serif text-xl font-bold text-burgundy mb-2">
              A Keepsake Achievement Badge
            </h4>
            <p className="text-xs text-burgundy-soft mb-5">
              Tap below to reveal your motivational analyst badge.
            </p>
            <button
              type="button"
              onClick={handleReveal}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 via-rosegold-deep to-burgundy px-6 py-2.5 text-sm font-semibold text-white shadow-md cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Reveal Achievement Badge</span>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="badge-unlocked"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 210, damping: 18 }}
            className="max-w-lg mx-auto relative rounded-3xl bg-gradient-to-br from-[#fff9ec] via-[#f7ecff] to-[#fdebf3] border-2 border-amber-300/75 p-7 sm:p-8 shadow-xl overflow-hidden"
          >
            {/* Subtle animated golden-lavender glow */}
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.35, 0.7, 0.35] }}
              transition={{ duration: 3.4, repeat: Infinity }}
              className="pointer-events-none absolute -inset-4 bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.22),transparent_65%)]"
            />

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-200 via-amber-100 to-violet-200 border-2 border-amber-400/70 flex items-center justify-center shadow-lg mb-4">
                <Award className="w-8 h-8 text-burgundy" />
              </div>

              {/* Tiny decorative data bar sparkline */}
              <div aria-hidden="true" className="flex items-end gap-1 h-4 mb-3">
                {[35, 55, 48, 72, 85, 100].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className="w-1.5 rounded-t-sm bg-gradient-to-t from-violet-400 to-amber-400 opacity-85"
                  />
                ))}
              </div>

              <h4 className="font-serif text-xl sm:text-2xl font-bold tracking-wide text-burgundy">
                {sixFiguresConfig.badge.title}
              </h4>

              <p className="font-handwritten text-2xl text-burgundy-soft mt-1 mb-4">
                {sixFiguresConfig.badge.subtitle}
              </p>

              <p className="text-[11px] text-burgundy-soft/80 max-w-sm leading-relaxed mb-4">
                {sixFiguresConfig.badge.disclaimer}
              </p>

              <button
                type="button"
                onClick={() => setIsRevealed(false)}
                className="inline-flex items-center gap-1 text-xs text-burgundy-soft hover:text-burgundy cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Hide & replay
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
