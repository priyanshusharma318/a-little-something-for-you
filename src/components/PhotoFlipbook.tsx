"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface PhotoFlipbookProps {
  photos: PhotoManifestEntry[];
  visited: boolean;
  onVisit: () => void;
}

export function PhotoFlipbook({ photos, visited, onVisit }: PhotoFlipbookProps) {
  const albumPhotos = photos.filter((p) => p.category === "photo-album");
  const pages = albumPhotos.length > 0 ? albumPhotos : photos.slice(5, 10);

  const [pageIdx, setPageIdx] = useState(0); // 0 = cover, 1..pages.length = album pages
  const [direction, setDirection] = useState(1);
  const [fullscreenPhoto, setFullscreenPhoto] = useState<PhotoManifestEntry | null>(null);

  const totalPages = pages.length + 1;

  const turnTo = (next: number) => {
    if (next < 0 || next >= totalPages) return;
    setDirection(next > pageIdx ? 1 : -1);
    setPageIdx(next);
    soundEngine.playFlip();
    onVisit();
  };

  const currentPhoto = pageIdx > 0 ? pages[pageIdx - 1] : null;

  return (
    <SectionWrapper
      id="flipbook"
      chapter="Chapter 03 · Photo Album"
      title={birthdayConfig.flipbook.title}
      subtitle={birthdayConfig.flipbook.subtitle}
      completed={visited}
    >
      <div className="max-w-3xl mx-auto">
        <div className="relative rounded-[1.75rem] paper-texture border-2 border-rosegold/55 shadow-2xl p-4 sm:p-8 min-h-[430px] flex items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            {pageIdx === 0 ? (
              <motion.div
                key="album-cover"
                custom={direction}
                initial={{ opacity: 0, rotateY: direction > 0 ? -18 : 18 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: direction > 0 ? 18 : -18 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="w-full max-w-md rounded-2xl bg-gradient-to-br from-burgundy via-burgundy-soft to-rosegold-deep text-cream p-9 sm:p-11 text-center shadow-xl border border-amber-200/40"
              >
                <BookOpen className="w-10 h-10 mx-auto mb-4 text-amber-200" />
                <p className="text-xs uppercase tracking-[0.25em] text-pink-200/90 mb-2">
                  Digital Keepsake Album
                </p>
                <h3 className="font-serif text-3xl font-bold mb-2">
                  {birthdayConfig.flipbook.coverTitle}
                </h3>
                <p className="font-handwritten text-2xl text-pink-100 mb-6">
                  {birthdayConfig.flipbook.coverSubtitle}
                </p>
                <button
                  type="button"
                  onClick={() => turnTo(1)}
                  className="inline-flex items-center gap-2 rounded-full bg-cream text-burgundy px-6 py-2.5 text-sm font-semibold shadow-md hover:bg-blush cursor-pointer transition-colors"
                >
                  <span>Open First Page</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </motion.div>
            ) : (
              currentPhoto && (
                <motion.div
                  key={`album-page-${currentPhoto.id}`}
                  custom={direction}
                  initial={{
                    opacity: 0,
                    rotateY: direction > 0 ? 22 : -22,
                    x: direction > 0 ? 45 : -45,
                  }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  exit={{
                    opacity: 0,
                    rotateY: direction > 0 ? -22 : 22,
                    x: direction > 0 ? -45 : 45,
                  }}
                  transition={{ duration: 0.42, ease: "easeOut" }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -50 && pageIdx < totalPages - 1) turnTo(pageIdx + 1);
                    else if (info.offset.x > 50 && pageIdx > 0) turnTo(pageIdx - 1);
                  }}
                  className="w-full max-w-lg rounded-2xl bg-white p-4 sm:p-5 shadow-lg border border-rosegold/35 cursor-grab active:cursor-grabbing"
                >
                  <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-sm bg-cream border border-rosegold/20 group">
                    <Image
                      src={currentPhoto.imageUrl}
                      alt={currentPhoto.alt}
                      fill
                      sizes="(max-width: 768px) 90vw, 520px"
                      className="object-cover object-top pointer-events-none"
                    />
                    <button
                      type="button"
                      onClick={() => setFullscreenPhoto(currentPhoto)}
                      aria-label="View page photo full-screen"
                      className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 text-burgundy px-3 py-1.5 text-xs font-semibold shadow-sm hover:bg-blush cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Full screen</span>
                    </button>
                  </div>

                  {currentPhoto.caption && (
                    <p className="mt-4 font-handwritten text-2xl sm:text-[26px] text-burgundy text-center leading-tight">
                      {currentPhoto.caption}
                    </p>
                  )}
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>

        {/* Page Controls & Dots */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={pageIdx === 0}
            onClick={() => turnTo(pageIdx - 1)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-burgundy disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-blush/60"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev Page
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }, (_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={idx === 0 ? "Album cover" : `Album page ${idx}`}
                onClick={() => turnTo(idx)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === pageIdx ? "w-7 bg-burgundy" : "w-2.5 bg-rosegold/45 hover:bg-rosegold-deep"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={pageIdx >= totalPages - 1}
            onClick={() => turnTo(pageIdx + 1)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold text-burgundy disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:bg-blush/60"
          >
            Next Page
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Fullscreen Viewer for Album */}
      <AnimatePresence>
        {fullscreenPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreenPhoto(null)}
            className="fixed inset-0 z-50 bg-slate-950/92 backdrop-blur-md flex flex-col items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setFullscreenPhoto(null)}
              aria-label="Close full-screen photo"
              className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <X className="w-4 h-4" />
              Close
            </button>
            <div
              className="relative w-full max-w-4xl h-[75vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={fullscreenPhoto.imageUrl}
                alt={fullscreenPhoto.alt}
                fill
                sizes="95vw"
                className="object-contain"
              />
            </div>
            {fullscreenPhoto.caption && (
              <p className="mt-3 font-handwritten text-2xl text-white">
                {fullscreenPhoto.caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
