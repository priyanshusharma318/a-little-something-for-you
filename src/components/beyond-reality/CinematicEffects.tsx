"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";

export function CinematicEffects({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65 }}
      className="relative min-h-screen bg-black text-white overflow-x-clip"
    >
      {/* Subtle Deep Purple & Blue Ambient Atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(139,92,246,0.14),transparent_42%),radial-gradient(circle_at_85%_85%,rgba(37,99,235,0.14),transparent_45%)] z-0"
      />
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
