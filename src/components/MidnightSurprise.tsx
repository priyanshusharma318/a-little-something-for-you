"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { fireCelebrationBurst } from "@/lib/celebration";
import { soundEngine } from "@/lib/audio";

interface MidnightSurpriseProps {
  onEnter: () => void;
}

interface AmbientSpark {
  x: number;
  y: number;
  r: number;
  vy: number;
  alpha: number;
}

export function MidnightSurprise({ onEnter }: MidnightSurpriseProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    fireCelebrationBurst();
    const timer = window.setTimeout(() => {
      fireCelebrationBurst();
    }, 850);
    return () => window.clearTimeout(timer);
  }, []);

  // Subtle ambient rising particles for depth
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const sparks: AmbientSpark[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.2,
      vy: -(0.25 + Math.random() * 0.5),
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of sparks) {
        s.y += s.vy;
        if (s.y < -10) {
          s.y = canvas.height + 10;
          s.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 164, 168, ${s.alpha})`;
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(tick);
    };
    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const handleStart = () => {
    soundEngine.startBgm();
    soundEngine.playCelebration();
    fireCelebrationBurst();
    onEnter();
  };

  return (
    <main className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 py-12 text-center overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card rounded-[2.25rem] max-w-2xl w-full p-7 sm:p-11 relative z-10 shadow-2xl"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-blush/85 border border-rosegold/45 px-4 py-1 text-xs uppercase tracking-[0.22em] text-burgundy-soft font-semibold mb-6">
          <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
          <span>12 December 2026 · Midnight Unlocked</span>
        </div>

        {/* Primary Countdown-Completion Hero Photograph: photo2.jpeg */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.05, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto max-w-xs sm:max-w-sm mb-7"
        >
          {/* Ambient radial aura behind photo */}
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-pink-300/45 via-amber-200/35 to-violet-300/45 blur-2xl"
          />

          <div className="relative bg-white p-3 sm:p-3.5 pb-5 rounded-md shadow-2xl border border-rosegold/40">
            <div className="relative aspect-[4/4.6] w-full overflow-hidden rounded-xs bg-cream">
              <Image
                src={beyondRealityConfig.heroPhotoUrl}
                alt="Birthday girl primary hero portrait"
                fill
                priority
                sizes="(max-width: 640px) 85vw, 384px"
                className="object-cover object-top"
              />
            </div>
            <p className="mt-3 font-handwritten text-2xl text-burgundy">
              Happy Birthday ✨
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.65 }}
        >
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-burgundy leading-tight mb-3">
            {birthdayConfig.midnight.headline}
          </h1>

          <p className="font-handwritten text-2xl sm:text-3xl text-burgundy-soft mb-8">
            {birthdayConfig.midnight.subtext}
          </p>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleStart}
            className="inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-8 py-4 text-base sm:text-lg font-semibold text-white shadow-xl shadow-burgundy/25 cursor-pointer transition-all hover:shadow-2xl"
          >
            <span>{birthdayConfig.midnight.buttonText}</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </motion.div>
    </main>
  );
}
