"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireCelebrationBurst } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface ConstellationWishesProps {
  litStarIds: number[];
  onLightStar: (id: number) => void;
}

const AMBIENT_DUST = [
  { x: 8, y: 15 },
  { x: 20, y: 78 },
  { x: 31, y: 42 },
  { x: 44, y: 12 },
  { x: 55, y: 86 },
  { x: 70, y: 18 },
  { x: 82, y: 74 },
  { x: 92, y: 24 },
  { x: 16, y: 64 },
  { x: 64, y: 40 },
];

export function ConstellationWishes({ litStarIds, onLightStar }: ConstellationWishesProps) {
  const stars = birthdayConfig.constellation.stars;
  const nightMessages = birthdayConfig.constellation.nightMessages;
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const selectedStar = stars[selectedIndex];
  const allLit = litStarIds.length >= stars.length;

  const handleSelectStar = (idx: number) => {
    setSelectedIndex(idx);
    soundEngine.playSparkle();
    const starId = stars[idx].id;
    if (!litStarIds.includes(starId) && litStarIds.length + 1 >= stars.length) {
      window.setTimeout(() => {
        soundEngine.playCelebration();
        fireCelebrationBurst();
      }, 220);
    }
    onLightStar(starId);
  };

  return (
    <SectionWrapper
      id="constellation"
      chapter="Chapter 12 · Sky Full of Wishes"
      title={birthdayConfig.constellation.title}
      subtitle={birthdayConfig.constellation.subtitle}
      completed={allLit}
    >
      <div className="space-y-6">
        {/* Scroll-Revealed Glowing Birthday Messages */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {nightMessages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="rounded-2xl bg-gradient-to-br from-[#24133a] to-[#361b4d] text-pink-100 border border-violet-300/30 px-4 py-3.5 text-center shadow-md"
            >
              <p className="font-handwritten text-xl leading-snug text-amber-100/95">
                “{msg}”
              </p>
            </motion.div>
          ))}
        </div>

        {/* Night Sky Canvas with 10 Clickable Stars */}
        <div
          className="relative w-full h-76 sm:h-96 rounded-3xl overflow-hidden border border-violet-300/35 shadow-2xl"
          style={{
            background:
              "radial-gradient(circle at 50% 25%, rgba(167, 139, 250, 0.26), transparent 55%), linear-gradient(160deg, #160c28 0%, #2b143b 52%, #190c24 100%)",
          }}
        >
          {AMBIENT_DUST.map((dot, idx) => (
            <motion.span
              key={idx}
              style={{ left: `${dot.x}%`, top: `${dot.y}%` }}
              animate={{ opacity: [0.2, 0.85, 0.2] }}
              transition={{ duration: 2.6 + (idx % 3), repeat: Infinity, delay: idx * 0.2 }}
              className="absolute w-1 h-1 rounded-full bg-pink-100/80 pointer-events-none"
            />
          ))}

          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {stars.slice(0, -1).map((star, idx) => {
              const next = stars[idx + 1];
              const bothLit =
                litStarIds.includes(star.id) && litStarIds.includes(next.id);
              return (
                <line
                  key={star.id}
                  x1={star.x}
                  y1={star.y}
                  x2={next.x}
                  y2={next.y}
                  stroke={bothLit ? "#fde68a" : "rgba(249, 168, 212, 0.28)"}
                  strokeWidth={bothLit ? "0.45" : "0.25"}
                  strokeDasharray={bothLit ? undefined : "1.2 1.2"}
                />
              );
            })}
          </svg>

          {stars.map((star, idx) => {
            const isLit = litStarIds.includes(star.id);
            const isSelected = idx === selectedIndex;
            const sizePx =
              star.size === "lg" ? "w-10 h-10" : star.size === "md" ? "w-8 h-8" : "w-7 h-7";

            return (
              <motion.button
                key={star.id}
                type="button"
                onClick={() => handleSelectStar(idx)}
                style={{ left: `${star.x}%`, top: `${star.y}%` }}
                aria-label={`${star.label}: ${star.wish}`}
                aria-pressed={isSelected}
                animate={{
                  scale: isSelected ? [1.15, 1.28, 1.15] : [1, 1.08, 1],
                }}
                transition={{ duration: 2.4, repeat: Infinity, delay: idx * 0.14 }}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.92 }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${sizePx} rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200`}
              >
                <span
                  className={`absolute inset-0 rounded-full blur-md transition-opacity ${
                    isSelected
                      ? "bg-amber-300/80 opacity-100"
                      : isLit
                      ? "bg-pink-300/65 opacity-85"
                      : "bg-violet-200/35 opacity-60"
                  }`}
                />
                <Star
                  className={`relative z-10 w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
                    isSelected
                      ? "text-amber-200"
                      : isLit
                      ? "text-pink-200"
                      : "text-white/85"
                  }`}
                  fill={isSelected || isLit ? "currentColor" : "rgba(255,255,255,0.25)"}
                />
              </motion.button>
            );
          })}

          <div className="absolute bottom-3 right-4 text-[11px] font-medium text-pink-100/80">
            Lit: {litStarIds.length} / {stars.length} stars
          </div>
        </div>

        {/* Closing Celebration Banner When All 10 Lit */}
        <AnimatePresence>
          {allLit && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl bg-gradient-to-r from-[#2e1747] via-[#4a1e5c] to-[#2e1747] border border-amber-200/40 p-4 text-center text-amber-100 shadow-md"
            >
              <p className="font-handwritten text-2xl">{birthdayConfig.constellation.closingMessage}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Accessible Wish Display & Star Stepper */}
        <div className="rounded-3xl bg-white/85 border border-rosegold/45 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedStar.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="space-y-1"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep">
                <Sparkles className="w-3.5 h-3.5" />
                {selectedStar.label}
              </span>
              <p className="font-handwritten text-2xl sm:text-[26px] text-burgundy leading-snug">
                “{selectedStar.wish}”
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous star wish"
              onClick={() =>
                handleSelectStar((selectedIndex - 1 + stars.length) % stars.length)
              }
              className="inline-flex items-center gap-1 rounded-full bg-blush/70 hover:bg-blush px-3.5 py-2 text-xs font-semibold text-burgundy cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>
            <button
              type="button"
              aria-label="Next star wish"
              onClick={() => handleSelectStar((selectedIndex + 1) % stars.length)}
              className="inline-flex items-center gap-1 rounded-full bg-burgundy hover:bg-burgundy-soft px-3.5 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </SectionWrapper>
  );
}
