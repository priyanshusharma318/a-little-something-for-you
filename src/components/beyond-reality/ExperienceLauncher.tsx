"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { CinematicEffects } from "./CinematicEffects";
import { BeyondRealityTab, ExperienceControls } from "./ExperienceControls";
import { IntroSequence } from "./IntroSequence";

const LoadingPanel = () => (
  <div className="h-[460px] rounded-3xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-xs font-mono text-zinc-400">
    Loading interactive WebGL installation...
  </div>
);

const BloomPortrait = dynamic(
  () => import("./BloomPortrait").then((m) => m.BloomPortrait),
  { ssr: false, loading: LoadingPanel }
);

const ASCIIPortrait = dynamic(
  () => import("./ASCIIPortrait").then((m) => m.ASCIIPortrait),
  { ssr: false, loading: LoadingPanel }
);

const Portrait3D = dynamic(
  () => import("./Portrait3D").then((m) => m.Portrait3D),
  { ssr: false, loading: LoadingPanel }
);

const ParticlePortrait = dynamic(
  () => import("./ParticlePortrait").then((m) => m.ParticlePortrait),
  { ssr: false, loading: LoadingPanel }
);

const ASCIIStudio = dynamic(
  () => import("./ASCIIStudio").then((m) => m.ASCIIStudio),
  { ssr: false, loading: LoadingPanel }
);

const MultiversePortal = dynamic(
  () => import("./MultiversePortal").then((m) => m.MultiversePortal),
  { ssr: false, loading: LoadingPanel }
);

const HologramInterface = dynamic(
  () => import("./HologramInterface").then((m) => m.HologramInterface),
  { ssr: false, loading: LoadingPanel }
);

const MemoryStones = dynamic(
  () => import("./MemoryStones").then((m) => m.MemoryStones),
  { ssr: false, loading: LoadingPanel }
);

const AvengersARExperience = dynamic(
  () => import("./AvengersARExperience").then((m) => m.AvengersARExperience),
  { ssr: false, loading: LoadingPanel }
);

interface ExperienceLauncherProps {
  photos: PhotoManifestEntry[];
  initialTab?: BeyondRealityTab;
  onExitToBirthdaySite: () => void;
}

export function ExperienceLauncher({
  photos,
  initialTab = "bloom-portrait",
  onExitToBirthdaySite,
}: ExperienceLauncherProps) {
  const [activeTab, setActiveTab] = useState<BeyondRealityTab>(initialTab);

  return (
    <CinematicEffects>
      <ExperienceControls
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExitToBirthdaySite={onExitToBirthdaySite}
      />

      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-6 sm:py-10">
        <AnimatePresence mode="wait">
          {activeTab === "bloom-portrait" && (
            <motion.div
              key="tab-bloom-portrait"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-rose-200">
                  Installation 01 · Dreamy Flower &amp; Halo Portrait
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Luminous Blossoms, Petals &amp; Portrait Bloom
                </h1>
              </div>
              <BloomPortrait
                imageUrl={beyondRealityConfig.sourcePortraitUrl}
                showNextButton
                onNextPhase={() => setActiveTab("rotation-3d")}
              />
            </motion.div>
          )}

          {activeTab === "ascii" && (
            <motion.div
              key="tab-ascii"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-amber-200">
                  Installation · Living ASCII Portrait
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Animated Character Reconstruction
                </h1>
              </div>
              <ASCIIPortrait
                imageUrl={beyondRealityConfig.sourcePortraitUrl}
                showNextButton
                onNextPhase={() => setActiveTab("rotation-3d")}
              />
            </motion.div>
          )}

          {activeTab === "rotation-3d" && (
            <motion.div
              key="tab-3d"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-violet-300">
                  Installation 02 · Interactive 3D ASCII Portrait
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Depth-Mapped Character Sculpture &amp; Reconstruction
                </h1>
              </div>
              <Portrait3D
                imageUrl={beyondRealityConfig.sourcePortraitUrl}
                showNextButton
                onNextPhase={() => setActiveTab("dot-matrix")}
              />
            </motion.div>
          )}

          {activeTab === "dot-matrix" && (
            <motion.div
              key="tab-dot"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-rose-200">
                  Installation 03 · Dot-Matrix 3D Sculpture
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Luminous Halftone Reconstruction &amp; Light Scan
                </h1>
              </div>
              <ParticlePortrait
                imageUrl={beyondRealityConfig.sourcePortraitUrl}
                showNextButton
                onNextPhase={() => setActiveTab("living-ascii")}
              />
            </motion.div>
          )}

          {activeTab === "living-ascii" && (
            <motion.div
              key="tab-studio"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-amber-200">
                  Installation 04 · Real-Time Engine
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Living ASCII Image, Video &amp; Webcam Studio
                </h1>
              </div>
              <ASCIIStudio photos={photos} />
            </motion.div>
          )}

          {activeTab === "portal" && (
            <motion.div
              key="tab-portal"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-violet-300">
                  Installation 05 · Cosmic Gateway
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Multiverse Memory Portal
                </h1>
              </div>
              <MultiversePortal
                photos={photos}
                showNextButton
                onNextPhase={() => setActiveTab("hologram")}
              />
            </motion.div>
          )}

          {activeTab === "hologram" && (
            <motion.div
              key="tab-hologram"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-sky-300">
                  Installation 06 · Futuristic HUD Console
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Interactive 3D Hologram Interface
                </h1>
              </div>
              <HologramInterface
                photos={photos}
                showNextButton
                onNextPhase={() => setActiveTab("stones")}
              />
            </motion.div>
          )}

          {activeTab === "stones" && (
            <motion.div
              key="tab-stones"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <div className="font-mono">
                <p className="text-[11px] uppercase tracking-[0.22em] text-amber-200">
                  Installation 07 · Six Awakening Gems
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-white">
                  Six Memory Stones &amp; Convergence
                </h1>
              </div>
              <MemoryStones
                showNextButton
                onNextPhase={() => setActiveTab("avengers-ar")}
              />
            </motion.div>
          )}

          {activeTab === "avengers-ar" && (
            <motion.div
              key="tab-avengers-ar"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="space-y-4"
            >
              <AvengersARExperience />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab("ending")}
                  className="rounded-full bg-amber-200 text-slate-950 hover:bg-white px-5 py-2 text-xs font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Continue to Finale →
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "ending" && (
            <motion.div
              key="tab-ending"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
            >
              <IntroSequence
                onReplayAll={() => setActiveTab("bloom-portrait")}
                onEnterBirthdaySite={onExitToBirthdaySite}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </CinematicEffects>
  );
}
