"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Sparkles } from "lucide-react";

const STAR_POSITIONS = [
  { top: "8%", left: "10%", size: 14, delay: 0 },
  { top: "16%", left: "84%", size: 17, delay: 0.6 },
  { top: "30%", left: "18%", size: 12, delay: 1.2 },
  { top: "44%", left: "90%", size: 15, delay: 0.4 },
  { top: "62%", left: "8%", size: 15, delay: 1.8 },
  { top: "74%", left: "86%", size: 13, delay: 0.9 },
  { top: "88%", left: "20%", size: 16, delay: 1.4 },
];

const FLOATING_PETALS = [
  { left: "8%", delay: 0, duration: 16, size: 16, color: "#fbcfe8" },
  { left: "26%", delay: 3.5, duration: 19, size: 14, color: "#ddd6fe" },
  { left: "48%", delay: 1.8, duration: 17, size: 15, color: "#f9a8d4" },
  { left: "69%", delay: 4.6, duration: 20, size: 14, color: "#f3d5c8" },
  { left: "88%", delay: 2.2, duration: 18, size: 16, color: "#fbcfe8" },
];

const FLOATING_BALLOONS = [
  { left: "6%", color: "#f9a8d4", size: 38, duration: 17, delay: 0 },
  { left: "78%", color: "#ddd6fe", size: 34, duration: 19, delay: 2.5 },
  { left: "92%", color: "#f3d5c8", size: 36, duration: 18, delay: 4.5 },
];

export function AmbientBackdrop({ showBalloons = true }: { showBalloons?: boolean }) {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const orbSlowY = useTransform(scrollY, [0, 3000], [0, -140]);
  const orbReverseY = useTransform(scrollY, [0, 3000], [0, 120]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Parallax fairy-light bokeh orbs */}
      <motion.div
        style={prefersReduced ? undefined : { y: orbSlowY }}
        className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-pink-200/35 blur-3xl"
      />
      <motion.div
        style={prefersReduced ? undefined : { y: orbReverseY }}
        className="absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-violet-200/35 blur-3xl"
      />
      <motion.div
        style={prefersReduced ? undefined : { y: orbSlowY }}
        className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-rose-200/30 blur-3xl"
      />

      {/* Twinkling subtle stars */}
      {STAR_POSITIONS.map((star, index) => (
        <motion.div
          key={index}
          style={{ top: star.top, left: star.left }}
          className="absolute text-rosegold-deep/40"
          animate={
            prefersReduced
              ? undefined
              : {
                  opacity: [0.22, 0.8, 0.22],
                  scale: [0.88, 1.12, 0.88],
                }
          }
          transition={{
            duration: 3.8 + (index % 3) * 0.7,
            repeat: Infinity,
            delay: star.delay,
            ease: "easeInOut",
          }}
        >
          <Sparkles size={star.size} strokeWidth={1.6} />
        </motion.div>
      ))}

      {/* Gentle drifting pastel petals */}
      {!prefersReduced &&
        FLOATING_PETALS.map((petal, idx) => (
          <motion.div
            key={`petal-${idx}`}
            style={{ left: petal.left }}
            className="absolute -top-10 opacity-55"
            animate={{
              y: ["0vh", "108vh"],
              x: [0, idx % 2 === 0 ? 36 : -36, 0],
              rotate: [0, idx % 2 === 0 ? 220 : -220],
            }}
            transition={{
              duration: petal.duration,
              repeat: Infinity,
              delay: petal.delay,
              ease: "linear",
            }}
          >
            <svg width={petal.size} height={petal.size} viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2C16.5 6 19 11 16 17C14 20.5 9.5 21 7 18C4 14.5 6.5 7.5 12 2Z"
                fill={petal.color}
              />
            </svg>
          </motion.div>
        ))}

      {/* Subtle floating SVG balloons */}
      {showBalloons &&
        !prefersReduced &&
        FLOATING_BALLOONS.map((b, idx) => (
          <motion.div
            key={idx}
            style={{ left: b.left }}
            className="absolute -bottom-24 opacity-40"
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
