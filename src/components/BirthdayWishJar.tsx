"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface BirthdayWishJarProps {
  seenIndices: number[];
  onPickWish: (index: number) => void;
  onResetJar: () => void;
}

const JAR_NOTES = [
  { x: 24, y: 58, rot: -18, color: "#f9a8d4" },
  { x: 52, y: 66, rot: 14, color: "#ddd6fe" },
  { x: 38, y: 46, rot: -8, color: "#fde68a" },
  { x: 64, y: 52, rot: 22, color: "#fbcfe8" },
  { x: 28, y: 74, rot: 9, color: "#f3d5c8" },
  { x: 48, y: 78, rot: -14, color: "#c4b5fd" },
  { x: 62, y: 72, rot: 16, color: "#fda4af" },
];

export function BirthdayWishJar({
  seenIndices,
  onPickWish,
  onResetJar,
}: BirthdayWishJarProps) {
  const wishes = birthdayConfig.wishJar.wishes;
  const [currentWishIndex, setCurrentWishIndex] = useState<number | null>(null);
  const [wiggleKey, setWiggleKey] = useState(0);

  const remainingIndices = wishes
    .map((_, idx) => idx)
    .filter((idx) => !seenIndices.includes(idx));

  const allSeen = remainingIndices.length === 0;

  const handleTapJar = () => {
    setWiggleKey((prev) => prev + 1);

    if (allSeen) {
      soundEngine.playCelebration();
      fireMiniConfetti(0.5, 0.5);
      return;
    }

    const randomPick =
      remainingIndices[Math.floor(Math.random() * remainingIndices.length)];
    setCurrentWishIndex(randomPick);
    onPickWish(randomPick);
    soundEngine.playSparkle();
    fireMiniConfetti(0.5, 0.55);
  };

  const handleRestartJar = () => {
    setCurrentWishIndex(null);
    onResetJar();
  };

  return (
    <SectionWrapper
      id="wish-jar"
      chapter="Chapter 07 · Jar of Good Vibes"
      title={birthdayConfig.wishJar.title}
      subtitle={birthdayConfig.wishJar.subtitle}
      completed={seenIndices.length >= wishes.length}
    >
      <div className="flex flex-col items-center text-center">
        {/* Progress Badge */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/45 px-4 py-1.5 text-xs sm:text-sm font-medium text-burgundy">
            Notes read: <strong className="tabular-nums">{seenIndices.length} / {wishes.length}</strong>
          </span>

          {seenIndices.length > 0 && (
            <button
              type="button"
              onClick={handleRestartJar}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/75 border border-rosegold/35 px-3 py-1.5 text-xs font-medium text-burgundy-soft hover:text-burgundy cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Refill jar
            </button>
          )}
        </div>

        {/* Interactive Animated Glass Jar */}
        <motion.button
          key={wiggleKey}
          type="button"
          onClick={handleTapJar}
          animate={
            wiggleKey > 0
              ? { rotate: [0, -6, 6, -4, 4, 0], scale: [1, 1.05, 1] }
              : { y: [0, -4, 0] }
          }
          transition={
            wiggleKey > 0
              ? { duration: 0.45 }
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Pull a birthday wish note from the glass jar"
          className="relative group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy rounded-3xl p-3"
        >
          <svg width="170" height="215" viewBox="0 0 170 215" fill="none" className="drop-shadow-lg">
            {/* Cork / Rose-gold Lid */}
            <rect x="52" y="10" width="66" height="18" rx="6" fill="#d9a59c" />
            <rect x="44" y="25" width="82" height="12" rx="6" fill="#e8c3bc" stroke="#c97d82" strokeWidth="1.5" />

            {/* Glass Body */}
            <path
              d="M46 37H124L136 58C140 66 142 75 142 86V178C142 193 130 204 115 204H55C40 204 28 193 28 178V86C28 75 30 66 34 58L46 37Z"
              fill="rgba(255, 255, 255, 0.58)"
              stroke="#c97d82"
              strokeWidth="2.2"
            />

            {/* Colourful Folded Notes Inside */}
            {JAR_NOTES.map((note, idx) => {
              const visible = idx < Math.max(2, Math.ceil((remainingIndices.length / wishes.length) * JAR_NOTES.length));
              if (!visible && allSeen) return null;
              return (
                <g
                  key={idx}
                  transform={`translate(${note.x * 1.4}, ${note.y * 1.9}) rotate(${note.rot})`}
                >
                  <rect
                    x="-16"
                    y="-10"
                    width="32"
                    height="20"
                    rx="4"
                    fill={note.color}
                    stroke="rgba(88,24,51,0.18)"
                    strokeWidth="1"
                  />
                  <line x1="-10" y1="0" x2="10" y2="0" stroke="rgba(88,24,51,0.22)" strokeWidth="1.2" />
                </g>
              );
            })}

            {/* Glass Highlight */}
            <path
              d="M44 74V176"
              stroke="white"
              strokeWidth="4"
              strokeLinecap="round"
              strokeOpacity="0.65"
            />
            <rect
              x="54"
              y="108"
              width="62"
              height="26"
              rx="13"
              fill="rgba(255, 251, 246, 0.85)"
              stroke="#e2a4a8"
              strokeWidth="1"
            />
            <text
              x="85"
              y="125"
              textAnchor="middle"
              fill="#581833"
              fontSize="11"
              fontWeight="600"
            >
              Tap Jar ✨
            </text>
          </svg>
        </motion.button>

        {/* Revealed Wish Card */}
        <div className="mt-5 w-full max-w-xl min-h-[120px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            {allSeen ? (
              <motion.div
                key="jar-complete"
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="w-full rounded-3xl bg-gradient-to-br from-pink-100/80 via-cream to-violet-100/80 border border-rosegold/55 p-6 shadow-sm"
              >
                <p className="font-handwritten text-2xl sm:text-3xl text-burgundy mb-2">
                  You read all {wishes.length} wishes from the jar! 🎉
                </p>
                {currentWishIndex !== null && (
                  <p className="text-sm text-burgundy-soft mb-4">
                    Last note: “{wishes[currentWishIndex]}”
                  </p>
                )}
                <button
                  type="button"
                  onClick={handleRestartJar}
                  className="inline-flex items-center gap-2 rounded-full bg-burgundy text-white px-5 py-2 text-xs font-semibold cursor-pointer hover:bg-burgundy-soft"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Shuffle & Read Again
                </button>
              </motion.div>
            ) : currentWishIndex !== null ? (
              <motion.div
                key={currentWishIndex}
                initial={{ opacity: 0, y: 18, rotate: -1.5, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="w-full rounded-3xl bg-white/90 border border-rosegold/50 p-6 shadow-md"
              >
                <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-rosegold-deep font-semibold mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Wish #{seenIndices.length}</span>
                </div>
                <p className="font-handwritten text-2xl sm:text-[28px] leading-snug text-burgundy">
                  “{wishes[currentWishIndex]}”
                </p>
              </motion.div>
            ) : (
              <p className="text-sm text-burgundy-soft">
                Tap the jar above to draw your first birthday wish ✨
              </p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </SectionWrapper>
  );
}
