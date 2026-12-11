"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Sparkles, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { soundEngine } from "@/lib/audio";
import { launchFireworks } from "@/lib/celebration";

interface FinalSurpriseProps {
  opened: boolean;
  onOpen: () => void;
  onRestartExperience?: () => void;
}

interface GoldParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

export function FinalSurprise({
  opened,
  onOpen,
  onRestartExperience,
}: FinalSurpriseProps) {
  const [stage, setStage] = useState<"idle" | "opening" | "revealed">(
    opened ? "revealed" : "idle"
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isDarkMode = stage === "opening" || stage === "revealed";

  // Subtle golden ambient particles canvas when dark finale is active
  useEffect(() => {
    if (!isDarkMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: GoldParticle[] = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.2,
      vy: -(0.22 + Math.random() * 0.55),
      vx: (Math.random() - 0.5) * 0.28,
      alpha: 0.25 + Math.random() * 0.6,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.y += p.vy;
        p.x += p.vx;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(253, 224, 148, ${p.alpha})`;
        ctx.fill();
      }
      animId = window.requestAnimationFrame(tick);
    };

    tick();

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animId);
    };
  }, [isDarkMode]);

  const handleOpenGift = () => {
    if (stage !== "idle") return;
    soundEngine.playCelebration();
    setStage("opening");
    onOpen();

    window.setTimeout(() => {
      launchFireworks(4200);
      setStage("revealed");
    }, 1450);
  };

  return (
    <section id="finale" className="relative scroll-mt-24 py-12 sm:py-16">
      <motion.div
        animate={{
          backgroundColor: isDarkMode ? "#120816" : "rgba(255, 251, 246, 0.84)",
          borderColor: isDarkMode ? "rgba(253, 224, 148, 0.35)" : "rgba(226, 164, 168, 0.45)",
        }}
        transition={{ duration: 1.1 }}
        className="relative rounded-[2.25rem] border p-7 sm:p-12 overflow-hidden shadow-2xl min-h-[480px] flex flex-col items-center justify-center text-center"
      >
        {isDarkMode && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-0"
          />
        )}

        <div className="relative z-10 max-w-3xl w-full mx-auto">
          <AnimatePresence mode="wait">
            {stage === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.92 }}
                className="flex flex-col items-center"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-blush/85 border border-rosegold/45 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-burgundy-soft mb-5">
                  Final Moment
                </span>

                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy mb-8">
                  {birthdayConfig.finalSurprise.prompt}
                </h2>

                <motion.button
                  type="button"
                  onClick={handleOpenGift}
                  animate={{
                    y: [0, -7, 0],
                    boxShadow: [
                      "0 0 22px rgba(226,164,168,0.45)",
                      "0 0 38px rgba(244,114,182,0.65)",
                      "0 0 22px rgba(226,164,168,0.45)",
                    ],
                  }}
                  transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative w-36 h-36 rounded-3xl bg-gradient-to-br from-pink-200 via-amber-100 to-violet-200 border-2 border-amber-300/70 flex flex-col items-center justify-center cursor-pointer"
                >
                  <Gift className="w-14 h-14 text-burgundy mb-1" />
                  <span className="text-xs font-semibold text-burgundy">Open me</span>
                </motion.button>

                <p className="mt-5 text-sm text-burgundy-soft">
                  {birthdayConfig.finalSurprise.buttonHint} ✨
                </p>
              </motion.div>
            )}

            {stage === "opening" && (
              <motion.div
                key="opening"
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1.05 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2 }}
                className="py-12 flex flex-col items-center"
              >
                <motion.div
                  animate={{ rotate: [0, -6, 6, 0], scale: [1, 1.12, 1.16] }}
                  transition={{ duration: 1.25 }}
                  className="w-32 h-32 rounded-3xl bg-gradient-to-br from-amber-200 via-pink-200 to-amber-100 flex items-center justify-center shadow-[0_0_60px_rgba(253,224,148,0.65)]"
                >
                  <Sparkles className="w-12 h-12 text-burgundy" />
                </motion.div>
                <p className="mt-6 font-handwritten text-3xl text-amber-100">
                  Unwrapping the final moment...
                </p>
              </motion.div>
            )}

            {stage === "revealed" && (
              <motion.div
                key="revealed"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-7 text-center"
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-200/15 border border-amber-200/35 px-4 py-1 text-xs uppercase tracking-[0.22em] text-amber-200">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>One Last Thing</span>
                </div>

                {/* Final Emotional Photograph: photo9.jpeg */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 1.25, delay: 0.2, ease: "easeOut" }}
                  className="relative max-w-xs sm:max-w-sm mx-auto"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -inset-5 rounded-3xl bg-[radial-gradient(circle_at_center,rgba(253,224,148,0.28),rgba(244,114,182,0.18),transparent_70%)] blur-2xl"
                  />
                  <div className="relative bg-white/95 p-3 pb-5 rounded-sm shadow-2xl border border-amber-200/40">
                    <div className="relative aspect-[4/4.6] w-full overflow-hidden bg-slate-950">
                      <Image
                        src={beyondRealityConfig.finalPhotoUrl}
                        alt="Final birthday keepsake photograph"
                        fill
                        sizes="(max-width: 640px) 85vw, 384px"
                        className="object-cover object-top"
                      />
                    </div>
                    <p className="mt-3 font-handwritten text-2xl text-burgundy">
                      Always wishing you the brightest smile ✨
                    </p>
                  </div>
                </motion.div>

                <div className="font-handwritten text-2xl sm:text-[29px] leading-relaxed text-amber-50 whitespace-pre-line max-w-xl mx-auto">
                  {birthdayConfig.finalSurprise.message}
                </div>

                <div className="pt-6 border-t border-amber-200/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="font-serif italic text-lg text-pink-200">
                    {birthdayConfig.finalSurprise.footer}
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => launchFireworks(3200)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/20 hover:bg-amber-200/30 border border-amber-200/40 px-4 py-2 text-xs font-semibold text-amber-100 cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      More fireworks
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setStage("idle");
                        onRestartExperience?.();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 px-4 py-2 text-xs font-semibold text-pink-100 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restart Experience
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
