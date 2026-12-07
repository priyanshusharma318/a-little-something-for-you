"use client";

import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Sparkles, ChevronDown } from "lucide-react";
import { birthdayConfig, SecretSurpriseItem } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import {
  BirthdayProgress,
  defaultProgress,
  loadProgress,
  resetProgressStorage,
  saveProgress,
} from "@/lib/storage";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { CountdownScreen, CountdownRemaining } from "@/components/CountdownScreen";
import { MidnightSurprise } from "@/components/MidnightSurprise";
import { FloatingControls } from "@/components/FloatingControls";
import { PopBalloons } from "@/components/PopBalloons";
import { BirthdayCake } from "@/components/BirthdayCake";
import { AboutYouCards } from "@/components/AboutYouCards";
import { KnowMeQuiz } from "@/components/KnowMeQuiz";
import { MemoryCorner } from "@/components/MemoryCorner";
import { ScratchCard } from "@/components/ScratchCard";
import { MysteryDoor } from "@/components/MysteryDoor";
import { SecretLetter } from "@/components/SecretLetter";
import { DontClickButton } from "@/components/DontClickButton";
import { SecretModal, SecretTrigger } from "@/components/SecretSurprises";
import { FinalSurprise } from "@/components/FinalSurprise";

function computeRemaining(targetEpoch: number): CountdownRemaining {
  const totalMs = Math.max(0, targetEpoch - Date.now());
  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { totalMs, days, hours, minutes, seconds };
}

const emptySubscribe = () => () => {};

export default function HomePage() {
  const targetEpoch = Date.parse(birthdayConfig.targetDateISO);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const initialPreview = useSyncExternalStore(
    emptySubscribe,
    () => new URLSearchParams(window.location.search).get("preview"),
    () => null
  );

  const [previewOverride, setPreviewOverride] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<CountdownRemaining>(() =>
    typeof window === "undefined"
      ? { totalMs: 1, days: 0, hours: 0, minutes: 0, seconds: 0 }
      : computeRemaining(targetEpoch)
  );
  const [progress, setProgress] = useState<BirthdayProgress>(() =>
    typeof window === "undefined" ? defaultProgress : loadProgress()
  );
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [activeSecret, setActiveSecret] = useState<SecretSurpriseItem | null>(null);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemaining(computeRemaining(targetEpoch));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [targetEpoch]);

  const updateProgress = useCallback(
    (updater: (prev: BirthdayProgress) => BirthdayProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        saveProgress(next);
        return next;
      });
    },
    []
  );

  const handleToggleBgm = () => {
    const playing = soundEngine.toggleBgm();
    setBgmPlaying(playing);
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    soundEngine.setSfxEnabled(next);
    setSfxEnabled(next);
  };

  const handleResetAll = () => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
  };

  const handleDiscoverSecret = (item: SecretSurpriseItem) => {
    setActiveSecret(item);
    updateProgress((prev) =>
      prev.foundSecrets.includes(item.id)
        ? prev
        : { ...prev, foundSecrets: [...prev.foundSecrets, item.id] }
    );
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-dreamy flex items-center justify-center">
        <div className="flex items-center gap-2 text-burgundy-soft font-handwritten text-2xl">
          <Sparkles className="w-5 h-5 text-rosegold-deep animate-pulse" />
          <span>Loading something special...</span>
        </div>
      </div>
    );
  }

  const previewMode = previewOverride ?? initialPreview;
  const isMidnightReached = remaining.totalMs <= 0;
  const isUnlocked =
    previewMode === "countdown"
      ? false
      : previewMode === "birthday" ||
        previewMode === "midnight" ||
        birthdayConfig.forceUnlock ||
        isMidnightReached;

  const showMidnightIntro =
    isUnlocked && (previewMode === "midnight" || !progress.enteredExperience);

  return (
    <div className="relative min-h-screen bg-dreamy">
      <AmbientBackdrop showBalloons={true} />

      <FloatingControls
        progress={progress}
        bgmPlaying={bgmPlaying}
        sfxEnabled={sfxEnabled}
        onToggleBgm={handleToggleBgm}
        onToggleSfx={handleToggleSfx}
        onResetAll={handleResetAll}
        showActivityControls={isUnlocked && !showMidnightIntro}
      />

      {!isUnlocked && <CountdownScreen remaining={remaining} />}

      {isUnlocked && showMidnightIntro && (
        <MidnightSurprise
          onEnter={() => {
            setBgmPlaying(soundEngine.isBgmEnabled());
            if (previewMode === "midnight") {
              setPreviewOverride("birthday");
            }
            updateProgress((prev) => ({ ...prev, enteredExperience: true }));
          }}
        />
      )}

      {isUnlocked && !showMidnightIntro && (
        <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-24 pb-20">
          {/* Hero Welcome Header */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75 }}
            className="relative text-center py-10 sm:py-14"
          >
            {/* Secret #1: Star tucked near top-right of hero */}
            <div className="absolute top-4 right-2 sm:right-10">
              <SecretTrigger
                secretId="secret-star"
                foundSecrets={progress.foundSecrets}
                onDiscover={handleDiscoverSecret}
              />
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-white/80 border border-rosegold/45 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-burgundy-soft shadow-xs mb-5">
              <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
              <span>Happy Birthday · 12 December 2026</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-6xl font-bold text-burgundy tracking-tight mb-4">
              A Little Something For You
            </h1>

            <p className="font-handwritten text-2xl sm:text-3xl text-burgundy-soft max-w-2xl mx-auto leading-snug mb-8">
              Take your time, tap around, and enjoy every little corner made for your day.
            </p>

            <a
              href="#balloons"
              className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/50 px-6 py-3 text-sm font-semibold text-burgundy shadow-sm hover:bg-blush/70 transition-colors"
            >
              <span>Start exploring</span>
              <ChevronDown className="w-4 h-4" />
            </a>
          </motion.section>

          {/* 1. Pop the Balloons */}
          <PopBalloons
            poppedIds={progress.poppedBalloons}
            onPop={(id) =>
              updateProgress((prev) =>
                prev.poppedBalloons.includes(id)
                  ? prev
                  : { ...prev, poppedBalloons: [...prev.poppedBalloons, id] }
              )
            }
            onResetBalloons={() =>
              updateProgress((prev) => ({ ...prev, poppedBalloons: [] }))
            }
          />

          {/* 2. Birthday Cake */}
          <BirthdayCake
            wished={progress.cakeWished}
            onWishMade={() =>
              updateProgress((prev) => ({ ...prev, cakeWished: true }))
            }
          />

          {/* 3. A Little About You */}
          <AboutYouCards
            flippedIds={progress.flippedCards}
            onFlip={(id) =>
              updateProgress((prev) => ({
                ...prev,
                flippedCards: prev.flippedCards.includes(id)
                  ? prev.flippedCards.filter((item) => item !== id)
                  : [...prev.flippedCards, id],
              }))
            }
          />

          {/* 4. How Well Do You Know Me? + Secret #3 Gift */}
          <div className="relative">
            <div className="absolute top-16 right-4 sm:right-8 z-20">
              <SecretTrigger
                secretId="secret-gift"
                foundSecrets={progress.foundSecrets}
                onDiscover={handleDiscoverSecret}
              />
            </div>
            <KnowMeQuiz
              completed={progress.quizCompleted}
              onComplete={() =>
                updateProgress((prev) => ({ ...prev, quizCompleted: true }))
              }
            />
          </div>

          {/* 5. A Little Memory Corner + Secret #2 Heart */}
          <div className="relative">
            <div className="absolute bottom-14 left-4 sm:left-8 z-20">
              <SecretTrigger
                secretId="secret-heart"
                foundSecrets={progress.foundSecrets}
                onDiscover={handleDiscoverSecret}
              />
            </div>
            <MemoryCorner
              viewedIds={progress.viewedMemories}
              onViewMemory={(id) =>
                updateProgress((prev) =>
                  prev.viewedMemories.includes(id)
                    ? prev
                    : { ...prev, viewedMemories: [...prev.viewedMemories, id] }
                )
              }
            />
          </div>

          {/* 6. Scratch to Reveal */}
          <ScratchCard
            revealed={progress.scratchRevealed}
            onReveal={() =>
              updateProgress((prev) => ({ ...prev, scratchRevealed: true }))
            }
          />

          {/* 7. Mystery Door + Secret #4 Flower */}
          <div className="relative">
            <div className="absolute bottom-16 right-5 sm:right-10 z-20">
              <SecretTrigger
                secretId="secret-flower"
                foundSecrets={progress.foundSecrets}
                onDiscover={handleDiscoverSecret}
              />
            </div>
            <MysteryDoor
              opened={progress.doorOpened}
              onOpen={() =>
                updateProgress((prev) => ({ ...prev, doorOpened: true }))
              }
            />
          </div>

          {/* 8. Secret Letter */}
          <SecretLetter
            read={progress.letterRead}
            onReadComplete={() => {
              setBgmPlaying(soundEngine.isBgmEnabled());
              updateProgress((prev) => ({ ...prev, letterRead: true }));
            }}
          />

          {/* 9. Don't Click Button */}
          <DontClickButton
            clickCount={progress.dontClickCount}
            onClicked={() =>
              updateProgress((prev) => ({
                ...prev,
                dontClickCount: prev.dontClickCount + 1,
              }))
            }
          />

          {/* 10. Final Surprise */}
          <FinalSurprise
            opened={progress.finalOpened}
            onOpen={() =>
              updateProgress((prev) => ({ ...prev, finalOpened: true }))
            }
          />

          <footer className="pt-8 text-center text-xs text-burgundy-soft/80">
            <p>
              Secrets discovered: {progress.foundSecrets.length} /{" "}
              {birthdayConfig.secretSurprises.length} · Progress is saved automatically on this device.
            </p>
          </footer>
        </main>
      )}

      <SecretModal
        activeSecret={activeSecret}
        onClose={() => setActiveSecret(null)}
      />
    </div>
  );
}
