"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Check } from "lucide-react";
import { birthdayConfig, LittleThingItem } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { SectionWrapper } from "./SectionWrapper";

interface LittleThingsAboutYouProps {
  viewedIds: number[];
  onViewItem: (id: number) => void;
}

const CATEGORIES: ("All" | LittleThingItem["category"])[] = [
  "All",
  "Everyday Vibe",
  "Conversations",
  "Quiet Strengths",
];

export function LittleThingsAboutYou({
  viewedIds,
  onViewItem,
}: LittleThingsAboutYouProps) {
  const items = birthdayConfig.littleThings.items;
  const [filter, setFilter] = useState<"All" | LittleThingItem["category"]>("All");
  const [activeId, setActiveId] = useState<number>(items[0]?.id ?? 1);

  const visibleItems =
    filter === "All" ? items : items.filter((item) => item.category === filter);

  const activeItem = items.find((i) => i.id === activeId) ?? visibleItems[0];

  const handleSelect = (item: LittleThingItem) => {
    soundEngine.playFlip();
    setActiveId(item.id);
    onViewItem(item.id);
  };

  return (
    <SectionWrapper
      id="little-things"
      chapter="Chapter 03B · Genuine Notes"
      title={birthdayConfig.littleThings.title}
      subtitle={birthdayConfig.littleThings.subtitle}
      completed={viewedIds.length >= 3}
    >
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              soundEngine.playFlip();
              setFilter(cat);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
              filter === cat
                ? "bg-burgundy text-white border-burgundy"
                : "bg-white/80 text-burgundy-soft border-rosegold/40 hover:bg-blush/60"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Interactive Compliment Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {visibleItems.map((item) => {
          const isSelected = activeItem?.id === item.id;
          const isSeen = viewedIds.includes(item.id);

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              aria-pressed={isSelected}
              className={`rounded-2xl p-4 text-left border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy ${
                isSelected
                  ? "bg-gradient-to-br from-blush to-lavender border-burgundy/60 shadow-md"
                  : "bg-white/80 border-rosegold/35 hover:bg-blush/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-rosegold-deep">
                  {item.category}
                </span>
                {isSeen && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
              </div>
              <p className="font-serif text-lg font-semibold text-burgundy leading-snug">
                {item.title}
              </p>
            </motion.button>
          );
        })}
      </div>

      {/* Spotlight Detail Card */}
      {activeItem && (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="rounded-3xl bg-gradient-to-br from-white/95 via-blush/45 to-lavender/45 border border-rosegold/50 p-6 sm:p-7 text-center shadow-sm"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeItem.title}</span>
            </div>
            <p className="font-handwritten text-2xl sm:text-[28px] text-burgundy leading-snug max-w-2xl mx-auto">
              “{activeItem.detail}”
            </p>
          </motion.div>
        </AnimatePresence>
      )}
    </SectionWrapper>
  );
}
