"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface PhotoCurtainRevealProps {
  photos: PhotoManifestEntry[];
  opened: boolean;
  onOpen: () => void;
}

export function PhotoCurtainReveal({ photos, opened, onOpen }: PhotoCurtainRevealProps) {
  const [isOpen, setIsOpen] = useState(opened);
  const photo =
    photos.find((p) => p.imageUrl === birthdayConfig.curtain.photoUrl) ??
    photos[0];

  if (!photo) return null;

  const handleOpen = () => {
    soundEngine.playSparkle();
    fireMiniConfetti(0.5, 0.5);
    setIsOpen(true);
    onOpen();
  };

  const handleReplay = () => {
    soundEngine.playFlip();
    setIsOpen(false);
  };

  return (
    <SectionWrapper
      id="curtain"
      chapter="Chapter 06 · Curtain Reveal"
      title={birthdayConfig.curtain.title}
      subtitle={birthdayConfig.curtain.subtitle}
      completed={opened || isOpen}
    >
      <div className="max-w-lg mx-auto text-center">
        {/* Stage with Curtains */}
        <div className="relative aspect-[4/4.3] w-full rounded-3xl overflow-hidden border-2 border-rosegold/55 shadow-2xl bg-slate-950">
          {/* Subtle Warm Spotlight Behind Curtains */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(253,224,148,0.28),transparent_65%)] z-0"
          />

          {/* Revealed Personal Photo */}
          <div className="relative w-full h-full z-0">
            <Image
              src={photo.imageUrl}
              alt={photo.alt}
              fill
              sizes="(max-width: 640px) 92vw, 520px"
              className="object-cover object-top"
            />
          </div>

          {/* Left Velvet Curtain */}
          <motion.div
            initial={false}
            animate={{ x: isOpen ? "-94%" : "0%" }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 z-10 bg-gradient-to-r from-[#581833] via-[#7a2448] to-[#681c3c] border-r border-amber-200/30 shadow-2xl"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 12px, rgba(0,0,0,0.14) 24px)",
            }}
          />

          {/* Right Velvet Curtain */}
          <motion.div
            initial={false}
            animate={{ x: isOpen ? "94%" : "0%" }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 w-1/2 z-10 bg-gradient-to-l from-[#581833] via-[#7a2448] to-[#681c3c] border-l border-amber-200/30 shadow-2xl"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 12px, rgba(0,0,0,0.14) 24px)",
            }}
          />

          {/* Center Prompt Overlay When Closed */}
          <AnimatePresence>
            {!isOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 bg-black/15"
              >
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleOpen}
                  className="inline-flex items-center gap-2 rounded-full bg-cream text-burgundy px-7 py-3.5 text-sm sm:text-base font-bold shadow-2xl border border-amber-200 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-rosegold-deep" />
                  <span>{birthdayConfig.curtain.buttonText}</span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Birthday Message & Replay */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 space-y-4"
            >
              <p className="font-handwritten text-2xl sm:text-3xl text-burgundy leading-snug">
                “{birthdayConfig.curtain.message}”
              </p>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-5 py-2 text-xs font-semibold text-burgundy hover:bg-blush/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Close Curtains & Replay
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
