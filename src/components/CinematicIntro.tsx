"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Sparkles, ChevronDown, Music, VolumeX } from "lucide-react";
import { birthdayConfig, SecretSurpriseItem } from "@/config/birthdayConfig";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { SecretTrigger } from "./SecretSurprises";

interface CinematicIntroProps {
  foundSecrets: string[];
  onDiscoverSecret: (item: SecretSurpriseItem) => void;
  bgmPlaying: boolean;
  onToggleBgm: () => void;
}

export function CinematicIntro({
  foundSecrets,
  onDiscoverSecret,
  bgmPlaying,
  onToggleBgm,
}: CinematicIntroProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [0, 55]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.3]);

  return (
    <section
      id="welcome"
      ref={containerRef}
      className="relative scroll-mt-24 min-h-[90vh] flex flex-col items-center justify-center text-center py-10 px-2"
    >
      {/* Clue 1: Golden Star tucked near top-right */}
      <div className="absolute top-4 right-2 sm:right-8 z-20">
        <SecretTrigger
          secretId="secret-star"
          foundSecrets={foundSecrets}
          onDiscover={onDiscoverSecret}
        />
      </div>

      <motion.div
        style={prefersReduced ? undefined : { y: titleY, opacity: titleOpacity }}
        className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
      >
        {/* Left: Editorial Greeting */}
        <div className="lg:col-span-7 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/45 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-burgundy-soft shadow-xs mb-5"
          >
            <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
            <span>{birthdayConfig.intro.smallMessage}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.12 }}
            className="font-serif text-4xl sm:text-6xl font-bold text-burgundy tracking-tight leading-[1.08] mb-4"
          >
            {birthdayConfig.intro.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.24 }}
            className="font-handwritten text-2xl sm:text-3xl text-burgundy-soft leading-snug mb-8"
          >
            {birthdayConfig.intro.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.42, duration: 0.7 }}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-3"
          >
            <a
              href="#story-scroll"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-burgundy/20 hover:shadow-xl transition-all"
            >
              <span>Scroll to Begin</span>
              <ChevronDown className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onToggleBgm}
              className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/50 px-5 py-3.5 text-sm font-semibold text-burgundy shadow-xs hover:bg-blush/70 transition-colors cursor-pointer"
            >
              {bgmPlaying ? (
                <Music className="w-4 h-4 text-burgundy" />
              ) : (
                <VolumeX className="w-4 h-4 text-burgundy-soft" />
              )}
              <span>{bgmPlaying ? "Music Playing" : "Play Gentle Music"}</span>
            </button>
          </motion.div>
        </div>

        {/* Right: Hero Portrait Showcase (photo2.jpeg) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5 relative max-w-xs sm:max-w-sm mx-auto w-full"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-pink-200/60 via-amber-100/45 to-violet-200/60 blur-2xl"
          />
          <div className="relative bg-white p-3.5 pb-6 rounded-sm shadow-2xl border border-rosegold/35 rotate-[1.5deg]">
            <div className="relative aspect-[4/4.6] w-full overflow-hidden bg-cream">
              <Image
                src={beyondRealityConfig.heroPhotoUrl}
                alt="Featured birthday hero portrait"
                fill
                priority
                sizes="(max-width: 1024px) 85vw, 360px"
                className="object-cover object-top"
              />
            </div>
            <p className="mt-3 font-handwritten text-2xl text-burgundy text-center">
              12 December 2026 ✨
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Scroll-Triggered Story Beat Lines */}
      <div className="mt-16 sm:mt-20 max-w-2xl mx-auto space-y-5">
        {birthdayConfig.intro.storyLines.map((line, idx) => (
          <motion.p
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.65, delay: idx * 0.08 }}
            className="font-serif italic text-xl sm:text-2xl text-burgundy/85 leading-relaxed"
          >
            “{line}”
          </motion.p>
        ))}
      </div>
    </section>
  );
}
