"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Volume2,
  VolumeX,
  Gauge,
} from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface MemoryCinemaProps {
  photos: PhotoManifestEntry[];
  watched: boolean;
  onWatch: () => void;
}

const SPEEDS = [
  { label: "Slow (6s)", ms: 6000 },
  { label: "Medium (4s)", ms: 4000 },
  { label: "Brisk (2.5s)", ms: 2500 },
];

export function MemoryCinema({ photos, watched, onWatch }: MemoryCinemaProps) {
  const cinemaPhotos = photos.filter((p) => p.category === "memory-cinema");
  const slides = cinemaPhotos.length > 0 ? cinemaPhotos : photos.slice(10, 15);

  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cinemaMuted, setCinemaMuted] = useState(true);

  const activeSlide = slides[index] ?? slides[0];
  const currentSpeed = SPEEDS[speedIdx];

  useEffect(() => {
    if (!isPlaying || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, currentSpeed.ms);
    return () => window.clearInterval(timer);
  }, [isPlaying, slides.length, currentSpeed.ms]);

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (next) {
      onWatch();
    }
  };

  const handleToggleMusic = () => {
    if (cinemaMuted) {
      soundEngine.setMuted(false);
      if (!soundEngine.isBgmEnabled()) {
        soundEngine.startBgm();
      }
      setCinemaMuted(false);
    } else {
      soundEngine.setMuted(true);
      setCinemaMuted(true);
    }
  };

  const goPrev = () => {
    soundEngine.playFlip();
    onWatch();
    setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    soundEngine.playFlip();
    onWatch();
    setIndex((prev) => (prev + 1) % slides.length);
  };

  if (!activeSlide) return null;

  const renderScreen = (fullscreen: boolean) => (
    <div
      className={`relative w-full overflow-hidden bg-slate-950 ${
        fullscreen
          ? "h-[74vh] sm:h-[80vh] rounded-xl"
          : "aspect-[16/10] sm:aspect-[16/9] rounded-3xl border border-rosegold/45 shadow-2xl"
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.85, ease: "easeOut" }}
          className="relative w-full h-full"
        >
          <Image
            src={activeSlide.imageUrl}
            alt={activeSlide.alt}
            fill
            sizes={fullscreen ? "95vw" : "(max-width: 1024px) 95vw, 900px"}
            className="object-contain"
          />

          {/* Soft Cinematic Bottom Caption Scrim */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 sm:p-7 flex items-end justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.22em] text-pink-200/90 font-semibold">
                Frame {index + 1} of {slides.length}
              </span>
              {activeSlide.caption && (
                <p className="font-handwritten text-2xl sm:text-3xl text-white mt-0.5">
                  {activeSlide.caption}
                </p>
              )}
            </div>

            {!fullscreen && (
              <button
                type="button"
                onClick={() => {
                  onWatch();
                  setIsFullscreen(true);
                }}
                aria-label="Open cinema full-screen"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white px-3.5 py-2 text-xs font-semibold cursor-pointer shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Full screen</span>
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );

  return (
    <SectionWrapper
      id="cinema"
      chapter="Chapter 04 · Memory Cinema"
      title={birthdayConfig.cinema.title}
      subtitle={birthdayConfig.cinema.subtitle}
      completed={watched}
    >
      <div className="space-y-4">
        {renderScreen(false)}

        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-blush overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-pink-400 via-rosegold-deep to-burgundy transition-all duration-500"
            style={{ width: `${((index + 1) / slides.length) * 100}%` }}
          />
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="w-10 h-10 rounded-full bg-white/85 border border-rosegold/45 text-burgundy flex items-center justify-center hover:bg-blush/60 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 rounded-full bg-burgundy text-white px-5 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer hover:bg-burgundy-soft"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isPlaying ? "Pause" : "Play Slideshow"}</span>
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="w-10 h-10 rounded-full bg-white/85 border border-rosegold/45 text-burgundy flex items-center justify-center hover:bg-blush/60 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSpeedIdx((prev) => (prev + 1) % SPEEDS.length)}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-3.5 py-2 text-xs font-semibold text-burgundy hover:bg-blush/60 cursor-pointer"
            >
              <Gauge className="w-3.5 h-3.5 text-rosegold-deep" />
              <span>{currentSpeed.label}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMusic}
              aria-label={cinemaMuted ? "Unmute gentle music" : "Mute gentle music"}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-3.5 py-2 text-xs font-semibold text-burgundy hover:bg-blush/60 cursor-pointer"
            >
              {cinemaMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-burgundy-soft" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-burgundy" />
              )}
              <span className="hidden sm:inline">{cinemaMuted ? "Music Muted" : "Music On"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Cinema Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          >
            <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
              <span className="text-xs uppercase tracking-[0.2em] text-pink-200 font-semibold">
                Memory Cinema · {index + 1}/{slides.length}
              </span>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <X className="w-4 h-4" />
                Exit Full Screen
              </button>
            </div>

            <div className="max-w-6xl w-full mx-auto my-auto">{renderScreen(true)}</div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={goPrev}
                className="rounded-full bg-white/15 hover:bg-white/25 text-white p-2.5 cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleTogglePlay}
                className="inline-flex items-center gap-2 rounded-full bg-pink-300 text-slate-950 px-5 py-2 text-xs font-bold cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? "Pause" : "Play"}
              </button>
              <button
                type="button"
                onClick={goNext}
                className="rounded-full bg-white/15 hover:bg-white/25 text-white p-2.5 cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
