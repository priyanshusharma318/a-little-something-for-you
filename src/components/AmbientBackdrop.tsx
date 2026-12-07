"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const STAR_POSITIONS = [
  { top: "8%", left: "10%", size: 14, delay: 0 },
  { top: "14%", left: "82%", size: 18, delay: 0.6 },
  { top: "26%", left: "22%", size: 12, delay: 1.2 },
  { top: "38%", left: "90%", size: 15, delay: 0.4 },
  { top: "55%", left: "7%", size: 16, delay: 1.8 },
  { top: "68%", left: "85%", size: 13, delay: 0.9 },
  { top: "82%", left: "16%", size: 17, delay: 1.4 },
  { top: "89%", left: "74%", size: 14, delay: 2.1 },
];

const FLOATING_BALLOONS = [
  { left: "6%", color: "#f9a8d4", size: 42, duration: 15, delay: 0 },
  { left: "24%", color: "#ddd6fe", size: 36, duration: 18, delay: 3 },
  { left: "74%", color: "#f3d5c8", size: 40, duration: 16, delay: 1.5 },
  { left: "91%", color: "#fbcfe8", size: 34, duration: 19, delay: 4 },
];

export function AmbientBackdrop({ showBalloons = true }: { showBalloons?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Glowing fairy-light bokeh orbs */}
      <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-pink-200/35 blur-3xl" />
      <div className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-200/35 blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-rose-200/30 blur-3xl" />

      {/* Twinkling stars */}
      {STAR_POSITIONS.map((star, index) => (
        <motion.div
          key={index}
          style={{ top: star.top, left: star.left }}
          className="absolute text-rosegold-deep/45"
          animate={{
            opacity: [0.25, 0.85, 0.25],
            scale: [0.85, 1.15, 0.85],
            rotate: [0, 12, 0],
          }}
          transition={{
            duration: 3.6 + (index % 3) * 0.7,
            repeat: Infinity,
            delay: star.delay,
            ease: "easeInOut",
          }}
        >
          <Sparkles size={star.size} strokeWidth={1.6} />
        </motion.div>
      ))}

      {/* Subtle floating SVG balloons */}
      {showBalloons &&
        FLOATING_BALLOONS.map((b, idx) => (
          <motion.div
            key={idx}
            style={{ left: b.left }}
            className="absolute -bottom-24 opacity-45"
            animate={{
              y: [0, -1100],
              x: [0, idx % 2 === 0 ? 22 : -22, 0],
            }}
            transition={{
              duration: b.duration,
              repeat: Infinity,
              delay: b.delay,
              ease: "linear",
            }}
          >
            <svg width={b.size} height={b.size * 1.45} viewBox="0 0 60 88" fill="none">
              <ellipse cx="30" cy="30" rx="22" ry="27" fill={b.color} />
              <ellipse cx="22" cy="20" rx="6" ry="9" fill="white" fillOpacity="0.45" />
              <path d="M27 56L33 56L30 61Z" fill={b.color} />
              <path
                d="M30 61C26 69 34 76 29 86"
                stroke="#c97d82"
                strokeWidth="1.2"
                strokeOpacity="0.6"
              />
            </svg>
          </motion.div>
        ))}
    </div>
  );
}
