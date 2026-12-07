"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, Sparkles, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { launchFireworks } from "@/lib/celebration";

interface FinalSurpriseProps {
  opened: boolean;
  onOpen: () => void;
}

interface GoldParticle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

export function FinalSurprise({ opened, onOpen }: FinalSurpriseProps) {
  const [stage, setStage] = useState<"idle" | "opening" | "revealed">(
    opened ? "revealed" : "idle"
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isDarkMode = stage === "opening" || stage === "revealed";

  // Golden floating particles canvas when dark finale is active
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

    const particles: GoldParticle[] = Array.from({ length: 65 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 1 + Math.random() * 2.5,
      vy: -(0.3 + Math.random() * 0.7),
      vx: (Math.random() - 0.5) * 0.35,
      alpha: 0.25 + Math.random() * 0.65,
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
    if (!soundEngine.isBgmEnabled()) {
      soundEngine.startBgm();
    }
    setStage("opening");
    onOpen();

    window.setTimeout(() => {
      launchFireworks(5000);
      setStage("revealed");
    }, 1350);
  };

  return (
    <section id="finale" className="relative scroll-mt-24 py-12 sm:py-16">
      <motion.div
        animate={{
          backgroundColor: isDarkMode ? "#160a18" : "rgba(255, 251, 246, 0.82)",
          borderColor: isDarkMode ? "rgba(253, 224, 148, 0.35)" : "rgba(226, 164, 168, 0.45)",
        }}
        transition={{ duration: 1.0 }}
        className="relative rounded-[2.25rem] border p-7 sm:p-12 overflow-hidden shadow-2xl min-h-[440px] flex flex-col items-center justify-center text-center"
      >
        {/* Golden particles canvas */}
        {isDarkMode && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full z-0"
          />
        )}

        <div className="relative z-10 max-w-2xl w-full mx-auto">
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
                  Finale
                </span>

                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy mb-8">
                  {birthdayConfig.finalSurprise.prompt}
                </h2>

                <motion.button
                  type="button"
                  onClick={handleOpenGift}
                  animate={{
                    y: [0, -8, 0],
                    boxShadow: [
                      "0 0 22px rgba(226,164,168,0.45)",
                      "0 0 42px rgba(244,114,182,0.7)",
                      "0 0 22px rgba(226,164,168,0.45)",
                    ],
                  }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                  whileHover={{ scale: 1.06 }}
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
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1.08 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.2 }}
                className="py-12 flex flex-col items-center"
              >
                <motion.div
                  animate={{ rotate: [0, -8, 8, -5, 5, 0], scale: [1, 1.15, 1.2] }}
                  transition={{ duration: 1.2 }}
                  className="w-32 h-32 rounded-3xl bg-gradient-to-br from-amber-200 via-pink-200 to-amber-100 flex items-center justify-center shadow-[0_0_60px_rgba(253,224,148,0.65)]"
                >
                  <Sparkles className="w-12 h-12 text-burgundy" />
                </motion.div>
                <p className="mt-6 font-handwritten text-3xl text-amber-100">
                  Opening your last surprise...
                </p>
              </motion.div>
            )}

            {stage === "revealed" && (
              <motion.div
                key="revealed"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9 }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-200/15 border border-amber-200/35 px-4 py-1 text-xs uppercase tracking-[0.22em] text-amber-200 mb-6">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>One Last Thing</span>
                </div>

                <div className="font-handwritten text-2xl sm:text-[30px] leading-relaxed text-amber-50 whitespace-pre-line mb-8">
                  {birthdayConfig.finalSurprise.message}
                </div>

                <div className="pt-6 border-t border-amber-200/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="font-serif italic text-lg text-pink-200">
                    {birthdayConfig.finalSurprise.footer}
                  </p>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => launchFireworks(3500)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/20 hover:bg-amber-200/30 border border-amber-200/40 px-4 py-2 text-xs font-semibold text-amber-100 cursor-pointer transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      More fireworks
                    </button>
                    <button
                      type="button"
                      onClick={() => setStage("idle")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 px-4 py-2 text-xs font-medium text-pink-100 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Replay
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
