"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Sparkles } from "lucide-react";
import { sixFiguresConfig } from "@/config/sixFiguresConfig";
import { soundEngine } from "@/lib/audio";
import { fireCelebrationBurst } from "@/lib/celebration";

interface CareerConstellationProps {
  litIds: string[];
  onLightStar: (id: string) => void;
}

export function CareerConstellation({ litIds, onLightStar }: CareerConstellationProps) {
  const stars = sixFiguresConfig.careerConstellation.stars;
  const [selectedId, setSelectedId] = useState<string>(stars[0].id);

  const selectedStar = stars.find((s) => s.id === selectedId) ?? stars[0];
  const allLit = litIds.length >= stars.length;

  const handleStarClick = (id: string) => {
    setSelectedId(id);
    soundEngine.playSparkle();
    if (!litIds.includes(id) && litIds.length + 1 >= stars.length) {
      window.setTimeout(() => {
        soundEngine.playCelebration();
        fireCelebrationBurst();
      }, 220);
    }
    onLightStar(id);
  };

  return (
    <div className="space-y-4">
      <div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep">
          <Sparkles className="w-3.5 h-3.5" />
          Career Constellation
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mt-1">
          {sixFiguresConfig.careerConstellation.title}
        </h3>
        <p className="text-sm text-burgundy-soft mt-1">
          {sixFiguresConfig.careerConstellation.subtitle}
        </p>
      </div>

      {/* Night Sky Career Constellation */}
      <div
        className="relative w-full h-72 sm:h-88 rounded-3xl overflow-hidden border border-violet-300/35 shadow-xl"
        style={{
          background:
            "radial-gradient(circle at 75% 25%, rgba(253, 224, 148, 0.16), transparent 45%), linear-gradient(155deg, #1b102d 0%, #2d1844 55%, #1d0e29 100%)",
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          {stars.slice(0, -1).map((s, idx) => {
            const next = stars[idx + 1];
            const lit = litIds.includes(s.id) && litIds.includes(next.id);
            return (
              <line
                key={s.id}
                x1={s.x}
                y1={s.y}
                x2={next.x}
                y2={next.y}
                stroke={lit ? "#fde68a" : "rgba(221, 214, 254, 0.3)"}
                strokeWidth={lit ? "0.48" : "0.28"}
                strokeDasharray={lit ? undefined : "1.2 1.2"}
              />
            );
          })}
        </svg>

        {stars.map((star, idx) => {
          const isLit = litIds.includes(star.id);
          const isSelected = selectedId === star.id;

          return (
            <button
              key={star.id}
              type="button"
              onClick={() => handleStarClick(star.id)}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              aria-label={`Career star: ${star.name}`}
              aria-pressed={isSelected}
              className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 rounded-full p-1"
            >
              <motion.span
                animate={{ scale: isSelected ? [1.1, 1.25, 1.1] : [1, 1.08, 1] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: idx * 0.12 }}
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  isSelected
                    ? "bg-amber-300/35 text-amber-200"
                    : isLit
                    ? "bg-pink-300/25 text-pink-200"
                    : "bg-white/10 text-white/85"
                }`}
              >
                <Star
                  className="w-4 h-4"
                  fill={isSelected || isLit ? "currentColor" : "rgba(255,255,255,0.2)"}
                />
              </motion.span>
              <span className="mt-1 text-[10px] sm:text-[11px] font-semibold text-pink-100/90 bg-black/35 px-2 py-0.5 rounded-full whitespace-nowrap">
                {star.name}
              </span>
            </button>
          );
        })}

        <span className="absolute bottom-3 right-4 text-[11px] text-pink-100/80">
          {litIds.length} / {stars.length} stars lit
        </span>
      </div>

      {/* Star Message */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedStar.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="rounded-2xl bg-white/90 border border-rosegold/45 p-5 text-center shadow-xs"
        >
          <p className="font-handwritten text-2xl text-burgundy leading-snug">
            “{selectedStar.message}”
          </p>
          {allLit && (
            <p className="mt-2 text-xs font-semibold text-rosegold-deep">
              ✨ {sixFiguresConfig.careerConstellation.finalMessage}
            </p>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
