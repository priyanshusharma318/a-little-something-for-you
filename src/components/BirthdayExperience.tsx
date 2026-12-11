"use client";

import { useEffect, useState, useCallback, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "framer-motion";
import { Sparkles } from "lucide-react";
import { birthdayConfig, SecretSurpriseItem } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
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
import { CinematicIntro } from "@/components/CinematicIntro";
import {
  CinematicScrollStory,
  CinematicLetterTransition,
} from "@/components/CinematicScrollStory";
import { MemoryCorner } from "@/components/MemoryCorner";
import { PhotoFlipbook } from "@/components/PhotoFlipbook";
import { MemoryCinema } from "@/components/MemoryCinema";
import { PhotoMosaic } from "@/components/PhotoMosaic";
import { PhotoCurtainReveal } from "@/components/PhotoCurtainReveal";
import { PhotoPuzzle } from "@/components/PhotoPuzzle";
import { SecretPhotoVault } from "@/components/SecretPhotoVault";
import { PopBalloons } from "@/components/PopBalloons";
import { BirthdayCake } from "@/components/BirthdayCake";
import { AboutYouCards } from "@/components/AboutYouCards";
import { LittleThingsAboutYou } from "@/components/LittleThingsAboutYou";
import { ComplimentGenerator } from "@/components/ComplimentGenerator";
import { KnowMeQuiz } from "@/components/KnowMeQuiz";
import { BirthdayWishJar } from "@/components/BirthdayWishJar";
import { ConstellationWishes } from "@/components/ConstellationWishes";
import { OpenWhenLetters } from "@/components/OpenWhenLetters";
import { BirthdaySpinWheel } from "@/components/BirthdaySpinWheel";
import { ChooseAdventure } from "@/components/ChooseAdventure";
import { MysteryPhotoReveal } from "@/components/MysteryPhotoReveal";
import { ScratchCard } from "@/components/ScratchCard";
import { ScratchPhotoCard } from "@/components/ScratchPhotoCard";
import { MysteryDoor } from "@/components/MysteryDoor";
import { SecretLetter } from "@/components/SecretLetter";
import { ProjectSixFigures } from "@/components/six-figures/ProjectSixFigures";
import { BeyondRealityTab } from "@/components/beyond-reality/ExperienceControls";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";

const ExperienceLauncher = dynamic(
  () =>
    import("@/components/beyond-reality/ExperienceLauncher").then(
      (m) => m.ExperienceLauncher
    ),
  { ssr: false }
);

const ASCIIPortrait = dynamic(
  () =>
    import("@/components/beyond-reality/ASCIIPortrait").then(
      (m) => m.ASCIIPortrait
    ),
  { ssr: false }
);
import { DontClickButton } from "@/components/DontClickButton";
import { SecretModal, SecretTrigger } from "@/components/SecretSurprises";
import { FinalSurprise } from "@/components/FinalSurprise";
import { DevPreviewStage, DevPreviewToolbar } from "@/components/DevPreviewToolbar";

const IS_DEV = process.env.NODE_ENV === "development";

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

interface BirthdayExperienceProps {
  photos: PhotoManifestEntry[];
}

export function BirthdayExperience({ photos }: BirthdayExperienceProps) {
  const targetEpoch = Date.parse(birthdayConfig.targetDateISO);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const queryPreview = useSyncExternalStore(
    emptySubscribe,
    () => new URLSearchParams(window.location.search).get("preview"),
    () => null
  );

  const [devStage, setDevStage] = useState<DevPreviewStage | null>(null);
  const [remaining, setRemaining] = useState<CountdownRemaining>(() =>
    typeof window === "undefined"
      ? { totalMs: 1, days: 0, hours: 0, minutes: 0, seconds: 0 }
      : computeRemaining(targetEpoch)
  );
  const [liveProgress, setLiveProgress] = useState<BirthdayProgress>(() =>
    typeof window === "undefined" ? defaultProgress : loadProgress(false)
  );
  const [previewProgress, setPreviewProgress] = useState<BirthdayProgress>(() =>
    typeof window === "undefined" ? defaultProgress : loadProgress(true)
  );
  const [bgmPlaying, setBgmPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [activeSecret, setActiveSecret] = useState<SecretSurpriseItem | null>(null);
  const [showBeyondReality, setShowBeyondReality] = useState(false);
  const [beyondTab, setBeyondTab] = useState<BeyondRealityTab>("bloom-portrait");

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemaining(computeRemaining(targetEpoch));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [targetEpoch]);

  // Preview mode is strictly gated to dev (`NODE_ENV === "development"`) unless forceUnlock is intentionally set.
  const effectiveStage: DevPreviewStage =
    devStage ??
    (IS_DEV && queryPreview === "beyond-reality"
      ? "beyond-reality"
      : IS_DEV && queryPreview === "birthday"
      ? "unlocked"
      : IS_DEV && queryPreview === "midnight"
      ? "midnight"
      : birthdayConfig.forceUnlock
      ? "unlocked"
      : "real");

  const isPreviewActive = effectiveStage !== "real";
  const progress = isPreviewActive ? previewProgress : liveProgress;

  const updateProgress = useCallback(
    (updater: (prev: BirthdayProgress) => BirthdayProgress) => {
      if (isPreviewActive) {
        setPreviewProgress((prev) => {
          const next = updater(prev);
          saveProgress(next, true);
          return next;
        });
      } else {
        setLiveProgress((prev) => {
          const next = updater(prev);
          saveProgress(next, false);
          return next;
        });
      }
    },
    [isPreviewActive]
  );

  const handleToggleBgm = () => {
    const playing = soundEngine.toggleBgm();
    setBgmPlaying(playing);
    if (playing && muted) {
      soundEngine.setMuted(false);
      setMuted(false);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    soundEngine.setMuted(nextMuted);
    setMuted(nextMuted);
  };

  const handleChangeVolume = (val: number) => {
    setVolume(val);
    soundEngine.setVolume(val);
    if (val > 0 && muted) {
      soundEngine.setMuted(false);
      setMuted(false);
    } else if (val === 0 && !muted) {
      soundEngine.setMuted(true);
      setMuted(true);
    }
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    soundEngine.setSfxEnabled(next);
    setSfxEnabled(next);
  };

  const handleResetAll = () => {
    const fresh = resetProgressStorage(isPreviewActive);
    if (isPreviewActive) {
      setPreviewProgress(fresh);
    } else {
      setLiveProgress(fresh);
    }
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

  const isMidnightReached = remaining.totalMs <= 0;
  const isUnlocked =
    effectiveStage === "unlocked" ||
    effectiveStage === "midnight" ||
    effectiveStage === "beyond-reality" ||
    isMidnightReached;

  const isBeyondRealityScreen =
    effectiveStage === "beyond-reality" || showBeyondReality;

  const showMidnightIntro =
    isUnlocked &&
    !isBeyondRealityScreen &&
    (effectiveStage === "midnight" ||
      (effectiveStage === "real" && !progress.enteredExperience));

  return (
    <MotionConfig reducedMotion="user">
      {isBeyondRealityScreen ? (
        <div className="relative min-h-screen bg-black">
          <ExperienceLauncher
            photos={photos}
            initialTab={beyondTab}
            onExitToBirthdaySite={() => {
              setShowBeyondReality(false);
              if (effectiveStage === "beyond-reality") {
                setDevStage("unlocked");
              }
            }}
          />
          {IS_DEV && (
            <DevPreviewToolbar
              stage={effectiveStage}
              onChangeStage={(nextStage) => {
                setShowBeyondReality(nextStage === "beyond-reality");
                setDevStage(nextStage);
              }}
              onResetPreview={() => setPreviewProgress(resetProgressStorage(true))}
            />
          )}
        </div>
      ) : (
      <div className="relative min-h-screen bg-dreamy">
        <AmbientBackdrop showBalloons={true} />

        <FloatingControls
          progress={progress}
          bgmPlaying={bgmPlaying}
          muted={muted}
          volume={volume}
          sfxEnabled={sfxEnabled}
          onToggleBgm={handleToggleBgm}
          onToggleMute={handleToggleMute}
          onChangeVolume={handleChangeVolume}
          onToggleSfx={handleToggleSfx}
          onResetAll={handleResetAll}
          showActivityControls={isUnlocked && !showMidnightIntro}
        />

        {!isUnlocked && <CountdownScreen remaining={remaining} />}

        {isUnlocked && showMidnightIntro && (
          <MidnightSurprise
            onEnter={() => {
              setBgmPlaying(soundEngine.isBgmEnabled());
              if (effectiveStage === "midnight") {
                setDevStage("unlocked");
              }
              updateProgress((prev) => ({ ...prev, enteredExperience: true }));
            }}
          />
        )}

        {isUnlocked && !showMidnightIntro && (
          <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-20 pb-20">
            {/* Cinematic Full-Screen Opening */}
            <CinematicIntro
              foundSecrets={progress.foundSecrets}
              onDiscoverSecret={handleDiscoverSecret}
              bgmPlaying={bgmPlaying}
              onToggleBgm={handleToggleBgm}
            />

            {/* Chapter 01: Pinned Photo Scroll Storytelling */}
            <CinematicScrollStory photos={photos} />

            {/* Chapter 02: Memory Wall (5 photos) + Clue 3 Heart */}
            <div className="relative">
              <div className="absolute bottom-14 left-4 sm:left-8 z-20">
                <SecretTrigger
                  secretId="secret-heart"
                  foundSecrets={progress.foundSecrets}
                  onDiscover={handleDiscoverSecret}
                />
              </div>
              <MemoryCorner
                photos={photos}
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

            {/* Chapter 03: Interactive Photo Album (5 photos) */}
            <PhotoFlipbook
              photos={photos}
              visited={progress.flipbookVisited}
              onVisit={() =>
                updateProgress((prev) => ({ ...prev, flipbookVisited: true }))
              }
            />

            {/* Chapter 04: Memory Cinema (5 photos) */}
            <MemoryCinema
              photos={photos}
              watched={progress.cinemaWatched}
              onWatch={() =>
                updateProgress((prev) => ({ ...prev, cinemaWatched: true }))
              }
            />

            {/* Chapter 05: Photo Mosaic (All 15 photos) */}
            <PhotoMosaic
              photos={photos}
              revealed={progress.mosaicRevealed}
              onComplete={() =>
                updateProgress((prev) => ({ ...prev, mosaicRevealed: true }))
              }
            />

            {/* Chapter 06: Photo Reveal Curtain */}
            <PhotoCurtainReveal
              photos={photos}
              opened={progress.curtainOpened}
              onOpen={() =>
                updateProgress((prev) => ({ ...prev, curtainOpened: true }))
              }
            />

            {/* Chapter 07: Interactive Photo Puzzle */}
            <PhotoPuzzle
              photos={photos}
              solved={progress.puzzleSolved}
              onSolve={() =>
                updateProgress((prev) => ({ ...prev, puzzleSolved: true }))
              }
            />

            {/* Chapter 08: Secret Photo Vault */}
            <SecretPhotoVault
              unlockedIds={progress.vaultUnlockedIds}
              onUnlock={(id) =>
                updateProgress((prev) =>
                  prev.vaultUnlockedIds.includes(id)
                    ? prev
                    : { ...prev, vaultUnlockedIds: [...prev.vaultUnlockedIds, id] }
                )
              }
              onResetVault={() =>
                updateProgress((prev) => ({ ...prev, vaultUnlockedIds: [] }))
              }
            />

            {/* Balloon Popping Game */}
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

            {/* Interactive Birthday Cake */}
            <BirthdayCake
              wished={progress.cakeWished}
              onWishMade={() =>
                updateProgress((prev) => ({ ...prev, cakeWished: true }))
              }
            />

            {/* 10 Flip Compliment Cards */}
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

            {/* Little Things I Appreciate */}
            <LittleThingsAboutYou
              viewedIds={progress.littleThingsViewed}
              onViewItem={(id) =>
                updateProgress((prev) =>
                  prev.littleThingsViewed.includes(id)
                    ? prev
                    : { ...prev, littleThingsViewed: [...prev.littleThingsViewed, id] }
                )
              }
            />

            {/* 20-Item Compliment Generator */}
            <ComplimentGenerator
              seenIndices={progress.complimentsSeen}
              onRevealCompliment={(idx) =>
                updateProgress((prev) =>
                  prev.complimentsSeen.includes(idx)
                    ? prev
                    : { ...prev, complimentsSeen: [...prev.complimentsSeen, idx] }
                )
              }
            />

            {/* Know Me Quiz + Clue 2 Gift */}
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

            {/* Birthday Wish Jar + Clue 4 Sparkles */}
            <div className="relative">
              <div className="absolute top-16 left-4 sm:left-8 z-20">
                <SecretTrigger
                  secretId="secret-sparkles"
                  foundSecrets={progress.foundSecrets}
                  onDiscover={handleDiscoverSecret}
                />
              </div>
              <BirthdayWishJar
                seenIndices={progress.wishJarSeenIndices}
                onPickWish={(idx) =>
                  updateProgress((prev) =>
                    prev.wishJarSeenIndices.includes(idx)
                      ? prev
                      : { ...prev, wishJarSeenIndices: [...prev.wishJarSeenIndices, idx] }
                  )
                }
                onResetJar={() =>
                  updateProgress((prev) => ({ ...prev, wishJarSeenIndices: [] }))
                }
              />
            </div>

            {/* Sky Full of Wishes (10 Stars) */}
            <ConstellationWishes
              litStarIds={progress.litStars}
              onLightStar={(id) =>
                updateProgress((prev) =>
                  prev.litStars.includes(id)
                    ? prev
                    : { ...prev, litStars: [...prev.litStars, id] }
                )
              }
            />

            {/* Open When Letters */}
            <OpenWhenLetters
              openedIds={progress.openWhenIds}
              onOpenEnvelope={(id) =>
                updateProgress((prev) =>
                  prev.openWhenIds.includes(id)
                    ? prev
                    : { ...prev, openWhenIds: [...prev.openWhenIds, id] }
                )
              }
              onResetEnvelopes={() =>
                updateProgress((prev) => ({ ...prev, openWhenIds: [] }))
              }
            />

            {/* Birthday Spin Wheel */}
            <BirthdaySpinWheel
              spunCount={progress.wheelSpunCount}
              onSpinComplete={() =>
                updateProgress((prev) => ({
                  ...prev,
                  wheelSpunCount: prev.wheelSpunCount + 1,
                }))
              }
            />

            {/* Choose Your Adventure */}
            <ChooseAdventure
              completed={progress.adventureCompleted}
              onComplete={() =>
                updateProgress((prev) => ({ ...prev, adventureCompleted: true }))
              }
            />

            {/* Mystery Gift Box -> Photo Reveal */}
            <MysteryPhotoReveal
              photos={photos}
              revealed={progress.mysteryPhotoRevealed}
              onRevealComplete={() =>
                updateProgress((prev) => ({ ...prev, mysteryPhotoRevealed: true }))
              }
            />

            {/* Scratch Card (Message) */}
            <ScratchCard
              revealed={progress.scratchRevealed}
              onReveal={() =>
                updateProgress((prev) => ({ ...prev, scratchRevealed: true }))
              }
            />

            {/* Scratch Photo Card */}
            <ScratchPhotoCard
              photos={photos}
              revealed={progress.scratchPhotoRevealed}
              onReveal={() =>
                updateProgress((prev) => ({ ...prev, scratchPhotoRevealed: true }))
              }
            />

            {/* Mystery Door + Clue 5 Flower */}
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

            {/* Special Chapter: PROJECT: SIX FIGURES */}
            <ProjectSixFigures
              viewedSkills={progress.sixFiguresSkillsViewed}
              careerStarsLit={progress.careerStarsLit}
              futureLetterOpened={progress.futureLetterOpened}
              badgeRevealed={progress.sixFiguresBadgeRevealed}
              challengeCompleted={progress.careerChallengeCompleted}
              onViewSkill={(id) =>
                updateProgress((prev) =>
                  prev.sixFiguresSkillsViewed.includes(id)
                    ? prev
                    : {
                        ...prev,
                        sixFiguresSkillsViewed: [...prev.sixFiguresSkillsViewed, id],
                      }
                )
              }
              onLightCareerStar={(id) =>
                updateProgress((prev) =>
                  prev.careerStarsLit.includes(id)
                    ? prev
                    : { ...prev, careerStarsLit: [...prev.careerStarsLit, id] }
                )
              }
              onOpenFutureLetter={() =>
                updateProgress((prev) => ({ ...prev, futureLetterOpened: true }))
              }
              onRevealBadge={() =>
                updateProgress((prev) => ({ ...prev, sixFiguresBadgeRevealed: true }))
              }
              onCompleteChallenge={() =>
                updateProgress((prev) => ({ ...prev, careerChallengeCompleted: true }))
              }
            />

            <CinematicLetterTransition />

            {/* BEYOND REALITY · Experimental Digital Art & Living ASCII */}
            <section id="living-ascii" className="relative scroll-mt-24 py-12 sm:py-16">
              <div className="rounded-[2.25rem] bg-[#06060b] text-white border border-violet-300/25 shadow-[0_24px_80px_rgba(30,27,75,0.35)] p-6 sm:p-10 space-y-6 font-mono">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-200/15 border border-amber-200/40 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200">
                      BEYOND REALITY · DIGITAL ART
                    </span>
                    <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white mt-2">
                      Living ASCII, 3D Sculptures &amp; Avengers AR Studio
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-400 font-sans mt-1">
                      Explore 3D ASCII, Dot-Matrix, Living ASCII, Multiverse Portal, Hologram HUD, Six Memory Stones &amp; Avengers AR Studio.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ["bloom-portrait", "Flower Bloom"],
                        ["rotation-3d", "3D ASCII"],
                        ["dot-matrix", "Dot Matrix"],
                        ["living-ascii", "Living ASCII Studio"],
                        ["portal", "Multiverse Portal"],
                        ["hologram", "Hologram HUD"],
                        ["stones", "Six Memory Stones"],
                        ["avengers-ar", "Avengers AR Studio"],
                      ] as [BeyondRealityTab, string][]
                    ).map(([tabId, label]) => (
                      <button
                        key={tabId}
                        type="button"
                        onClick={() => {
                          setBeyondTab(tabId);
                          setShowBeyondReality(true);
                          updateProgress((prev) => ({
                            ...prev,
                            beyondRealityTriggered: true,
                          }));
                        }}
                        className="rounded-full bg-zinc-900 hover:bg-amber-200 hover:text-slate-950 border border-zinc-700 px-4 py-2 text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <ASCIIPortrait imageUrl={beyondRealityConfig.sourcePortraitUrl} />
              </div>
            </section>

            {/* The Secret Letter */}
            <SecretLetter
              read={progress.letterRead}
              onReadComplete={() =>
                updateProgress((prev) => ({ ...prev, letterRead: true }))
              }
            />

            {/* Don't Click Button */}
            <DontClickButton
              clickCount={progress.dontClickCount}
              onClicked={() =>
                updateProgress((prev) => ({
                  ...prev,
                  dontClickCount: prev.dontClickCount + 1,
                }))
              }
            />

            {/* Final Surprise — Absolute End Photograph: photo9.jpeg */}
            <FinalSurprise
              opened={progress.finalOpened}
              onOpen={() =>
                updateProgress((prev) => ({ ...prev, finalOpened: true }))
              }
              onRestartExperience={() => {
                updateProgress((prev) => ({ ...prev, finalOpened: false }));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />

            <footer className="pt-8 text-center text-xs text-burgundy-soft/80">
              <p>
                Treasure Hunt: {progress.foundSecrets.length} /{" "}
                {birthdayConfig.secretSurprises.length} clues found · Progress is saved locally on
                this device.
              </p>
            </footer>
          </main>
        )}

        <SecretModal
          activeSecret={activeSecret}
          foundCount={progress.foundSecrets.length}
          onClose={() => setActiveSecret(null)}
        />

        {IS_DEV && (
          <DevPreviewToolbar
            stage={effectiveStage}
            onChangeStage={(nextStage) => {
              setShowBeyondReality(nextStage === "beyond-reality");
              setDevStage(nextStage);
            }}
            onResetPreview={() => setPreviewProgress(resetProgressStorage(true))}
          />
        )}
      </div>
      )}
    </MotionConfig>
  );
}
