"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, RotateCcw, Laugh } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface KnowMeQuizProps {
  completed: boolean;
  onComplete: () => void;
}

export function KnowMeQuiz({ completed, onComplete }: KnowMeQuizProps) {
  const questions = birthdayConfig.quiz.questions;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [finished, setFinished] = useState(completed);

  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (optionIdx: number) => {
    soundEngine.playSparkle();
    setSelectedIdx(optionIdx);
  };

  const handleNext = () => {
    soundEngine.playFlip();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
      onComplete();
      fireMiniConfetti(0.5, 0.55);
      soundEngine.playCelebration();
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedIdx(null);
    setFinished(false);
  };

  return (
    <SectionWrapper
      id="quiz"
      chapter="Chapter 04 · Just For Laughs"
      title={birthdayConfig.quiz.title}
      subtitle={birthdayConfig.quiz.subtitle}
      completed={completed || finished}
    >
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35 }}
              className="rounded-3xl bg-white/80 border border-rosegold/40 p-6 sm:p-8 shadow-sm"
            >
              {/* Progress indicator */}
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-burgundy-soft mb-4">
                <span>
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <div className="flex gap-1.5">
                  {questions.map((q, idx) => (
                    <span
                      key={q.id}
                      className={`h-1.5 rounded-full transition-all ${
                        idx <= currentIndex ? "w-5 bg-burgundy" : "w-2 bg-rosegold/40"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-burgundy mb-6">
                {currentQuestion.question}
              </h3>

              <div className="grid gap-3">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left rounded-2xl px-5 py-3.5 text-sm sm:text-base font-medium border transition-all cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-blush to-lavender border-burgundy text-burgundy shadow-sm"
                          : "bg-cream/75 border-rosegold/35 text-burgundy-soft hover:bg-blush/45 hover:border-rosegold-deep/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {/* Funny reaction */}
              <AnimatePresence>
                {selectedIdx !== null && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 rounded-2xl bg-blush/65 border border-rosegold/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <p className="font-handwritten text-xl sm:text-2xl text-burgundy leading-snug">
                      {currentQuestion.options[selectedIdx].reaction}
                    </p>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-burgundy text-white px-5 py-2.5 text-sm font-semibold shrink-0 cursor-pointer hover:bg-burgundy-soft transition-colors"
                    >
                      <span>{currentIndex + 1 < questions.length ? "Next" : "See Result"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="quiz-finished"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl bg-gradient-to-br from-blush/80 via-white/90 to-lavender/80 border border-rosegold/50 p-7 sm:p-9 text-center shadow-sm"
            >
              <div className="mx-auto w-14 h-14 rounded-full bg-white border border-rosegold/40 flex items-center justify-center mb-3 shadow-xs">
                <Laugh className="w-7 h-7 text-burgundy" />
              </div>

              <span className="inline-block rounded-full bg-white/85 border border-rosegold/40 px-3.5 py-1 text-xs font-semibold text-rosegold-deep mb-3">
                Quiz Complete · {questions.length}/{questions.length} Answered ✨
              </span>

              <p className="font-handwritten text-2xl sm:text-3xl text-burgundy leading-relaxed mb-6">
                {birthdayConfig.quiz.finalMessage}
              </p>

              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-rosegold/50 px-5 py-2.5 text-sm font-medium text-burgundy hover:bg-blush/50 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Play again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
