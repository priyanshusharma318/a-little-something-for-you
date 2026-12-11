"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Sparkles, RotateCcw, BookmarkCheck } from "lucide-react";
import { sixFiguresConfig } from "@/config/sixFiguresConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";

interface FutureSelfLetterProps {
  opened: boolean;
  onOpen: () => void;
}

export function FutureSelfLetter({ opened, onOpen }: FutureSelfLetterProps) {
  const [isOpen, setIsOpen] = useState(opened);

  const handleOpen = () => {
    soundEngine.playFlip();
    if (!opened) {
      fireMiniConfetti(0.5, 0.55);
    }
    setIsOpen(true);
    onOpen();
  };

  const handleReplay = () => {
    soundEngine.playFlip();
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep">
          <Mail className="w-3.5 h-3.5" />
          Letter to Her Future Self
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mt-1">
          {sixFiguresConfig.futureLetter.title}
        </h3>
        <p className="text-sm text-burgundy-soft mt-1">
          {sixFiguresConfig.futureLetter.subtitle}
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.button
              key="future-sealed"
              type="button"
              onClick={handleOpen}
              whileHover={{ y: -4, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full max-w-md mx-auto block rounded-3xl bg-gradient-to-br from-lavender via-cream to-blush border-2 border-rosegold/55 p-8 shadow-lg text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
            >
              <div className="mx-auto w-14 h-14 rounded-full bg-gradient-to-br from-burgundy to-violet-700 text-white flex items-center justify-center shadow-md mb-4 border-2 border-amber-200/70">
                <Mail className="w-6 h-6" />
              </div>
              <p className="font-handwritten text-2xl text-burgundy mb-1">
                {sixFiguresConfig.futureLetter.title}
              </p>
              <span className="text-xs font-medium text-rosegold-deep">
                {opened ? "Saved · Tap to revisit ✨" : "Tap to unseal envelope"}
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="future-unfolded"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="rounded-3xl paper-texture border border-rosegold/55 p-6 sm:p-9 shadow-xl"
            >
              <div className="flex items-center justify-between gap-2 pb-3 mb-5 border-b border-rosegold/25">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <BookmarkCheck className="w-4 h-4" />
                  Saved for whenever you want to revisit
                </span>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 rounded-full bg-white/85 border border-rosegold/40 px-3 py-1 text-xs font-medium text-burgundy-soft hover:text-burgundy cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Fold & replay
                </button>
              </div>

              <div className="font-handwritten text-2xl sm:text-[26px] leading-relaxed text-burgundy whitespace-pre-line">
                {sixFiguresConfig.futureLetter.content}
              </div>

              <div className="mt-5 flex justify-end text-rosegold-deep">
                <Sparkles className="w-4 h-4" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
