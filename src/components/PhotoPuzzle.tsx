"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Shuffle, Eye, CheckCircle2, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface PhotoPuzzleProps {
  photos: PhotoManifestEntry[];
  solved: boolean;
  onSolve: () => void;
}

function createShuffledBoard(gridSize: number): number[] {
  const total = gridSize * gridSize;
  const arr = Array.from({ length: total }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure it starts shuffled (not already solved)
  if (arr.every((val, idx) => val === idx)) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function PhotoPuzzle({ photos, solved, onSolve }: PhotoPuzzleProps) {
  const targetPhoto =
    photos.find((p) => p.imageUrl === birthdayConfig.puzzle.photoUrl) ?? photos[0];

  const [gridSize, setGridSize] = useState<2 | 3>(3);
  const [board, setBoard] = useState<number[]>(() => createShuffledBoard(3));
  const [selectedPos, setSelectedPos] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [justSolved, setJustSolved] = useState(false);

  if (!targetPhoto) return null;

  const isBoardSolved = board.every((tileId, idx) => tileId === idx);

  const resetPuzzle = (nextSize: 2 | 3 = gridSize) => {
    soundEngine.playFlip();
    setGridSize(nextSize);
    setBoard(createShuffledBoard(nextSize));
    setSelectedPos(null);
    setMoves(0);
    setJustSolved(false);
  };

  const handlePieceTap = (positionIdx: number) => {
    if (isBoardSolved) return;

    if (selectedPos === null) {
      soundEngine.playFlip();
      setSelectedPos(positionIdx);
      return;
    }

    if (selectedPos === positionIdx) {
      setSelectedPos(null);
      return;
    }

    const nextBoard = [...board];
    [nextBoard[selectedPos], nextBoard[positionIdx]] = [
      nextBoard[positionIdx],
      nextBoard[selectedPos],
    ];
    setBoard(nextBoard);
    setSelectedPos(null);
    setMoves((m) => m + 1);
    soundEngine.playPop();

    if (nextBoard.every((val, idx) => val === idx)) {
      setJustSolved(true);
      soundEngine.playCelebration();
      fireMiniConfetti(0.5, 0.55);
      onSolve();
    }
  };

  return (
    <SectionWrapper
      id="puzzle"
      chapter="Chapter 07 · Photo Puzzle"
      title={birthdayConfig.puzzle.title}
      subtitle={birthdayConfig.puzzle.subtitle}
      completed={solved || isBoardSolved}
    >
      <div className="max-w-md mx-auto space-y-5 text-center">
        {/* Difficulty & Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-white/85 border border-rosegold/40 p-1">
            <button
              type="button"
              onClick={() => resetPuzzle(2)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                gridSize === 2 ? "bg-burgundy text-white" : "text-burgundy-soft"
              }`}
            >
              Easy (2×2)
            </button>
            <button
              type="button"
              onClick={() => resetPuzzle(3)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold cursor-pointer transition-colors ${
                gridSize === 3 ? "bg-burgundy text-white" : "text-burgundy-soft"
              }`}
            >
              Classic (3×3)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full bg-white/85 border border-rosegold/40 px-3 py-1.5 text-xs font-medium text-burgundy hover:bg-blush/60 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showHint ? "Hide guide" : "Preview"}</span>
            </button>

            <button
              type="button"
              onClick={() => resetPuzzle(gridSize)}
              className="inline-flex items-center gap-1 rounded-full bg-white/85 border border-rosegold/40 px-3 py-1.5 text-xs font-medium text-burgundy hover:bg-blush/60 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>

        {/* Puzzle Grid or Solved Full Photo */}
        <div className="relative aspect-square w-full rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-cream">
          {isBoardSolved ? (
            <motion.div
              initial={{ scale: 0.96, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative w-full h-full"
            >
              <Image
                src={targetPhoto.imageUrl}
                alt={targetPhoto.alt}
                fill
                sizes="(max-width: 640px) 90vw, 440px"
                className="object-cover"
              />
            </motion.div>
          ) : (
            <div
              className="w-full h-full grid gap-1 p-1 bg-blush/40"
              style={{
                gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
              }}
            >
              {board.map((tileId, posIdx) => {
                const row = Math.floor(tileId / gridSize);
                const col = tileId % gridSize;
                const posX = gridSize > 1 ? (col / (gridSize - 1)) * 100 : 0;
                const posY = gridSize > 1 ? (row / (gridSize - 1)) * 100 : 0;
                const isSelected = selectedPos === posIdx;

                return (
                  <button
                    key={posIdx}
                    type="button"
                    onClick={() => handlePieceTap(posIdx)}
                    aria-label={`Puzzle piece at position ${posIdx + 1}`}
                    aria-pressed={isSelected}
                    className={`relative w-full h-full rounded-lg overflow-hidden cursor-pointer transition-transform focus:outline-none touch-manipulation ${
                      isSelected
                        ? "ring-3 ring-burgundy scale-[0.94] z-10 shadow-lg"
                        : "hover:opacity-95"
                    }`}
                    style={{
                      backgroundImage: `url("${targetPhoto.imageUrl}")`,
                      backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
                      backgroundPosition: `${posX}% ${posY}%`,
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Optional Reference Preview Overlay */}
          <AnimatePresence>
            {showHint && !isBoardSolved && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowHint(false)}
                className="absolute inset-0 z-20 bg-black/45 p-4 flex items-center justify-center cursor-pointer"
              >
                <div className="relative w-3/4 h-3/4 rounded-xl overflow-hidden border-2 border-white shadow-2xl">
                  <Image
                    src={targetPhoto.imageUrl}
                    alt="Puzzle guide preview"
                    fill
                    sizes="320px"
                    className="object-cover"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Status / Replay */}
        {isBoardSolved ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <p className="inline-flex items-center gap-2 font-handwritten text-2xl text-burgundy">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>
                {justSolved ? birthdayConfig.puzzle.solvedMessage : "Puzzle solved!"} ({moves} swaps)
              </span>
            </p>
            <div>
              <button
                type="button"
                onClick={() => resetPuzzle(gridSize)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-5 py-2 text-xs font-semibold text-burgundy hover:bg-blush/60 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Play Again
              </button>
            </div>
          </motion.div>
        ) : (
          <p className="text-xs text-burgundy-soft">
            Tap any two pieces to swap them · Swaps made: <strong className="tabular-nums">{moves}</strong>
          </p>
        )}
      </div>
    </SectionWrapper>
  );
}
