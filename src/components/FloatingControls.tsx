"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  VolumeX,
  Volume2,
  Sparkles,
  CheckCircle2,
  Circle,
  Compass,
  RotateCcw,
  X,
  ArrowUp,
  SlidersHorizontal,
} from "lucide-react";
import { BirthdayProgress, getActivityCompletionStats } from "@/lib/storage";
import { birthdayConfig } from "@/config/birthdayConfig";

interface FloatingControlsProps {
  progress: BirthdayProgress;
  bgmPlaying: boolean;
  muted: boolean;
  volume: number;
  sfxEnabled: boolean;
  onToggleBgm: () => void;
  onToggleMute: () => void;
  onChangeVolume: (val: number) => void;
  onToggleSfx: () => void;
  onResetAll: () => void;
  showActivityControls: boolean;
}

export function FloatingControls({
  progress,
  bgmPlaying,
  muted,
  volume,
  sfxEnabled,
  onToggleBgm,
  onToggleMute,
  onChangeVolume,
  onToggleSfx,
  onResetAll,
  showActivityControls,
}: FloatingControlsProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [audioPanelOpen, setAudioPanelOpen] = useState(false);
  const [showTopBtn, setShowTopBtn] = useState(false);

  const stats = getActivityCompletionStats(progress);
  const totalSecrets = birthdayConfig.secretSurprises.length;
  const foundSecretsCount = progress.foundSecrets.length;

  useEffect(() => {
    const onScroll = () => {
      setShowTopBtn(window.scrollY > 520);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <header className="fixed top-3 inset-x-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          {/* Left: Journey Progress & Treasure Hunt Pill */}
          {showActivityControls ? (
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white/88 backdrop-blur-md border border-rosegold/45 px-3.5 py-2 text-xs sm:text-sm font-semibold text-burgundy shadow-md hover:bg-blush/70 transition-colors cursor-pointer"
            >
              <Compass className="w-4 h-4 text-rosegold-deep" />
              <span>
                {stats.completedCount}/{stats.totalCount} Explored
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-blush px-2 py-0.5 text-[11px] text-burgundy-soft">
                <Sparkles className="w-3 h-3" />
                {foundSecretsCount}/{totalSecrets} Clues
              </span>
            </button>
          ) : (
            <div />
          )}

          {/* Right: Music Play/Pause, Mute, Volume & SFX */}
          <div className="pointer-events-auto relative flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onToggleBgm}
              aria-label={bgmPlaying ? "Pause background music" : "Play background music"}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 sm:px-3.5 py-2 text-xs font-semibold border shadow-md backdrop-blur-md cursor-pointer transition-colors ${
                bgmPlaying && !muted
                  ? "bg-burgundy text-white border-burgundy"
                  : "bg-white/88 text-burgundy border-rosegold/45 hover:bg-blush/70"
              }`}
            >
              {bgmPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{bgmPlaying ? "Pause" : "Music"}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              className="inline-flex items-center justify-center rounded-full w-9 h-9 bg-white/88 text-burgundy border border-rosegold/45 shadow-md backdrop-blur-md hover:bg-blush/70 cursor-pointer"
              title={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setAudioPanelOpen((prev) => !prev)}
              aria-label="Open audio & volume settings"
              aria-expanded={audioPanelOpen}
              className="inline-flex items-center justify-center rounded-full w-9 h-9 bg-white/88 text-burgundy border border-rosegold/45 shadow-md backdrop-blur-md hover:bg-blush/70 cursor-pointer"
              title="Audio settings"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            {/* Popover for Volume Slider & SFX Toggle */}
            <AnimatePresence>
              {audioPanelOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  className="absolute right-0 top-12 w-60 rounded-2xl bg-cream border border-rosegold/55 p-4 shadow-2xl space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-burgundy">Sound Controls</span>
                    <button
                      type="button"
                      onClick={() => setAudioPanelOpen(false)}
                      aria-label="Close sound controls"
                      className="text-burgundy-soft hover:text-burgundy cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] text-burgundy-soft mb-1">
                      <span>Volume</span>
                      <span className="tabular-nums">{Math.round(volume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={muted ? 0 : volume}
                      onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                      aria-label="Audio volume"
                      className="w-full accent-[#581833] cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-rosegold/25">
                    <span className="text-burgundy">Sound Effects (SFX)</span>
                    <button
                      type="button"
                      onClick={onToggleSfx}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                        sfxEnabled
                          ? "bg-burgundy text-white"
                          : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {sfxEnabled ? "On" : "Off"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* Back to Top Floating Button */}
      <AnimatePresence>
        {showActivityControls && showTopBtn && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md border border-rosegold/50 px-3.5 py-2.5 text-xs font-semibold text-burgundy shadow-lg hover:bg-blush/80 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Top</span>
          </motion.button>
        )}
      </AnimatePresence>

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
                    {stats.percentage}% explored · {foundSecretsCount}/{totalSecrets} treasure clues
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

              <div className="w-full h-2 rounded-full bg-blush overflow-hidden mb-4">
                <div
                  className="h-full bg-gradient-to-r from-pink-400 via-rosegold-deep to-burgundy transition-all duration-500"
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>

              <div className="grid grid-cols-1 gap-1 max-h-[48vh] overflow-y-auto pr-1">
                {stats.activities.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => jumpTo(act.id)}
                    className="w-full flex items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs sm:text-sm font-medium hover:bg-blush/60 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2 text-burgundy">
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

              <div className="mt-4 pt-3 border-t border-rosegold/30">
                <p className="text-xs font-semibold text-burgundy mb-1.5">
                  Treasure Hunt Clues ({foundSecretsCount}/{totalSecrets})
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
