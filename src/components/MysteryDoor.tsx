"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Flower2, KeyRound } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface MysteryDoorProps {
  opened: boolean;
  onOpen: () => void;
}

export function MysteryDoor({ opened, onOpen }: MysteryDoorProps) {
  const [isOpen, setIsOpen] = useState(opened);

  const handleToggleDoor = () => {
    if (!isOpen) {
      soundEngine.playSparkle();
      fireMiniConfetti(0.5, 0.5);
      setIsOpen(true);
      onOpen();
    } else {
      soundEngine.playFlip();
      setIsOpen(false);
    }
  };

  return (
    <SectionWrapper
      id="door"
      chapter="Chapter 07 · Behind the Door"
      title={birthdayConfig.mysteryDoor.title}
      subtitle={birthdayConfig.mysteryDoor.prompt}
      completed={opened || isOpen}
    >
      <div className="flex flex-col items-center justify-center py-4">
        <div
          className="relative w-64 sm:w-72 h-88 sm:h-96 perspective-1000 cursor-pointer"
          onClick={handleToggleDoor}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleToggleDoor();
            }
          }}
          aria-label="Open the mystery door"
        >
          {/* Enchanted Doorway Frame & Garden Behind It */}
          <div className="absolute inset-0 rounded-t-[9rem] rounded-b-2xl border-4 border-rosegold/70 bg-gradient-to-b from-violet-950 via-burgundy to-rose-900 overflow-hidden shadow-2xl flex flex-col items-center justify-center p-6 text-center">
            {/* Glowing Stars & Flowers inside scene */}
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2.8, repeat: Infinity }}
              className="absolute top-8 left-10 text-amber-200"
            >
              <Sparkles className="w-4 h-4" />
            </motion.div>
            <motion.div
              animate={{ opacity: [0.3, 0.9, 0.3] }}
              transition={{ duration: 3.3, repeat: Infinity, delay: 0.6 }}
              className="absolute top-12 right-10 text-pink-200"
            >
              <Sparkles className="w-5 h-5" />
            </motion.div>

            {/* Blooming SVG flowers along the bottom of the doorway */}
            <AnimatePresence>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7 }}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div className="flex items-center gap-2 text-pink-200 mb-3">
                    <Flower2 className="w-5 h-5" />
                    <Sparkles className="w-5 h-5 text-amber-200" />
                    <Flower2 className="w-5 h-5" />
                  </div>

                  <p className="font-handwritten text-2xl sm:text-[26px] leading-snug text-cream drop-shadow">
                    “{birthdayConfig.mysteryDoor.revealMessage}”
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="absolute bottom-3 inset-x-0 flex justify-center gap-5 text-pink-300/80">
              <Flower2 className="w-5 h-5" />
              <Flower2 className="w-6 h-6 text-violet-200/80" />
              <Flower2 className="w-5 h-5" />
            </div>
          </div>

          {/* Swinging Door Leaf */}
          <motion.div
            animate={{ rotateY: isOpen ? -110 : 0 }}
            transition={{ duration: 0.9, type: "spring", stiffness: 120, damping: 18 }}
            style={{ transformOrigin: "left center" }}
            className="absolute inset-0 rounded-t-[9rem] rounded-b-2xl bg-gradient-to-b from-pink-100 via-cream to-rose-100 border-2 border-rosegold-deep/60 shadow-xl flex flex-col items-center justify-center backface-hidden"
          >
            {/* Decorative arch panel */}
            <div className="w-40 sm:w-44 h-56 rounded-t-[6rem] rounded-b-lg border border-rosegold/45 flex flex-col items-center justify-center p-4">
              <KeyRound className="w-6 h-6 text-rosegold-deep mb-3" />
              <span className="font-handwritten text-2xl text-burgundy text-center">
                {birthdayConfig.mysteryDoor.buttonHint}
              </span>
            </div>

            {/* Rose gold doorknob */}
            <div className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gradient-to-br from-amber-200 to-rosegold-deep border border-white shadow-md" />
          </motion.div>
        </div>

        <p className="mt-5 text-xs text-burgundy-soft">
          {isOpen ? "Tap again to close the door softly" : "Go on, peek inside ✨"}
        </p>
      </div>
    </SectionWrapper>
  );
}
