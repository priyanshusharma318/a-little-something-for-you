"use client";

import { motion } from "framer-motion";
import { Flower2, RotateCw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface AboutYouCardsProps {
  flippedIds: number[];
  onFlip: (id: number) => void;
}

export function AboutYouCards({ flippedIds, onFlip }: AboutYouCardsProps) {
  const cards = birthdayConfig.aboutYou.cards;
  const allFlipped = flippedIds.length >= cards.length;

  const handleCardClick = (id: number) => {
    soundEngine.playFlip();
    onFlip(id);
  };

  return (
    <SectionWrapper
      id="about-you"
      chapter="Chapter 03 · Little Notes"
      title={birthdayConfig.aboutYou.title}
      subtitle={birthdayConfig.aboutYou.subtitle}
      completed={allFlipped}
    >
      <div className="mb-6 flex items-center justify-between flex-wrap gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-rosegold/40 px-4 py-1.5 text-sm font-medium text-burgundy">
          Flipped: <strong className="tabular-nums">{flippedIds.length} / {cards.length}</strong>
        </span>
        {allFlipped && (
          <span className="font-handwritten text-xl text-burgundy-soft">
            Every single one is true ✨
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card, index) => {
          const isFlipped = flippedIds.includes(card.id);

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(card.id)}
              aria-pressed={isFlipped}
              className="group perspective-1000 h-52 w-full text-left cursor-pointer focus:outline-none touch-manipulation"
            >
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.55, type: "spring", stiffness: 220, damping: 22 }}
                className="relative w-full h-full preserve-3d"
              >
                {/* Front */}
                <div
                  className={`absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br ${card.accent} border border-rosegold/45 p-5 flex flex-col justify-between shadow-sm group-hover:shadow-md transition-shadow`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold tracking-wider text-burgundy-soft/75">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <Flower2 className="w-4 h-4 text-rosegold-deep/80" />
                  </div>

                  <p className="font-serif text-lg font-semibold text-burgundy leading-snug">
                    {card.frontTitle}
                  </p>

                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-burgundy-soft/75">
                    <RotateCw className="w-3 h-3" />
                    Tap to flip
                  </span>
                </div>

                {/* Back */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-white/95 border border-rosegold-deep/50 p-5 flex flex-col justify-between shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-rosegold-deep">
                      Note #{index + 1}
                    </span>
                    <span className="text-xs">🌷</span>
                  </div>

                  <p className="font-handwritten text-xl leading-snug text-burgundy">
                    {card.backMessage}
                  </p>

                  <span className="text-[11px] text-burgundy-soft/70">Tap to turn back</span>
                </div>
              </motion.div>
            </button>
          );
        })}
      </div>
    </SectionWrapper>
  );
}
