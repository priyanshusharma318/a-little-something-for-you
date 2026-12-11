"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Maximize2, Images } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface MemoryCornerProps {
  photos: PhotoManifestEntry[];
  viewedIds: number[];
  onViewMemory: (id: number) => void;
}

const TAPE_CLASSES: Record<NonNullable<PhotoManifestEntry["tapeColor"]>, string> = {
  pink: "bg-pink-200/85",
  lavender: "bg-violet-200/85",
  rosegold: "bg-rose-200/85",
  cream: "bg-amber-100/90",
};

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 110 : -110,
    opacity: 0,
    scale: 0.96,
  }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir: number) => ({
    x: dir > 0 ? -110 : 110,
    opacity: 0,
    scale: 0.96,
  }),
};

export function MemoryCorner({ photos, viewedIds, onViewMemory }: MemoryCornerProps) {
  const wallPhotos = photos.filter((p) => p.category === "memory-wall");
  const items = wallPhotos.length > 0 ? wallPhotos : photos.slice(0, 5);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);

  const openModal = (index: number) => {
    soundEngine.playFlip();
    setDirection(0);
    setActiveIndex(index);
    onViewMemory(items[index].id);
  };

  const closeModal = () => setActiveIndex(null);

  const goPrev = () => {
    if (activeIndex === null) return;
    setDirection(-1);
    soundEngine.playFlip();
    const nextIdx = (activeIndex - 1 + items.length) % items.length;
    setActiveIndex(nextIdx);
    onViewMemory(items[nextIdx].id);
  };

  const goNext = () => {
    if (activeIndex === null) return;
    setDirection(1);
    soundEngine.playFlip();
    const nextIdx = (activeIndex + 1) % items.length;
    setActiveIndex(nextIdx);
    onViewMemory(items[nextIdx].id);
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowLeft") {
        setDirection(-1);
        soundEngine.playFlip();
        setActiveIndex((prev) => {
          if (prev === null) return null;
          const nextIdx = (prev - 1 + items.length) % items.length;
          onViewMemory(items[nextIdx].id);
          return nextIdx;
        });
      }
      if (e.key === "ArrowRight") {
        setDirection(1);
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
      chapter="Chapter 02 · Memory Wall"
      title={birthdayConfig.memories.title}
      subtitle={birthdayConfig.memories.introText}
      completed={viewedIds.length >= 1}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
        <p className="font-serif italic text-base sm:text-lg text-burgundy-soft">
          “{birthdayConfig.memories.supportingText}”
        </p>

        <span className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/40 px-3.5 py-1.5 text-xs font-medium text-burgundy">
          <Images className="w-3.5 h-3.5 text-rosegold-deep" />
          <span>{items.length} Polaroids · Tap to enlarge</span>
        </span>
      </div>

      {/* Varied Card Size Polaroid Memory Wall */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 sm:gap-7 items-center pt-2">
        {items.map((item, idx) => {
          const spanClass =
            item.cardSize === "wide"
              ? "lg:col-span-3"
              : item.cardSize === "tall"
              ? "lg:col-span-2"
              : "lg:col-span-2";

          const aspectClass =
            item.cardSize === "wide"
              ? "aspect-[4/3.2]"
              : item.cardSize === "tall"
              ? "aspect-[3/3.7]"
              : "aspect-[4/4.2]";

          const tape = item.tapeColor ?? "pink";
          const tilt = item.tilt ?? (idx % 2 === 0 ? -2.5 : 2.5);

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => openModal(idx)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              whileHover={{ scale: 1.03, rotate: 0, zIndex: 10 }}
              whileTap={{ scale: 0.98 }}
              style={{ rotate: `${tilt}deg` }}
              aria-label={item.caption ? `View photo: ${item.caption}` : item.alt}
              className={`${spanClass} relative bg-white p-3 sm:p-4 pb-6 rounded-sm shadow-lg border border-stone-200/80 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy group`}
            >
              <span
                aria-hidden="true"
                className={`absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 ${TAPE_CLASSES[tape]} opacity-90 shadow-xs rotate-[-2deg] z-10`}
              />

              <div
                className={`${aspectClass} w-full overflow-hidden bg-cream border border-rosegold/25 relative`}
              >
                <Image
                  src={item.imageUrl}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 33vw"
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs text-burgundy flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                  <Maximize2 className="w-4 h-4" />
                </span>
              </div>

              {item.caption && (
                <p className="mt-3 font-handwritten text-xl sm:text-2xl text-burgundy text-center leading-tight">
                  {item.caption}
                </p>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Full-Screen Photo Viewer */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen photo viewer"
            className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none"
          >
            <div
              className="flex items-center justify-between text-white/90 max-w-5xl w-full mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="text-xs sm:text-sm font-medium tracking-wider uppercase text-pink-200">
                {(activeIndex ?? 0) + 1} / {items.length}
              </span>

              <button
                type="button"
                aria-label="Close full-screen viewer"
                onClick={closeModal}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Close</span>
              </button>
            </div>

            <div
              className="relative flex-1 flex items-center justify-center max-w-5xl w-full mx-auto my-3 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Previous photograph"
                onClick={goPrev}
                className="hidden sm:flex absolute left-2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <AnimatePresence custom={direction} mode="wait">
                <motion.div
                  key={activeItem.id}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -55) goNext();
                    else if (info.offset.x > 55) goPrev();
                  }}
                  className="relative w-full h-[66vh] sm:h-[72vh] flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y"
                >
                  <Image
                    src={activeItem.imageUrl}
                    alt={activeItem.alt}
                    fill
                    sizes="95vw"
                    className="object-contain pointer-events-none"
                    priority
                  />
                </motion.div>
              </AnimatePresence>

              <button
                type="button"
                aria-label="Next photograph"
                onClick={goNext}
                className="hidden sm:flex absolute right-2 z-20 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 text-white items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <div
              className="max-w-3xl w-full mx-auto text-center space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              {activeItem.caption && (
                <p className="font-handwritten text-2xl sm:text-3xl text-white">
                  {activeItem.caption}
                </p>
              )}

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={goPrev}
                  className="sm:hidden inline-flex items-center gap-1 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>

                <div className="flex items-center gap-1.5">
                  {items.map((thumb, tIdx) => (
                    <button
                      key={thumb.id}
                      type="button"
                      aria-label={`View photo ${tIdx + 1}`}
                      onClick={() => {
                        setDirection(tIdx > (activeIndex ?? 0) ? 1 : -1);
                        soundEngine.playFlip();
                        setActiveIndex(tIdx);
                        onViewMemory(thumb.id);
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        tIdx === activeIndex ? "w-6 bg-pink-300" : "w-2 bg-white/35"
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  className="sm:hidden inline-flex items-center gap-1 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
