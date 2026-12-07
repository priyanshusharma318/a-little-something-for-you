"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { birthdayConfig, MemoryItem } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface MemoryCornerProps {
  viewedIds: number[];
  onViewMemory: (id: number) => void;
}

const TAPE_CLASSES: Record<MemoryItem["tapeColor"], string> = {
  pink: "bg-pink-200/80",
  lavender: "bg-violet-200/80",
  rosegold: "bg-rose-200/80",
  cream: "bg-amber-100/85",
};

export function MemoryCorner({ viewedIds, onViewMemory }: MemoryCornerProps) {
  const items = birthdayConfig.memories.items;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const openModal = (index: number) => {
    soundEngine.playFlip();
    setActiveIndex(index);
    onViewMemory(items[index].id);
  };

  const closeModal = () => {
    setActiveIndex(null);
  };

  const goPrev = () => {
    if (activeIndex === null) return;
    soundEngine.playFlip();
    const nextIdx = (activeIndex - 1 + items.length) % items.length;
    setActiveIndex(nextIdx);
    onViewMemory(items[nextIdx].id);
  };

  const goNext = () => {
    if (activeIndex === null) return;
    soundEngine.playFlip();
    const nextIdx = (activeIndex + 1) % items.length;
    setActiveIndex(nextIdx);
    onViewMemory(items[nextIdx].id);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") {
        soundEngine.playFlip();
        setActiveIndex((prev) => {
          if (prev === null) return null;
          const nextIdx = (prev - 1 + items.length) % items.length;
          onViewMemory(items[nextIdx].id);
          return nextIdx;
        });
      }
      if (e.key === "ArrowRight") {
        soundEngine.playFlip();
        setActiveIndex((prev) => {
          if (prev === null) return null;
          const nextIdx = (prev + 1) % items.length;
          onViewMemory(items[nextIdx].id);
          return nextIdx;
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, items, onViewMemory]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <SectionWrapper
      id="memories"
      chapter="Chapter 05 · Scrapbook"
      title={birthdayConfig.memories.title}
      subtitle={birthdayConfig.memories.subtitle}
      completed={viewedIds.length >= 1}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 pt-3">
        {items.map((item, idx) => {
          const hasImage = Boolean(item.imageUrl) && !failedImages[item.id];

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => openModal(idx)}
              animate={{ y: [0, idx % 2 === 0 ? -6 : 6, 0] }}
              transition={{
                duration: 4.5 + idx * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              whileHover={{ scale: 1.04, rotate: 0, zIndex: 10 }}
              whileTap={{ scale: 0.98 }}
              style={{ rotate: `${item.tilt}deg` }}
              className="relative bg-white p-3.5 pb-6 rounded-sm shadow-lg border border-stone-200/80 text-left cursor-pointer focus:outline-none group"
            >
              {/* Washi Tape */}
              <span
                className={`absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-6 ${TAPE_CLASSES[item.tapeColor]} opacity-90 shadow-xs rotate-[-2deg] z-10`}
              />

              {/* Photo or Placeholder */}
              <div
                className={`aspect-[4/4.3] w-full overflow-hidden bg-gradient-to-br from-blush/60 via-cream to-lavender/65 border border-rosegold/25 flex flex-col items-center justify-center text-center relative ${
                  hasImage ? "p-0" : "p-4"
                }`}
              >
                {hasImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl!}
                    alt={item.caption}
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                    }
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <>
                    <div className="w-12 h-12 rounded-full bg-white/85 border border-rosegold/40 flex items-center justify-center mb-3 shadow-xs group-hover:scale-110 transition-transform">
                      <Camera className="w-5 h-5 text-burgundy-soft" />
                    </div>
                    <p className="text-xs font-medium text-burgundy-soft leading-relaxed">
                      Photo Placeholder #{item.id}
                    </p>
                    <span className="mt-1.5 text-[11px] text-burgundy-soft/70">
                      Tap to enlarge
                    </span>
                  </>
                )}
              </div>

              <p className="mt-3 font-handwritten text-xl text-burgundy text-center leading-tight">
                {item.caption}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-burgundy/45 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 10 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full bg-white p-5 pb-6 rounded-lg shadow-2xl border border-rosegold/40"
            >
              <button
                type="button"
                aria-label="Close photo preview"
                onClick={closeModal}
                className="absolute -top-3.5 -right-3.5 w-9 h-9 rounded-full bg-burgundy text-white flex items-center justify-center shadow-md cursor-pointer hover:bg-burgundy-soft z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {Boolean(activeItem.imageUrl) && !failedImages[activeItem.id] ? (
                <div className="w-full max-h-[62vh] bg-cream border border-rosegold/30 flex items-center justify-center rounded-xs overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeItem.imageUrl!}
                    alt={activeItem.caption}
                    className="w-full max-h-[62vh] object-contain"
                  />
                </div>
              ) : (
                <div className="aspect-[4/4] w-full bg-gradient-to-br from-blush via-cream to-lavender border border-rosegold/30 flex flex-col items-center justify-center p-6 text-center rounded-xs overflow-hidden">
                  <Sparkles className="w-7 h-7 text-rosegold-deep mb-3" />
                  <p className="font-serif text-xl font-semibold text-burgundy mb-2">
                    Future Memory Frame #{activeItem.id}
                  </p>
                  <p className="text-sm text-burgundy-soft leading-relaxed max-w-xs">
                    {activeItem.note}
                  </p>
                </div>
              )}

              <p className="mt-4 font-handwritten text-2xl text-burgundy text-center leading-tight">
                {activeItem.caption}
              </p>
              {activeItem.note && (
                <p className="mt-1 text-xs text-burgundy-soft text-center">
                  {activeItem.note}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={goPrev}
                  className="inline-flex items-center gap-1 rounded-full bg-blush/70 px-3.5 py-1.5 text-xs font-semibold text-burgundy cursor-pointer hover:bg-blush"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>
                <span className="text-xs text-burgundy-soft">
                  {(activeIndex ?? 0) + 1} / {items.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1 rounded-full bg-blush/70 px-3.5 py-1.5 text-xs font-semibold text-burgundy cursor-pointer hover:bg-blush"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
