"use client";

import { useEffect, useRef } from "react";
import { TrackedHandState } from "./HandTracker";

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

interface HandLandmarksProps {
  hands: TrackedHandState[];
  visible: boolean;
}

export function HandLandmarks({ hands, visible }: HandLandmarksProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.clientWidth || 640;
    const h = canvas.clientHeight || 480;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.clearRect(0, 0, w, h);
    if (!visible) return;

    for (const hand of hands) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.72)";
      ctx.lineWidth = 2;

      for (const [a, b] of HAND_CONNECTIONS) {
        const lmA = hand.landmarks[a];
        const lmB = hand.landmarks[b];
        if (!lmA || !lmB) continue;
        ctx.beginPath();
        ctx.moveTo((1 - lmA.x) * w, lmA.y * h);
        ctx.lineTo((1 - lmB.x) * w, lmB.y * h);
        ctx.stroke();
      }

      for (let i = 0; i < hand.landmarks.length; i++) {
        const lm = hand.landmarks[i];
        ctx.fillStyle = i === 9 ? "#f43f5e" : "#39ff14";
        ctx.beginPath();
        ctx.arc((1 - lm.x) * w, lm.y * h, i === 9 ? 5 : 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [hands, visible]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
}
