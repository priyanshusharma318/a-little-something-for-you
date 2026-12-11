"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Grid, RotateCcw, X, Sparkles } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface PhotoMosaicProps {
  photos: PhotoManifestEntry[];
  revealed: boolean;
  onComplete: () => void;
}

export function PhotoMosaic({ photos, revealed, onComplete }: PhotoMosaicProps) {
  const [visibleCount, setVisibleCount] = useState(revealed ? photos.length : 0);
  const [animating, setAnimating] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoManifestEntry | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const startMosaic = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    setVisibleCount(0);
    setAnimating(true);
    soundEngine.playSparkle();

    let count = 0;
    timerRef.current = window.setInterval(() => {
      count += 1;
      setVisibleCount(count);
      if (count % 4 === 0) soundEngine.playFlip();
      if (count >= photos.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setAnimating(false);
        onComplete();
      }
    }, 150);
  };

  const isFormed = visibleCount >= photos.length;

  return (
    <SectionWrapper
      id="mosaic"
      chapter="Chapter 05 · Photo Collage"
      title={birthdayConfig.mosaic.title}
      subtitle={birthdayConfig.mosaic.subtitle}
      completed={revealed || isFormed}
    >
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/40 px-4 py-1.5 text-xs sm:text-sm font-medium text-burgundy">
            <Grid className="w-4 h-4 text-rosegold-deep" />
            <span>
              Tiles placed: <strong className="tabular-nums">{visibleCount} / {photos.length}</strong>
            </span>
          </span>

          <div className="flex items-center gap-2">
            {!isFormed && !animating ? (
              <button
                type="button"
                onClick={startMosaic}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-md cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Build Mosaic</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startMosaic}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-4 py-2 text-xs font-semibold text-burgundy hover:bg-blush/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Mosaic</span>
              </button>
            )}
          </div>
        </div>

        {/* 15-Tile Mosaic Grid */}
        <div className="rounded-3xl bg-white/60 border border-rosegold/35 p-3 sm:p-5 min-h-[260px]">
          {visibleCount === 0 && !animating ? (
            <div className="h-60 flex flex-col items-center justify-center text-center p-4">
              <p className="font-handwritten text-2xl sm:text-3xl text-burgundy mb-3">
                Ready to watch all {photos.length} snapshots come together?
              </p>
              <button
                type="button"
                onClick={startMosaic}
                className="inline-flex items-center gap-2 rounded-full bg-burgundy text-white px-6 py-2.5 text-sm font-semibold cursor-pointer hover:bg-burgundy-soft"
              >
                <Sparkles className="w-4 h-4" />
                Animate Collage ✨
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 sm:gap-3">
              {photos.map((photo, idx) => {
                const isShown = idx < visibleCount;
                return (
                  <div key={photo.id} className="aspect-square relative">
                    <AnimatePresence>
                      {isShown && (
                        <motion.button
                          type="button"
                          onClick={() => {
                            soundEngine.playFlip();
                            setSelectedPhoto(photo);
                          }}
                          initial={{ opacity: 0, scale: 0.65, y: 12 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          transition={{ type: "spring", stiffness: 260, damping: 20 }}
                          whileHover={{ scale: 1.05, zIndex: 10 }}
                          aria-label={`Open mosaic photo ${idx + 1}`}
                          className="relative w-full h-full rounded-xl overflow-hidden border-2 border-white shadow-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy"
                        >
                          <Image
                            src={photo.imageUrl}
                            alt={photo.alt}
                            fill
                            sizes="(max-width: 640px) 30vw, 18vw"
                            className="object-cover object-top"
                          />
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Enlarged Photo Modal */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPhoto(null)}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close enlarged tile"
              className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              <X className="w-4 h-4" />
              Close
            </button>
            <div
              className="relative w-full max-w-3xl h-[72vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            {selectedPhoto.caption && (
              <p className="mt-3 font-handwritten text-2xl text-white">
                {selectedPhoto.caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
