"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Sparkles, RotateCcw } from "lucide-react";
import { birthdayConfig } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface ScratchCardProps {
  revealed: boolean;
  onReveal: () => void;
}

export function ScratchCard({ revealed, onReveal }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const checkCounterRef = useRef(0);
  const [isDone, setIsDone] = useState(revealed);
  const [scratchPercent, setScratchPercent] = useState(revealed ? 100 : 0);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#f3c6d3");
    grad.addColorStop(0.45, "#e2a4a8");
    grad.addColorStop(1, "#d8cdf8");

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Subtle shimmer sparkles on the scratch foil
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(255,245,235,0.35)";
      const x = Math.random() * width;
      const y = Math.random() * height;
      const r = 1 + Math.random() * 2.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#581833";
    ctx.font = "600 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Scratch here ✨", width / 2, height / 2 + 6);
  }, []);

  useEffect(() => {
    if (!isDone) {
      paintFoil();
    }
  }, [isDone, paintFoil]);

  const calculateScratchedRatio = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 0;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16; // sample every 4th pixel for speed
    let sampled = 0;
    for (let i = 3; i < imgData.length; i += step) {
      sampled += 1;
      if (imgData[i] < 40) cleared += 1;
    }
    return sampled > 0 ? Math.round((cleared / sampled) * 100) : 0;
  };

  const completeReveal = () => {
    if (isDone) return;
    setIsDone(true);
    setScratchPercent(100);
    soundEngine.playSparkle();
    fireMiniConfetti(0.5, 0.55);
    onReveal();
  };

  const scratchAt = (clientX: number, clientY: number) => {
    if (isDone) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 42;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };

    checkCounterRef.current += 1;
    if (checkCounterRef.current % 6 === 0) {
      const pct = calculateScratchedRatio();
      setScratchPercent(pct);
      if (pct >= 46) {
        completeReveal();
      }
    }
  };

  return (
    <SectionWrapper
      id="scratch"
      chapter="Chapter 06 · Hidden Note"
      title={birthdayConfig.scratchCard.title}
      subtitle={birthdayConfig.scratchCard.prompt}
      completed={isDone}
    >
      <div className="max-w-lg mx-auto text-center">
        <p className="text-xs uppercase tracking-[0.18em] text-burgundy-soft mb-4">
          {isDone ? "Unlocked ✨" : birthdayConfig.scratchCard.instruction}
        </p>

        <div className="relative rounded-3xl overflow-hidden border-2 border-rosegold/55 shadow-lg bg-gradient-to-br from-white via-blush/55 to-lavender/65 min-h-[210px] flex items-center justify-center p-7">
          {/* Underlying Secret Message */}
          <div className="relative z-0 flex flex-col items-center">
            <Sparkles className="w-6 h-6 text-rosegold-deep mb-3" />
            <p className="font-handwritten text-2xl sm:text-[28px] leading-snug text-burgundy">
              “{birthdayConfig.scratchCard.revealText}”
            </p>
          </div>

          {/* Interactive Scratch Canvas Overlay */}
          {!isDone && (
            <motion.canvas
              ref={canvasRef}
              width={520}
              height={230}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                isDrawingRef.current = true;
                lastPointRef.current = null;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
                lastPointRef.current = null;
              }}
              onPointerCancel={() => {
                isDrawingRef.current = false;
                lastPointRef.current = null;
              }}
              className="absolute inset-0 z-10 w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
            />
          )}
        </div>

        {!isDone ? (
          <div className="mt-4 flex items-center justify-center gap-4 text-xs text-burgundy-soft">
            <span>Scratched: {scratchPercent}%</span>
            {scratchPercent > 10 && (
              <button
                type="button"
                onClick={completeReveal}
                className="underline hover:text-burgundy cursor-pointer"
              >
                Reveal rest
              </button>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                setIsDone(false);
                setScratchPercent(0);
                soundEngine.playFlip();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-4 py-1.5 text-xs font-medium text-burgundy hover:bg-blush/60 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Scratch again
            </button>
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
