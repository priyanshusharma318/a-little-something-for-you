"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";
import { SectionWrapper } from "./SectionWrapper";

interface ScratchPhotoCardProps {
  photos: PhotoManifestEntry[];
  revealed: boolean;
  onReveal: () => void;
}

export function ScratchPhotoCard({ photos, revealed, onReveal }: ScratchPhotoCardProps) {
  const targetPhoto = photos[1] ?? photos[0];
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
    grad.addColorStop(0, "#e9d5ff");
    grad.addColorStop(0.5, "#f5d0fe");
    grad.addColorStop(1, "#fbcfe8");

    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.5)" : "rgba(255,245,235,0.35)";
      const x = Math.random() * width;
      const y = Math.random() * height;
      const r = 1 + Math.random() * 2.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#581833";
    ctx.font = "600 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Scratch to uncover photo ✨", width / 2, height / 2 + 6);
  }, []);

  useEffect(() => {
    if (!isDone) {
      paintFoil();
    }
  }, [isDone, paintFoil]);

  if (!targetPhoto) return null;

  const calculateRatio = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext("2d");
    if (!ctx) return 0;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let sampled = 0;
    for (let i = 3; i < imgData.length; i += 16) {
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
    ctx.lineWidth = 48;

    if (lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };

    checkCounterRef.current += 1;
    if (checkCounterRef.current % 6 === 0) {
      const pct = calculateRatio();
      setScratchPercent(pct);
      if (pct >= 46) {
        completeReveal();
      }
    }
  };

  const handleReset = () => {
    setIsDone(false);
    setScratchPercent(0);
    soundEngine.playFlip();
  };

  return (
    <SectionWrapper
      id="scratch-photo"
      chapter="Chapter 11B · Scratch Photo"
      title="Scratch to Reveal a Snapshot 📸"
      subtitle="Rub across the lavender foil below to uncover the hidden photograph."
      completed={isDone}
    >
      <div className="max-w-md mx-auto text-center">
        <div className="relative aspect-[4/4.3] rounded-3xl overflow-hidden border-4 border-white shadow-xl bg-cream">
          <Image
            src={targetPhoto.imageUrl}
            alt={targetPhoto.alt}
            fill
            sizes="(max-width: 640px) 90vw, 440px"
            className="object-cover object-top"
          />

          {!isDone && (
            <motion.canvas
              ref={canvasRef}
              width={480}
              height={510}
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

        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs text-burgundy-soft">
          {!isDone ? (
            <>
              <span>Scratched: {scratchPercent}%</span>
              <button
                type="button"
                onClick={completeReveal}
                className="underline hover:text-burgundy cursor-pointer"
              >
                Reveal photograph
              </button>
            </>
          ) : (
            <div className="space-y-2">
              {targetPhoto.caption && (
                <p className="font-handwritten text-2xl text-burgundy flex items-center justify-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-rosegold-deep" />
                  <span>{targetPhoto.caption}</span>
                </p>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rosegold/45 px-4 py-1.5 text-xs font-medium text-burgundy hover:bg-blush/55 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Scratch again
              </button>
            </div>
          )}
        </div>
      </div>
    </SectionWrapper>
  );
}
