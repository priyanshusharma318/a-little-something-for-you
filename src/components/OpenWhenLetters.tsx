"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, MailOpen, Sparkles, X, RotateCcw } from "lucide-react";
import { birthdayConfig, OpenWhenEnvelope } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface OpenWhenLettersProps {
  openedIds: string[];
  onOpenEnvelope: (id: string) => void;
  onResetEnvelopes: () => void;
}

const ACCENT_STYLES: Record<
  OpenWhenEnvelope["accent"],
  { bg: string; border: string }
> = {
  pink: {
    bg: "from-pink-100/90 via-cream to-rose-100/80",
    border: "border-pink-300/65",
  },
  lavender: {
    bg: "from-violet-100/90 via-cream to-pink-50/90",
    border: "border-violet-300/65",
  },
  rosegold: {
    bg: "from-amber-50/90 via-cream to-rose-100/85",
    border: "border-rosegold/70",
  },
};

export function OpenWhenLetters({
  openedIds,
  onOpenEnvelope,
  onResetEnvelopes,
}: OpenWhenLettersProps) {
  const envelopes = birthdayConfig.openWhen.envelopes;
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleOpen = (env: OpenWhenEnvelope) => {
    soundEngine.playFlip();
    if (!openedIds.includes(env.id)) {
      fireMiniConfetti(0.5, 0.5);
    }
    setActiveId(env.id);
    onOpenEnvelope(env.id);
  };

  const activeEnvelope = envelopes.find((e) => e.id === activeId) ?? null;

  return (
    <SectionWrapper
      id="open-when"
      chapter="Chapter 13 · Open When"
      title={birthdayConfig.openWhen.title}
      subtitle={birthdayConfig.openWhen.subtitle}
      completed={openedIds.length >= envelopes.length}
    >
      {openedIds.length > 0 && (
        <div className="flex justify-end mb-4">
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              onResetEnvelopes();
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-rosegold/35 px-3.5 py-1.5 text-xs font-medium text-burgundy-soft hover:text-burgundy cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Seal envelopes & replay
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {envelopes.map((env) => {
          const style = ACCENT_STYLES[env.accent];
          const isOpened = openedIds.includes(env.id);
          const isSelected = activeId === env.id;

          return (
            <motion.button
              key={env.id}
              type="button"
              onClick={() => handleOpen(env)}
              whileHover={{ y: -5, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              aria-expanded={isSelected}
              className={`relative rounded-3xl bg-gradient-to-br ${style.bg} border ${style.border} p-6 text-center shadow-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy overflow-hidden`}
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-4 w-14 h-14 rounded-full shadow-md flex items-center justify-center text-white border-2 border-white/70"
                style={{
                  backgroundImage:
                    env.accent === "pink"
                      ? "linear-gradient(135deg, #e11d48, #581833)"
                      : env.accent === "lavender"
                      ? "linear-gradient(135deg, #7c3aed, #581833)"
                      : "linear-gradient(135deg, #c97d82, #581833)",
                }}
              >
                {isOpened ? <MailOpen className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
              </div>

              <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-burgundy-soft mb-2">
                {env.tag}
              </span>

              <h3 className="font-serif text-xl font-bold text-burgundy leading-snug mb-3">
                {env.label}
              </h3>

              <span className="text-xs font-medium text-rosegold-deep">
                {isSelected ? "Reading below ↓" : isOpened ? "Read again ✨" : "Tap to open"}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Unfolding Letter Card */}
      <AnimatePresence mode="wait">
        {activeEnvelope && (
          <motion.div
            key={activeEnvelope.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mt-7 relative rounded-3xl paper-texture border border-rosegold/55 p-6 sm:p-8 shadow-xl max-w-2xl mx-auto"
          >
            <button
              type="button"
              aria-label="Close letter"
              onClick={() => setActiveId(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-blush/75 text-burgundy flex items-center justify-center hover:bg-blush cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-rosegold-deep font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeEnvelope.label}</span>
            </div>

            <h4 className="font-serif text-2xl font-bold text-burgundy mb-3">
              {activeEnvelope.greeting}
            </h4>

            <p className="text-sm sm:text-base text-burgundy-soft leading-relaxed mb-4">
              {activeEnvelope.message}
            </p>

            <p className="font-handwritten text-2xl text-burgundy text-right">
              {activeEnvelope.closing}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </SectionWrapper>
  );
}
