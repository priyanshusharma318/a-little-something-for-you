"use client";

import { useState, MouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti, fireCelebrationBurst } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface PopBalloonsProps {
  poppedIds: number[];
  onPop: (id: number) => void;
  onResetBalloons: () => void;
}

const BALLOON_PALETTE = [
  { fill: "#f9a8d4", accent: "#fdf2f8" },
  { fill: "#c4b5fd", accent: "#f5f3ff" },
  { fill: "#e2a4a8", accent: "#fff1f2" },
  { fill: "#fda4af", accent: "#fff1f2" },
  { fill: "#ddd6fe", accent: "#faf5ff" },
  { fill: "#fbcfe8", accent: "#fdf2f8" },
  { fill: "#f3d5c8", accent: "#fffbf6" },
  { fill: "#f472b6", accent: "#fdf2f8" },
];

export function PopBalloons({ poppedIds, onPop, onResetBalloons }: PopBalloonsProps) {
  const [latestMessage, setLatestMessage] = useState<{ id: number; text: string } | null>(null);
  const messages = birthdayConfig.balloons.messages;
  const total = messages.length;
  const allPopped = poppedIds.length >= total;

  const handleBalloonClick = (id: number, e: MouseEvent<HTMLButtonElement>) => {
    if (poppedIds.includes(id)) return;

    const xRatio = e.clientX ? e.clientX / window.innerWidth : 0.5;
    const yRatio = e.clientY ? e.clientY / window.innerHeight : 0.5;

    soundEngine.playPop();
    fireMiniConfetti(xRatio, yRatio);
    setLatestMessage({ id, text: messages[id] });
    onPop(id);

    if (poppedIds.length + 1 >= total) {
      window.setTimeout(() => {
        soundEngine.playCelebration();
        fireCelebrationBurst();
      }, 260);
    }
  };

  return (
    <SectionWrapper
      id="balloons"
      chapter="Chapter 01 · Play"
      title={birthdayConfig.balloons.title}
      subtitle={birthdayConfig.balloons.subtitle}
      completed={allPopped}
    >
      {/* Counter & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-rosegold/40 px-4 py-1.5 text-sm font-medium text-burgundy">
          <span>Popped:</span>
          <span className="font-bold tabular-nums">
            {poppedIds.length} / {total}
          </span>
        </div>

        {poppedIds.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setLatestMessage(null);
              onResetBalloons();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-burgundy-soft hover:text-burgundy px-3 py-1.5 rounded-full bg-white/70 border border-rosegold/30 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Inflate again
          </button>
        )}
      </div>

      {/* Latest popped message banner */}
      <AnimatePresence mode="wait">
        {allPopped ? (
          <motion.div
            key="all-done"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-7 rounded-2xl bg-gradient-to-r from-pink-100 via-cream to-violet-100 border border-rosegold/50 p-5 text-center shadow-sm"
          >
            <p className="font-handwritten text-2xl sm:text-3xl text-burgundy">
              {birthdayConfig.balloons.completionMessage}
            </p>
          </motion.div>
        ) : latestMessage ? (
          <motion.div
            key={latestMessage.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            className="mb-7 rounded-2xl bg-white/85 border border-rosegold/45 px-5 py-4 flex items-center justify-center gap-2.5 text-center shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-rosegold-deep shrink-0" />
            <p className="font-handwritten text-2xl text-burgundy leading-snug">
              “{latestMessage.text}”
            </p>
          </motion.div>
        ) : (
          <div className="mb-7 rounded-2xl bg-white/55 border border-dashed border-rosegold/40 px-5 py-4 text-center text-sm text-burgundy-soft">
            Tap any floating balloon below to pop it and reveal its message ✨
          </div>
        )}
      </AnimatePresence>

      {/* 20 Interactive Balloons Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 sm:gap-5">
        {messages.map((msg, idx) => {
          const isPopped = poppedIds.includes(idx);
          const palette = BALLOON_PALETTE[idx % BALLOON_PALETTE.length];

          return (
            <div key={idx} className="min-h-[112px] sm:min-h-[126px] flex items-center justify-center">
              <AnimatePresence mode="wait">
                {!isPopped ? (
                  <motion.button
                    key="balloon"
                    type="button"
                    aria-label={`Pop balloon ${idx + 1}`}
                    onClick={(e) => handleBalloonClick(idx, e)}
                    animate={{
                      y: [0, idx % 2 === 0 ? -8 : -5, 0],
                      rotate: [idx % 2 === 0 ? -2 : 2, idx % 2 === 0 ? 2 : -2, idx % 2 === 0 ? -2 : 2],
                    }}
                    transition={{
                      duration: 2.8 + (idx % 4) * 0.45,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: (idx % 5) * 0.2,
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.85 }}
                    exit={{ scale: 1.4, opacity: 0, transition: { duration: 0.16 } }}
                    className="group relative flex flex-col items-center cursor-pointer focus:outline-none p-1 touch-manipulation"
                  >
                    <svg
                      width="58"
                      height="82"
                      viewBox="0 0 60 86"
                      fill="none"
                      className="drop-shadow-md transition-transform"
                    >
                      <ellipse cx="30" cy="30" rx="23" ry="27" fill={palette.fill} />
                      <ellipse
                        cx="22"
                        cy="20"
                        rx="6"
                        ry="9.5"
                        fill={palette.accent}
                        fillOpacity="0.65"
                      />
                      <path d="M27 56L33 56L30 61Z" fill={palette.fill} />
                      <path
                        d="M30 61C25 69 34 76 29 85"
                        stroke="#9f5870"
                        strokeWidth="1.3"
                        strokeOpacity="0.55"
                      />
                    </svg>
                    <span className="absolute top-5 text-[11px] font-bold text-burgundy/70 group-hover:text-burgundy">
                      {idx + 1}
                    </span>
                  </motion.button>
                ) : (
                  <motion.div
                    key="note"
                    initial={{ scale: 0.75, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    onClick={() => setLatestMessage({ id: idx, text: msg })}
                    className="w-full h-full rounded-2xl bg-white/80 border border-rosegold/35 p-2.5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-blush/50 transition-colors shadow-xs"
                    title="Tap to view message again"
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rosegold-deep mb-0.5">
                      #{idx + 1}
                    </span>
                    <p className="text-[11px] sm:text-xs text-burgundy leading-tight line-clamp-3 font-medium">
                      {msg}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}
