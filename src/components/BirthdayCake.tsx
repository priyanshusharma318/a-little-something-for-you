"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Flame } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { launchFireworks, fireCelebrationBurst } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface BirthdayCakeProps {
  wished: boolean;
  onWishMade: () => void;
}

export function BirthdayCake({ wished, onWishMade }: BirthdayCakeProps) {
  const [candlesLit, setCandlesLit] = useState(!wished);
  const [showSmoke, setShowSmoke] = useState(false);

  const handleMakeWish = () => {
    if (!candlesLit) return;
    soundEngine.playCandleBlow();
    setCandlesLit(false);
    setShowSmoke(true);
    onWishMade();

    window.setTimeout(() => {
      soundEngine.playCelebration();
      fireCelebrationBurst();
      launchFireworks(3600);
    }, 320);

    window.setTimeout(() => setShowSmoke(false), 2000);
  };

  const handleRelight = () => {
    soundEngine.playSparkle();
    setCandlesLit(true);
  };

  return (
    <SectionWrapper
      id="cake"
      chapter="Chapter 02 · Make a Wish"
      title={birthdayConfig.cake.title}
      subtitle={birthdayConfig.cake.subtitle}
      completed={wished}
    >
      <div className="flex flex-col items-center justify-center py-4">
        {/* Interactive Illustrated Cake */}
        <div className="relative w-72 sm:w-80 pt-14 pb-4 flex flex-col items-center select-none">
          {/* Candles Row */}
          <div className="relative z-20 flex items-end justify-center gap-8 sm:gap-10 -mb-2">
            {[0, 1, 2].map((candleIdx) => (
              <div key={candleIdx} className="relative flex flex-col items-center">
                {/* Flame */}
                <AnimatePresence>
                  {candlesLit && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{
                        scale: [1, 1.12, 0.96, 1.08, 1],
                        y: [0, -2, 0, -1, 0],
                        opacity: 1,
                      }}
                      exit={{ scale: 0, opacity: 0, y: -8 }}
                      transition={{
                        duration: 0.9 + candleIdx * 0.15,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="relative mb-1 flex items-center justify-center"
                    >
                      <div className="absolute -inset-4 rounded-full bg-amber-300/45 blur-md" />
                      <div className="w-4 h-6 rounded-full bg-gradient-to-t from-amber-500 via-amber-300 to-yellow-100 shadow-lg shadow-amber-400/60" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Blown-out smoke wisp */}
                <AnimatePresence>
                  {showSmoke && (
                    <motion.div
                      initial={{ opacity: 0.7, y: 0, scale: 0.6 }}
                      animate={{ opacity: 0, y: -34, scale: 1.5 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.4, ease: "easeOut" }}
                      className="absolute -top-6 w-3 h-7 rounded-full bg-stone-300/60 blur-[3px]"
                    />
                  )}
                </AnimatePresence>

                {/* Wick */}
                <div className="w-0.5 h-2.5 bg-burgundy/70 rounded-full" />

                {/* Candle Body */}
                <div
                  className={`w-3.5 h-14 rounded-t-md shadow-inner border border-white/60 ${
                    candleIdx === 0
                      ? "bg-gradient-to-b from-pink-200 to-pink-300"
                      : candleIdx === 1
                      ? "bg-gradient-to-b from-violet-200 to-violet-300"
                      : "bg-gradient-to-b from-rose-200 to-rosegold"
                  }`}
                />
              </div>
            ))}
          </div>

          {/* Top Cake Tier */}
          <div className="relative z-10 w-48 sm:w-52 h-16 rounded-t-3xl bg-gradient-to-b from-pink-100 to-pink-200 border border-white/80 shadow-md overflow-hidden">
            {/* Cream Frosting Drips */}
            <div className="absolute inset-x-0 top-0 h-5 bg-cream rounded-t-3xl" />
            <div className="absolute top-4 left-4 w-5 h-5 rounded-full bg-cream" />
            <div className="absolute top-4 left-12 w-6 h-7 rounded-full bg-cream" />
            <div className="absolute top-4 left-24 w-5 h-5 rounded-full bg-cream" />
            <div className="absolute top-4 right-10 w-6 h-6 rounded-full bg-cream" />
            <div className="absolute top-4 right-3 w-4 h-4 rounded-full bg-cream" />
            {/* Sprinkles */}
            <span className="absolute top-2.5 left-8 w-2 h-1 rounded-full bg-rosegold-deep rotate-12" />
            <span className="absolute top-2 left-20 w-2 h-1 rounded-full bg-violet-400 -rotate-12" />
            <span className="absolute top-3 right-14 w-2 h-1 rounded-full bg-pink-400 rotate-45" />
          </div>

          {/* Bottom Cake Tier */}
          <div className="relative w-64 sm:w-72 h-24 rounded-t-2xl rounded-b-xl bg-gradient-to-b from-rose-100 via-pink-100 to-rosegold/55 border border-white/80 shadow-lg overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-5 bg-lavender/85" />
            <div className="absolute top-4 left-5 w-6 h-5 rounded-full bg-lavender/85" />
            <div className="absolute top-4 left-16 w-7 h-7 rounded-full bg-lavender/85" />
            <div className="absolute top-4 left-32 w-6 h-5 rounded-full bg-lavender/85" />
            <div className="absolute top-4 right-16 w-7 h-6 rounded-full bg-lavender/85" />
            <div className="absolute top-4 right-5 w-6 h-5 rounded-full bg-lavender/85" />
            <div className="absolute inset-x-0 bottom-3 flex justify-around px-6 opacity-70">
              {[...Array(7)].map((_, i) => (
                <span key={i} className="w-2.5 h-2.5 rounded-full bg-cream border border-rosegold/40" />
              ))}
            </div>
          </div>

          {/* Cake Stand */}
          <div className="w-72 sm:w-80 h-4 rounded-full bg-gradient-to-r from-rosegold/40 via-cream to-rosegold/40 border border-rosegold/50 shadow-md" />
          <div className="w-20 h-4 bg-gradient-to-b from-rosegold/50 to-rosegold/30" />
          <div className="w-36 h-3 rounded-full bg-rosegold/45 shadow-sm" />
        </div>

        {/* Action Button */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {candlesLit ? (
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleMakeWish}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-burgundy/20 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{birthdayConfig.cake.buttonLabel}</span>
            </motion.button>
          ) : (
            <button
              type="button"
              onClick={handleRelight}
              className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/45 px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-blush/60 cursor-pointer transition-colors"
            >
              <Flame className="w-4 h-4 text-amber-500" />
              <span>{birthdayConfig.cake.relightLabel}</span>
            </button>
          )}
        </div>

        {/* Wish Message */}
        <AnimatePresence>
          {(wished || !candlesLit) && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-7 max-w-xl rounded-2xl bg-gradient-to-br from-white/90 via-blush/50 to-lavender/50 border border-rosegold/45 p-6 text-center shadow-sm"
            >
              <p className="font-handwritten text-2xl sm:text-[28px] leading-snug text-burgundy">
                “{birthdayConfig.cake.wishMessage}”
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
