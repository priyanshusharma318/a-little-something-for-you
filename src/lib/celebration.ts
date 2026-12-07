"use client";

import confetti from "canvas-confetti";

const DREAMY_COLORS = ["#f9a8d4", "#ddd6fe", "#e2a4a8", "#fde68a", "#f472b6", "#c4b5fd"];

export function fireMiniConfetti(xRatio = 0.5, yRatio = 0.55) {
  if (typeof window === "undefined") return;
  confetti({
    particleCount: 38,
    spread: 65,
    startVelocity: 28,
    ticks: 130,
    origin: { x: xRatio, y: yRatio },
    colors: DREAMY_COLORS,
    disableForReducedMotion: true,
  });
}

export function fireCelebrationBurst() {
  if (typeof window === "undefined") return;
  confetti({
    particleCount: 75,
    angle: 60,
    spread: 65,
    origin: { x: 0.1, y: 0.65 },
    colors: DREAMY_COLORS,
    disableForReducedMotion: true,
  });
  confetti({
    particleCount: 75,
    angle: 120,
    spread: 65,
    origin: { x: 0.9, y: 0.65 },
    colors: DREAMY_COLORS,
    disableForReducedMotion: true,
  });
}

export function launchFireworks(durationMs = 4500) {
  if (typeof window === "undefined") return;
  const end = Date.now() + durationMs;

  const frame = () => {
    confetti({
      particleCount: 28,
      startVelocity: 32,
      spread: 360,
      ticks: 90,
      zIndex: 60,
      origin: {
        x: 0.18 + Math.random() * 0.64,
        y: 0.15 + Math.random() * 0.35,
      },
      colors: ["#fde68a", "#f9a8d4", "#e2a4a8", "#ddd6fe", "#ffffff"],
      disableForReducedMotion: true,
    });
    if (Date.now() < end) {
      window.setTimeout(frame, 360);
    }
  };

  frame();
}
