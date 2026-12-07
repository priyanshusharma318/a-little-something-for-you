"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Music,
  VolumeX,
  Volume2,
  Sparkles,
  CheckCircle2,
  Circle,
  Compass,
  RotateCcw,
  X,
} from "lucide-react";
import { BirthdayProgress, getActivityCompletionStats } from "@/lib/storage";
import { birthdayConfig } from "@/config/birthdayConfig";

interface FloatingControlsProps {
  progress: BirthdayProgress;
  bgmPlaying: boolean;
  sfxEnabled: boolean;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
  onResetAll: () => void;
  showActivityControls: boolean;
}

export function FloatingControls({
  progress,
  bgmPlaying,
  sfxEnabled,
  onToggleBgm,
  onToggleSfx,
  onResetAll,
  showActivityControls,
}: FloatingControlsProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const stats = getActivityCompletionStats(progress);
  const totalSecrets = birthdayConfig.secretSurprises.length;
  const foundSecretsCount = progress.foundSecrets.length;

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <>
      <header className="fixed top-3 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          {/* Left: Progress Pill */}
          {showActivityControls ? (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-white/85 backdrop-blur-md border border-rosegold/45 px-3.5 py-2 text-xs sm:text-sm font-semibold text-burgundy shadow-md hover:bg-blush/70 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-rosegold-deep" />
              <span>
                {stats.completedCount}/{stats.totalCount} Explored
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-blush px-2 py-0.5 text-[11px] text-burgundy-soft">
                <Sparkles className="w-3 h-3" />
                {foundSecretsCount}/{totalSecrets} Secrets
              </span>
            </button>
          ) : (
            <div />
          )}

          {/* Right: Music & SFX Toggles */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleBgm}
              aria-label={bgmPlaying ? "Mute background music" : "Play background music"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold border shadow-md backdrop-blur-md cursor-pointer transition-colors ${
                bgmPlaying
                  ? "bg-burgundy text-white border-burgundy"
                  : "bg-white/85 text-burgundy border-rosegold/45 hover:bg-blush/70"
              }`}
            >
              {bgmPlaying ? <Music className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden xs:inline sm:inline">
                {bgmPlaying ? "Music On" : "Music Off"}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleSfx}
              aria-label={sfxEnabled ? "Mute sound effects" : "Enable sound effects"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold border shadow-md backdrop-blur-md cursor-pointer transition-colors ${
                sfxEnabled
                  ? "bg-white/85 text-burgundy border-rosegold/45 hover:bg-blush/70"
                  : "bg-stone-100/90 text-stone-500 border-stone-300"
              }`}
              title={sfxEnabled ? "Sound effects on" : "Sound effects muted"}
            >
              {sfxEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">SFX</span>
            </button>
          </div>
        </div>
      </header>

      {/* Progress & Chapter Drawer */}
      <AnimatePresence>
        {drawerOpen && showActivityControls && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-burgundy/30 backdrop-blur-xs flex items-start justify-start p-3 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-cream border border-rosegold/55 p-5 shadow-2xl mt-12"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-serif text-xl font-bold text-burgundy">Your Journey</h3>
                  <p className="text-xs text-burgundy-soft">
                    {stats.percentage}% explored · {foundSecretsCount}/{totalSecrets} secret surprises
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close progress menu"
                  className="w-8 h-8 rounded-full bg-blush/70 flex items-center justify-center text-burgundy cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Overall Progress Bar */}
              <div className="w-full h-2 rounded-full bg-blush overflow-hidden mb-4">
                <div
                  className="h-full bg-gradient-to-r from-pink-400 via-rosegold-deep to-burgundy transition-all duration-500"
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>

              <div className="grid grid-cols-1 gap-1.5 max-h-[55vh] overflow-y-auto pr-1">
                {stats.activities.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => jumpTo(act.id)}
                    className="w-full flex items-center justify-between rounded-xl px-3.5 py-2 text-left text-sm font-medium hover:bg-blush/60 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-burgundy">
                      {act.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-rosegold-deep/60 shrink-0" />
                      )}
                      {act.label}
                    </span>
                    <span className="text-[11px] text-burgundy-soft">
                      {act.done ? "Done" : "Visit"}
                    </span>
                  </button>
                ))}
              </div>

              {/* Secret Surprises Hints */}
              <div className="mt-4 pt-3 border-t border-rosegold/30">
                <p className="text-xs font-semibold text-burgundy mb-1.5">
                  Secret Easter Eggs ({foundSecretsCount}/{totalSecrets})
                </p>
                <ul className="space-y-1 text-[11px] text-burgundy-soft">
                  {birthdayConfig.secretSurprises.map((s) => {
                    const found = progress.foundSecrets.includes(s.id);
                    return (
                      <li key={s.id} className="flex items-start gap-1.5">
                        <span>{found ? "✅" : "🔍"}</span>
                        <span className={found ? "line-through opacity-75" : ""}>
                          {found ? s.title : s.hint}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-rosegold/30 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setDrawerOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs text-burgundy-soft hover:text-burgundy cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset saved progress
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
