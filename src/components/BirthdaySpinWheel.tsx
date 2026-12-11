"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface BirthdaySpinWheelProps {
  spunCount: number;
  onSpinComplete: () => void;
}

export function BirthdaySpinWheel({ spunCount, onSpinComplete }: BirthdaySpinWheelProps) {
  const segments = birthdayConfig.spinWheel.segments;
  const sliceAngle = 360 / segments.length;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [resultIndex, setResultIndex] = useState<number | null>(null);

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setResultIndex(null);
    soundEngine.playFlip();

    const chosen = Math.floor(Math.random() * segments.length);
    // Top pointer is at 0deg; slice i center sits at i * sliceAngle + sliceAngle / 2
    const targetOffset = 360 - (chosen * sliceAngle + sliceAngle / 2);
    const currentMod = rotation % 360;
    const extraSpins = 5 * 360;
    const nextRotation = rotation + extraSpins + ((targetOffset - currentMod + 360) % 360);

    setRotation(nextRotation);

    window.setTimeout(() => {
      setSpinning(false);
      setResultIndex(chosen);
      soundEngine.playCelebration();
      fireMiniConfetti(0.5, 0.55);
      onSpinComplete();
    }, 3600);
  };

  const activeResult = resultIndex !== null ? segments[resultIndex] : null;

  return (
    <SectionWrapper
      id="spin-wheel"
      chapter="Chapter 14 · Spin Wheel"
      title={birthdayConfig.spinWheel.title}
      subtitle={birthdayConfig.spinWheel.subtitle}
      completed={spunCount > 0}
    >
      <div className="flex flex-col items-center text-center space-y-6">
        {/* Pointer + SVG Wheel */}
        <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
          {/* Top Pointer */}
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-burgundy drop-shadow"
          />

          <motion.div
            animate={{ rotate: rotation }}
            transition={{ duration: 3.5, ease: [0.18, 0.85, 0.25, 1] }}
            className="w-full h-full rounded-full shadow-2xl border-4 border-white overflow-hidden"
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              {segments.map((seg, idx) => {
                const startDeg = idx * sliceAngle - 90;
                const endDeg = startDeg + sliceAngle;
                const startRad = (startDeg * Math.PI) / 180;
                const endRad = (endDeg * Math.PI) / 180;
                const x1 = 100 + 100 * Math.cos(startRad);
                const y1 = 100 + 100 * Math.sin(startRad);
                const x2 = 100 + 100 * Math.cos(endRad);
                const y2 = 100 + 100 * Math.sin(endRad);

                const midDeg = idx * sliceAngle + sliceAngle / 2 - 90;
                const midRad = (midDeg * Math.PI) / 180;
                const tx = 100 + 60 * Math.cos(midRad);
                const ty = 100 + 60 * Math.sin(midRad);

                return (
                  <g key={seg.id}>
                    <path
                      d={`M100,100 L${x1},${y1} A100,100 0 0,1 ${x2},${y2} Z`}
                      fill={seg.color}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={tx}
                      y={ty}
                      fill="#581833"
                      fontSize="7.2"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      transform={`rotate(${midDeg + 90}, ${tx}, ${ty})`}
                    >
                      {seg.label}
                    </text>
                  </g>
                );
              })}
              <circle cx="100" cy="100" r="16" fill="#581833" stroke="#fff" strokeWidth="3" />
            </svg>
          </motion.div>
        </div>

        <button
          type="button"
          disabled={spinning}
          onClick={handleSpin}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-burgundy via-burgundy-soft to-rosegold-deep px-8 py-3.5 text-sm sm:text-base font-semibold text-white shadow-lg cursor-pointer disabled:opacity-60"
        >
          {activeResult ? <RotateCcw className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
          <span>{spinning ? "Spinning..." : activeResult ? "Spin Again" : "Spin the Wheel ✨"}</span>
        </button>

        {/* Result Card */}
        <AnimatePresence mode="wait">
          {activeResult && (
            <motion.div
              key={activeResult.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-lg rounded-3xl bg-white/90 border border-rosegold/55 p-6 shadow-md space-y-3"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-rosegold-deep">
                {activeResult.resultTitle}
              </span>

              {activeResult.type === "photo" && activeResult.photoUrl && (
                <div className="relative aspect-[4/4] max-w-xs mx-auto rounded-2xl overflow-hidden border-2 border-white shadow-md">
                  <Image
                    src={activeResult.photoUrl}
                    alt="Hidden photograph revealed by spin wheel"
                    fill
                    sizes="320px"
                    className="object-cover object-top"
                  />
                </div>
              )}

              <p className="font-handwritten text-2xl sm:text-[26px] text-burgundy leading-snug">
                {activeResult.resultText}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </SectionWrapper>
  );
}
