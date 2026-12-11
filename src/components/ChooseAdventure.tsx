"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, RotateCcw, Sparkles } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface ChooseAdventureProps {
  completed: boolean;
  onComplete: () => void;
}

export function ChooseAdventure({ completed, onComplete }: ChooseAdventureProps) {
  const { startNodeId, nodes } = birthdayConfig.adventure;
  const [nodeId, setNodeId] = useState(startNodeId);
  const [trail, setTrail] = useState<string[]>([]);

  const currentNode = nodes[nodeId] ?? nodes[startNodeId];

  const handleChoice = (label: string, nextId: string) => {
    soundEngine.playFlip();
    setTrail((prev) => [...prev, label]);
    setNodeId(nextId);

    const nextNode = nodes[nextId];
    if (nextNode?.ending) {
      soundEngine.playCelebration();
      fireMiniConfetti(0.5, 0.55);
      onComplete();
    }
  };

  const handleRestart = () => {
    soundEngine.playFlip();
    setNodeId(startNodeId);
    setTrail([]);
  };

  return (
    <SectionWrapper
      id="adventure"
      chapter="Chapter 08 · Interactive Story"
      title={birthdayConfig.adventure.title}
      subtitle={birthdayConfig.adventure.subtitle}
      completed={completed}
    >
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {currentNode.ending ? (
            <motion.div
              key={currentNode.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              className="rounded-3xl bg-gradient-to-br from-blush/85 via-white/95 to-lavender/85 border border-rosegold/55 p-7 sm:p-9 text-center shadow-md"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-rosegold/45 px-3.5 py-1 text-xs font-semibold text-rosegold-deep mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                {currentNode.ending.badge}
              </span>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mb-3">
                {currentNode.ending.title}
              </h3>

              <p className="font-handwritten text-2xl text-burgundy-soft leading-snug mb-6">
                {currentNode.ending.message}
              </p>

              {trail.length > 0 && (
                <p className="text-xs text-burgundy-soft/80 mb-5">
                  Your path: {trail.join(" → ")}
                </p>
              )}

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 rounded-full bg-burgundy text-white px-6 py-2.5 text-sm font-semibold cursor-pointer hover:bg-burgundy-soft transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Try another path
              </button>
            </motion.div>
          ) : (
            <motion.div
              key={currentNode.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="rounded-3xl bg-white/85 border border-rosegold/45 p-6 sm:p-8 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep">
                  <Compass className="w-3.5 h-3.5" />
                  Step {trail.length + 1}
                </span>

                {trail.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex items-center gap-1 text-xs text-burgundy-soft hover:text-burgundy cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Restart
                  </button>
                )}
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-burgundy mb-2">
                {currentNode.prompt}
              </h3>

              {currentNode.subtext && (
                <p className="text-sm text-burgundy-soft mb-6">{currentNode.subtext}</p>
              )}

              <div className="grid gap-3 mt-5">
                {currentNode.choices?.map((choice) => (
                  <motion.button
                    key={choice.label}
                    type="button"
                    whileHover={{ scale: 1.01, x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleChoice(choice.label, choice.nextId)}
                    className="w-full flex items-center gap-3 rounded-2xl bg-cream/85 hover:bg-blush/65 border border-rosegold/40 px-5 py-4 text-left text-sm sm:text-base font-medium text-burgundy cursor-pointer transition-colors"
                  >
                    <span className="text-xl shrink-0">{choice.emoji}</span>
                    <span>{choice.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
