"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RotateCcw, Eye, Gift } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface MysteryPhotoRevealProps {
  photos: PhotoManifestEntry[];
  revealed: boolean;
  onRevealComplete: () => void;
}

const TOTAL_TILES = 16;
const TILE_COLORS = [
  "from-pink-200 to-rose-200",
  "from-violet-200 to-pink-100",
  "from-rose-200 to-amber-100",
  "from-pink-100 to-violet-200",
];

export function MysteryPhotoReveal({
  photos,
  revealed,
  onRevealComplete,
}: MysteryPhotoRevealProps) {
  const targetPhotoUrl =
    photos.find((p) => p.imageUrl === birthdayConfig.mysteryPhoto.imageUrl)?.imageUrl ??
    birthdayConfig.mysteryPhoto.imageUrl ??
    photos[photos.length - 1]?.imageUrl ??
    "/images/photo5.jpeg";

  const [boxOpened, setBoxOpened] = useState(revealed);
  const [clearedTiles, setClearedTiles] = useState<number[]>(
    revealed ? Array.from({ length: TOTAL_TILES }, (_, i) => i) : []
  );
  const [isAutoRevealing, setIsAutoRevealing] = useState(false);
  const timersRef = useRef<number[]>([]);

  const isFullyRevealed = clearedTiles.length >= TOTAL_TILES;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  const finishReveal = () => {
    soundEngine.playCelebration();
    fireMiniConfetti(0.5, 0.55);
    onRevealComplete();
  };

  const handleOpenGiftBox = () => {
    soundEngine.playSparkle();
    fireMiniConfetti(0.5, 0.5);
    setBoxOpened(true);
  };

  const handleTileTap = (tileIdx: number) => {
    if (clearedTiles.includes(tileIdx) || isAutoRevealing) return;
    soundEngine.playPop();
    const next = [...clearedTiles, tileIdx];
    setClearedTiles(next);
    if (next.length >= TOTAL_TILES) {
      finishReveal();
    }
  };

  const handleGradualReveal = () => {
    if (isFullyRevealed || isAutoRevealing) return;
    setIsAutoRevealing(true);
    clearTimers();

    const remaining = Array.from({ length: TOTAL_TILES }, (_, i) => i).filter(
      (i) => !clearedTiles.includes(i)
    );
    const order = [...remaining].sort(() => Math.random() - 0.5);

    order.forEach((tileIdx, step) => {
      const id = window.setTimeout(() => {
        if (step % 3 === 0) soundEngine.playSparkle();
        setClearedTiles((prev) => (prev.includes(tileIdx) ? prev : [...prev, tileIdx]));

        if (step === order.length - 1) {
          setIsAutoRevealing(false);
          finishReveal();
        }
      }, step * 110);
      timersRef.current.push(id);
    });
  };

  const handleReplay = () => {
    clearTimers();
    setIsAutoRevealing(false);
    setClearedTiles([]);
    setBoxOpened(false);
    soundEngine.playFlip();
  };

  return (
    <SectionWrapper
      id="mystery-photo"
      chapter="Chapter 09 · Mystery Gift Photo"
      title={birthdayConfig.mysteryPhoto.title}
      subtitle="Open the mystery gift box, then uncover the hidden photograph tile by tile."
      completed={revealed || isFullyRevealed}
    >
      <div className="max-w-md mx-auto text-center">
        <AnimatePresence mode="wait">
          {!boxOpened ? (
            <motion.div
              key="gift-box"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              className="py-8 flex flex-col items-center"
            >
              <motion.button
                type="button"
                onClick={handleOpenGiftBox}
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Open mystery gift box to reveal photograph"
                className="relative w-44 h-44 rounded-3xl bg-gradient-to-br from-pink-200 via-cream to-violet-200 border-2 border-rosegold/70 shadow-xl flex flex-col items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
              >
                <div className="absolute inset-y-0 w-4 bg-rosegold/35 pointer-events-none" />
                <div className="absolute inset-x-0 h-4 bg-rosegold/35 pointer-events-none" />
                <div className="relative z-10 w-16 h-16 rounded-full bg-white/95 border border-rosegold/55 flex items-center justify-center shadow-sm mb-2">
                  <Gift className="w-8 h-8 text-burgundy" />
                </div>
                <span className="relative z-10 text-xs font-bold uppercase tracking-wider text-burgundy bg-white/85 px-3 py-1 rounded-full">
                  Open Gift Box
                </span>
              </motion.button>
              <p className="mt-4 text-xs text-burgundy-soft">
                A personal photo is wrapped inside ✨
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="photo-mosaic"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div className="relative aspect-[4/4.5] w-full rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-cream">
                <Image
                  src={targetPhotoUrl}
                  alt="Revealed mystery photograph"
                  fill
                  sizes="(max-width: 640px) 90vw, 440px"
                  className="object-cover object-top"
                />

                <div className="absolute inset-0 grid grid-cols-4 grid-rows-4">
                  {Array.from({ length: TOTAL_TILES }, (_, idx) => {
                    const isCleared = clearedTiles.includes(idx);
                    const gradient = TILE_COLORS[idx % TILE_COLORS.length];

                    return (
                      <AnimatePresence key={idx}>
                        {!isCleared && (
                          <motion.button
                            type="button"
                            onClick={() => handleTileTap(idx)}
                            aria-label={`Uncover mystery tile ${idx + 1}`}
                            initial={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.72, rotate: 8 }}
                            transition={{ duration: 0.35 }}
                            whileHover={{ scale: 0.96 }}
                            whileTap={{ scale: 0.9 }}
                            className={`w-full h-full bg-gradient-to-br ${gradient} border border-white/55 backdrop-blur-md flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy`}
                          >
                            <Sparkles className="w-4 h-4 text-burgundy/45" />
                          </motion.button>
                        )}
                      </AnimatePresence>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                {!isFullyRevealed ? (
                  <button
                    type="button"
                    disabled={isAutoRevealing}
                    onClick={handleGradualReveal}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-6 py-2.5 text-sm font-semibold text-white shadow-md cursor-pointer disabled:opacity-60"
                  >
                    <Eye className="w-4 h-4" />
                    <span>{isAutoRevealing ? "Revealing..." : "Reveal Gradually ✨"}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/50 px-5 py-2.5 text-sm font-semibold text-burgundy hover:bg-blush/60 cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{birthdayConfig.mysteryPhoto.replayLabel}</span>
                  </button>
                )}
              </div>

              <AnimatePresence>
                {isFullyRevealed && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 font-handwritten text-2xl sm:text-3xl text-burgundy"
                  >
                    {birthdayConfig.mysteryPhoto.revealCaption}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
