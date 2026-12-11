"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, ArrowRight, RotateCcw, CheckCircle2, Sparkles } from "lucide-react";
import { sixFiguresConfig } from "@/config/sixFiguresConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";

interface CareerChallengeProps {
  completed: boolean;
  onComplete: () => void;
}

export function CareerChallenge({ completed, onComplete }: CareerChallengeProps) {
  const stages = sixFiguresConfig.challenge.stages;
  const [stageIdx, setStageIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(completed);

  const stage = stages[stageIdx];
  const isCorrect = selectedOpt === stage.correctIndex;

  const handleSelect = (idx: number) => {
    setSelectedOpt(idx);
    if (idx === stage.correctIndex) {
      soundEngine.playSparkle();
      fireMiniConfetti(0.5, 0.55);
    } else {
      soundEngine.playBoing();
    }
  };

  const handleNext = () => {
    soundEngine.playFlip();
    if (stageIdx + 1 < stages.length) {
      setStageIdx((prev) => prev + 1);
      setSelectedOpt(null);
      setShowHint(false);
    } else {
      setFinished(true);
      onComplete();
      soundEngine.playCelebration();
    }
  };

  const handleRestart = () => {
    soundEngine.playFlip();
    setStageIdx(0);
    setSelectedOpt(null);
    setShowHint(false);
    setFinished(false);
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep">
          <Sparkles className="w-3.5 h-3.5" />
          3-Stage Analyst Warmup
        </span>
        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mt-1">
          {sixFiguresConfig.challenge.title}
        </h3>
        <p className="text-sm text-burgundy-soft mt-1">
          {sixFiguresConfig.challenge.subtitle}
        </p>
      </div>

      <div className="max-w-xl mx-auto">
        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              className="rounded-3xl bg-white/85 border border-rosegold/45 p-6 sm:p-7 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-burgundy-soft">
                <span className="rounded-full bg-blush px-3 py-1 text-burgundy">
                  Stage {stageIdx + 1} / {stages.length} · {stage.topic}
                </span>

                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-rosegold-deep hover:text-burgundy cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span>{showHint ? "Hide hint" : "Need a hint?"}</span>
                </button>
              </div>

              <h4 className="font-serif text-xl sm:text-2xl font-semibold text-burgundy">
                {stage.question}
              </h4>

              {/* Mini SVG chart for Stage 3 Data Interpretation */}
              {stage.topic === "Data Interpretation" && (
                <div className="rounded-2xl bg-cream border border-rosegold/30 p-3">
                  <svg viewBox="0 0 260 75" className="w-full h-20" aria-label="Quarterly trend line Q1 25 to Q4 95">
                    <polyline
                      fill="none"
                      stroke="#c97d82"
                      strokeWidth="3"
                      strokeLinecap="round"
                      points="25,60 95,46 165,30 235,14"
                    />
                    {[
                      { x: 25, y: 60, lbl: "Q1 (25)" },
                      { x: 95, y: 46, lbl: "Q2 (45)" },
                      { x: 165, y: 30, lbl: "Q3 (70)" },
                      { x: 235, y: 14, lbl: "Q4 (95)" },
                    ].map((p) => (
                      <g key={p.lbl}>
                        <circle cx={p.x} cy={p.y} r="4" fill="#581833" />
                        <text x={p.x} y="72" textAnchor="middle" fontSize="8.5" fill="#7a314f">
                          {p.lbl}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              )}

              {showHint && (
                <p className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs text-amber-900">
                  💡 Hint: {stage.hint}
                </p>
              )}

              <div className="grid gap-2.5">
                {stage.options.map((opt, idx) => {
                  const picked = selectedOpt === idx;
                  const right = idx === stage.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelect(idx)}
                      className={`w-full text-left rounded-2xl px-4 py-3 text-sm font-medium border transition-colors cursor-pointer ${
                        picked && right
                          ? "bg-emerald-50 border-emerald-400 text-emerald-900"
                          : picked && !right
                          ? "bg-rose-50 border-rose-300 text-rose-800"
                          : "bg-cream/85 border-rosegold/35 text-burgundy hover:bg-blush/50"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {isCorrect ? (
                    <>
                      <p className="font-handwritten text-xl text-emerald-800">
                        ✨ {stage.unlockMessage}
                      </p>
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-burgundy text-white px-5 py-2 text-xs font-semibold cursor-pointer shrink-0"
                      >
                        <span>{stageIdx + 1 < stages.length ? "Next Stage" : "Finish"}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-rose-700">
                      Close! Try another option or tap &quot;Need a hint?&quot; above 😄
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="challenge-done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl bg-gradient-to-br from-blush/75 via-white to-lavender/75 border border-rosegold/50 p-7 text-center shadow-sm space-y-4"
            >
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-serif text-2xl font-bold text-burgundy">
                All 3 Stages Cleared! 🎉
              </h4>
              <p className="font-handwritten text-2xl text-burgundy-soft">
                Zero stress, clean thinking, and plenty more wins ahead.
              </p>
              <button
                type="button"
                onClick={handleRestart}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-rosegold/45 px-5 py-2 text-xs font-semibold text-burgundy hover:bg-blush/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart Challenge
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
