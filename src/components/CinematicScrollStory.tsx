"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { Sparkles, ArrowDown } from "lucide-react";
import { PhotoManifestEntry } from "@/config/photoManifest";

interface CinematicScrollStoryProps {
  photos: PhotoManifestEntry[];
}

const STORY_BEATS = [
  {
    eyebrow: "Frame 01",
    title: "A quiet beginning",
    body: "Some pictures carry an effortless warmth — the kind that makes you smile right away.",
  },
  {
    eyebrow: "Frame 02",
    title: "Easygoing & genuine",
    body: "No labels, no rush — getting to know you has simply been a bright part of the year.",
  },
  {
    eyebrow: "Frame 03",
    title: "Unmistakably yourself",
    body: "From random laughs to thoughtful conversations, you bring something refreshing to every day.",
  },
  {
    eyebrow: "Frame 04",
    title: "Today · 12 December 2026",
    body: "Today is all about celebrating you and wishing you a year full of peaceful, happy days.",
  },
  {
    eyebrow: "Frame 05",
    title: "Ahead",
    body: "Here's to discovering more good conversations and lighthearted moments along the way.",
  },
];

export function CinematicScrollStory({ photos }: CinematicScrollStoryProps) {
  // Feature 5 highlights cleanly across the progressive & pinned storytelling sequence
  const featured = photos.filter((p) => p.featured);
  const storyPhotos = (featured.length >= 5 ? featured : photos).slice(0, 5);

  const pinnedRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: pinnedRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (storyPhotos.length === 0) return;
    const idx = Math.min(
      storyPhotos.length - 1,
      Math.max(0, Math.floor(latest * storyPhotos.length))
    );
    setActiveIndex(idx);
  });

  if (storyPhotos.length === 0) return null;

  const activePhoto = storyPhotos[activeIndex] ?? storyPhotos[0];
  const activeBeat = STORY_BEATS[activeIndex % STORY_BEATS.length];

  return (
    <section id="story-scroll" className="relative scroll-mt-20 py-10 sm:py-16 space-y-14">
      <div
        ref={pinnedRef}
        className="glass-card rounded-[2rem] p-6 sm:p-10 relative"
      >
        <div className="text-center max-w-xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-rosegold-deep mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Chapter 01 · Scroll Storytelling
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy">
            Scroll Through the Story
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left: Scrolling Story Chapters */}
          <div className="space-y-12 sm:space-y-24 py-4">
            {storyPhotos.map((photo, idx) => {
              const beat = STORY_BEATS[idx % STORY_BEATS.length];
              const isCurrent = idx === activeIndex;
              const slideX = idx % 2 === 0 ? -24 : 24;

              return (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0.35, x: slideX, y: 12 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ amount: 0.55 }}
                  transition={{ duration: 0.5 }}
                  onViewportEnter={() => setActiveIndex(idx)}
                  className={`rounded-3xl p-6 border transition-all ${
                    isCurrent
                      ? "bg-white/95 border-rosegold/60 shadow-md"
                      : "bg-white/55 border-rosegold/25 opacity-75"
                  }`}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-rosegold-deep">
                    {beat.eyebrow} · {idx + 1}/{storyPhotos.length}
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-burgundy mt-1 mb-2">
                    {photo.caption || beat.title}
                  </h3>
                  <p className="text-sm sm:text-base text-burgundy-soft leading-relaxed">
                    {photo.note || beat.body}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Right: Sticky Crossfading Polaroid Frame */}
          <div className="md:sticky md:top-24">
            <div className="rounded-3xl bg-gradient-to-br from-blush/70 via-white to-lavender/70 border border-rosegold/45 p-4 sm:p-6 shadow-xl">
              <div className="bg-white p-3 sm:p-4 pb-6 rounded-sm shadow-md border border-stone-200/80">
                <div className="aspect-[4/4.3] w-full overflow-hidden bg-cream relative">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePhoto.id}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className="relative w-full h-full"
                    >
                      <Image
                        src={activePhoto.imageUrl}
                        alt={activePhoto.alt}
                        fill
                        sizes="(max-width: 768px) 90vw, 420px"
                        className="object-cover object-top"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="mt-4 text-center min-h-[44px]">
                  <p className="font-handwritten text-2xl text-burgundy">
                    {activePhoto.caption || activeBeat.title}
                  </p>
                  <p className="text-xs text-burgundy-soft mt-0.5">
                    Frame {activeIndex + 1} of {storyPhotos.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CinematicLetterTransition() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.8 }}
      className="my-12 rounded-[2rem] bg-gradient-to-b from-blush/55 via-cream/85 to-lavender/55 border border-rosegold/45 p-8 sm:p-12 text-center shadow-sm"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rosegold-deep mb-3">
        Quieting Down for a Moment
      </p>
      <h3 className="font-serif italic text-3xl sm:text-4xl font-semibold text-burgundy mb-4">
        Before the day wraps up, there’s a letter waiting right below...
      </h3>
      <a
        href="#letter"
        className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-rosegold/50 px-5 py-2.5 text-xs font-semibold text-burgundy hover:bg-blush/70 transition-colors"
      >
        <span>Continue to the Secret Letter</span>
        <ArrowDown className="w-3.5 h-3.5" />
      </a>
    </motion.div>
  );
}
