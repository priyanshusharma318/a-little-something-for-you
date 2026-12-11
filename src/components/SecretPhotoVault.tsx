"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, KeyRound, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface SecretPhotoVaultProps {
  unlockedIds: string[];
  onUnlock: (id: string) => void;
  onResetVault: () => void;
}

export function SecretPhotoVault({
  unlockedIds,
  onUnlock,
  onResetVault,
}: SecretPhotoVaultProps) {
  const cards = birthdayConfig.vault.cards;
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState(false);

  const handleCardClick = (id: string, requiresCode: boolean) => {
    if (unlockedIds.includes(id) || requiresCode) return;
    soundEngine.playSparkle();
    fireMiniConfetti(0.5, 0.55);
    onUnlock(id);
  };

  const handleCodeSubmit = (e: React.FormEvent, cardId: string, expected: string) => {
    e.preventDefault();
    if (codeInput.trim() === expected) {
      setCodeError(false);
      setCodeInput("");
      soundEngine.playCelebration();
      fireMiniConfetti(0.5, 0.55);
      onUnlock(cardId);
    } else {
      setCodeError(true);
      soundEngine.playBoing();
    }
  };

  return (
    <SectionWrapper
      id="vault"
      chapter="Chapter 08 · Secret Vault"
      title={birthdayConfig.vault.title}
      subtitle={birthdayConfig.vault.subtitle}
      completed={unlockedIds.length >= cards.length}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-white/85 border border-rosegold/40 px-4 py-1.5 text-xs sm:text-sm font-medium text-burgundy">
          Unlocked: <strong className="tabular-nums">{unlockedIds.length} / {cards.length}</strong>
        </span>

        {unlockedIds.length > 0 && (
          <button
            type="button"
            onClick={onResetVault}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-rosegold/35 px-3.5 py-1.5 text-xs font-medium text-burgundy-soft hover:text-burgundy cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Lock vault again
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => {
          const isUnlocked = unlockedIds.includes(card.id);

          return (
            <div
              key={card.id}
              className="rounded-3xl bg-white/85 border border-rosegold/45 overflow-hidden shadow-md flex flex-col"
            >
              <div className="relative aspect-[4/4.4] w-full bg-cream overflow-hidden">
                <AnimatePresence mode="wait">
                  {isUnlocked ? (
                    <motion.div
                      key="unlocked"
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.45 }}
                      className="relative w-full h-full"
                    >
                      <Image
                        src={card.imageUrl}
                        alt={card.revealMessage}
                        fill
                        sizes="(max-width: 640px) 90vw, 24vw"
                        className="object-cover object-top"
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="locked"
                      exit={{ opacity: 0, scale: 1.06 }}
                      className="w-full h-full bg-gradient-to-br from-blush via-cream to-lavender flex flex-col items-center justify-center p-5 text-center"
                    >
                      <div className="w-14 h-14 rounded-full bg-white border border-rosegold/55 flex items-center justify-center shadow-sm mb-3">
                        {card.requiresCode ? (
                          <KeyRound className="w-6 h-6 text-burgundy" />
                        ) : (
                          <Lock className="w-6 h-6 text-burgundy" />
                        )}
                      </div>

                      <p className="font-serif text-lg font-bold text-burgundy mb-1">
                        {card.label}
                      </p>
                      <p className="text-xs text-burgundy-soft mb-4">{card.coverNote}</p>

                      {card.requiresCode ? (
                        <form
                          onSubmit={(e) =>
                            handleCodeSubmit(e, card.id, card.passcode ?? "12")
                          }
                          className="w-full space-y-2"
                        >
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            value={codeInput}
                            onChange={(e) => {
                              setCodeInput(e.target.value);
                              setCodeError(false);
                            }}
                            placeholder="Enter 12"
                            aria-label="Enter birthday month passcode"
                            className="w-full rounded-full bg-white border border-rosegold/60 px-3 py-1.5 text-center text-xs font-semibold text-burgundy focus:outline-none focus:ring-2 focus:ring-burgundy"
                          />
                          <button
                            type="submit"
                            className="w-full rounded-full bg-burgundy text-white py-1.5 text-xs font-semibold cursor-pointer hover:bg-burgundy-soft"
                          >
                            Unlock
                          </button>
                          {codeError && (
                            <p className="text-[11px] text-rose-600">Hint: December is month 12 ✨</p>
                          )}
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCardClick(card.id, false)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-burgundy text-white px-5 py-2 text-xs font-semibold cursor-pointer hover:bg-burgundy-soft shadow-sm"
                        >
                          <Unlock className="w-3.5 h-3.5" />
                          <span>Open Card</span>
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="p-4 text-center min-h-[68px] flex items-center justify-center">
                <p className="font-handwritten text-xl text-burgundy leading-tight">
                  {isUnlocked ? card.revealMessage : "Locked keepsake ✨"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </SectionWrapper>
  );
}
