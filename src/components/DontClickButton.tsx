"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface DontClickButtonProps {
  clickCount: number;
  onClicked: () => void;
}

export function DontClickButton({ clickCount, onClicked }: DontClickButtonProps) {
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [showSecondLine, setShowSecondLine] = useState(clickCount > 0);

  const handleClick = () => {
    soundEngine.playBoing();
    fireMiniConfetti(0.5, 0.55);
    setShakeTrigger((prev) => prev + 1);
    onClicked();
    window.setTimeout(() => {
      setShowSecondLine(true);
    }, 650);
  };

  const extra =
    clickCount > 1
      ? birthdayConfig.dontClick.extraMessages[
          (clickCount - 2) % birthdayConfig.dontClick.extraMessages.length
        ]
      : null;

  return (
    <SectionWrapper
      id="dont-click"
      chapter="Chapter 09 · Reverse Psychology"
      title="One Quick Warning 👀"
      subtitle="Seriously, please exercise self-control for five seconds."
      completed={clickCount > 0}
    >
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <motion.div
          key={shakeTrigger}
          animate={
            shakeTrigger > 0
              ? {
                  rotate: [0, -8, 8, -6, 6, -3, 3, 0],
                  scale: [1, 1.08, 0.96, 1.03, 1],
                }
              : {}
          }
          transition={{ duration: 0.5 }}
        >
          <motion.button
            type="button"
            onClick={handleClick}
            whileHover={{ scale: 1.04, rotate: [-1, 1, -1] }}
            whileTap={{ scale: 0.94 }}
            className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-rose-600 via-burgundy to-rose-700 px-8 py-4 text-base sm:text-lg font-bold text-white shadow-xl shadow-rose-500/25 border-2 border-rose-200/70 cursor-pointer"
          >
            <AlertTriangle className="w-5 h-5 text-amber-200" />
            <span>{birthdayConfig.dontClick.buttonText}</span>
          </motion.button>
        </motion.div>

        <AnimatePresence>
          {clickCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="mt-7 max-w-md w-full rounded-3xl bg-white/90 border border-rosegold/50 p-6 shadow-md"
            >
              <p className="font-serif text-xl sm:text-2xl font-bold text-burgundy">
                {birthdayConfig.dontClick.firstMessage}
              </p>

              {showSecondLine && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 font-handwritten text-2xl sm:text-3xl text-burgundy-soft"
                >
                  {birthdayConfig.dontClick.secondMessage}
                </motion.p>
              )}

              {extra && (
                <motion.p
                  key={clickCount}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 text-xs font-medium text-rosegold-deep bg-blush/60 rounded-full px-3 py-1 inline-block"
                >
                  {extra}
                </motion.p>
              )}

              {clickCount >= 5 && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 pt-3 border-t border-rosegold/30 text-xs sm:text-sm font-medium text-burgundy"
                >
                  {birthdayConfig.dontClick.bonusSecretMessage}
                </motion.p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
