"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Sparkles, FastForward, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface SecretLetterProps {
  read: boolean;
  onReadComplete: () => void;
}

export function SecretLetter({ read, onReadComplete }: SecretLetterProps) {
  const fullText = birthdayConfig.secretLetter.content;
  const [isOpen, setIsOpen] = useState(read);
  const [typedLength, setTypedLength] = useState(read ? fullText.length : 0);

  const isTypingDone = typedLength >= fullText.length;

  useEffect(() => {
    if (!isOpen || isTypingDone) return;

    const timer = window.setTimeout(() => {
      const next = typedLength + 1;
      setTypedLength(next);
      if (next % 5 === 0) {
        soundEngine.playTypeTick();
      }
      if (next >= fullText.length) {
        onReadComplete();
      }
    }, 22);

    return () => window.clearTimeout(timer);
  }, [isOpen, typedLength, isTypingDone, fullText.length, onReadComplete]);

  const handleOpenEnvelope = () => {
    if (isOpen) return;
    setIsOpen(true);
    soundEngine.playFlip();
  };

  const handleSkipTyping = () => {
    setTypedLength(fullText.length);
    onReadComplete();
  };

  const handleReplay = () => {
    soundEngine.playFlip();
    setTypedLength(0);
    setIsOpen(false);
  };

  return (
    <SectionWrapper
      id="letter"
      chapter="Chapter 18 · The Secret Letter"
      title={birthdayConfig.secretLetter.title}
      subtitle={birthdayConfig.secretLetter.prompt}
      completed={read || isTypingDone}
    >
      <div className="max-w-2xl mx-auto relative">
        {/* Warm ambient lighting behind the letter */}
        {isOpen && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_center,rgba(253,224,148,0.32),rgba(252,231,243,0.35),transparent_70%)] blur-2xl"
          />
        )}

        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.button
              key="closed-envelope"
              type="button"
              onClick={handleOpenEnvelope}
              whileHover={{ y: -4, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="relative w-full max-w-md mx-auto block cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy py-6"
            >
              <div className="relative h-60 rounded-2xl bg-gradient-to-br from-cream via-blush/70 to-rose-100 border-2 border-rosegold/55 shadow-xl overflow-hidden flex flex-col items-center justify-center p-6">
                <svg
                  viewBox="0 0 400 220"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <path
                    d="M0 0 L200 125 L400 0"
                    fill="rgba(252, 231, 243, 0.55)"
                    stroke="#c97d82"
                    strokeWidth="1.5"
                    strokeOpacity="0.45"
                  />
                  <path
                    d="M0 220 L165 110 M400 220 L235 110"
                    stroke="#c97d82"
                    strokeWidth="1.5"
                    strokeOpacity="0.35"
                  />
                </svg>

                <motion.div
                  animate={{ scale: [1, 1.07, 1] }}
                  transition={{ duration: 2.6, repeat: Infinity }}
                  className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-br from-burgundy to-rosegold-deep text-cream flex items-center justify-center shadow-lg border-2 border-rose-200/70"
                >
                  <Mail className="w-6 h-6" />
                </motion.div>

                <span className="relative z-10 mt-5 font-handwritten text-2xl text-burgundy">
                  {birthdayConfig.secretLetter.tapHint}
                </span>
              </div>
            </motion.button>
          ) : (
            <motion.div
              key="opened-letter"
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative rounded-3xl paper-texture border border-rosegold/55 shadow-2xl p-6 sm:p-10"
            >
              <div className="flex items-center justify-between gap-2 mb-6 pb-3 border-b border-rosegold/30">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-burgundy-soft font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
                  <span>For the Birthday Girl</span>
                </div>

                {!isTypingDone ? (
                  <button
                    type="button"
                    onClick={handleSkipTyping}
                    className="inline-flex items-center gap-1 rounded-full bg-blush/70 px-3 py-1 text-xs font-medium text-burgundy hover:bg-blush cursor-pointer"
                  >
                    <FastForward className="w-3 h-3" />
                    Read all
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-1 rounded-full bg-white/80 border border-rosegold/40 px-3 py-1 text-xs font-medium text-burgundy-soft hover:text-burgundy cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Fold envelope
                  </button>
                )}
              </div>

              <div className="font-handwritten text-2xl sm:text-[27px] leading-[1.48] text-burgundy whitespace-pre-wrap">
                {fullText.slice(0, typedLength)}
                {!isTypingDone && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="inline-block w-0.5 h-6 bg-burgundy align-middle ml-1"
                  />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
