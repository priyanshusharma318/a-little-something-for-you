"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Star, Heart, Gift, Flower2, X, Sparkles } from "lucide-react";
import { birthdayConfig, SecretSurpriseItem } from "@/config/birthdayConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";

interface SecretTriggerProps {
  secretId: string;
  foundSecrets: string[];
  onDiscover: (item: SecretSurpriseItem) => void;
  className?: string;
}

export function SecretTrigger({
  secretId,
  foundSecrets,
  onDiscover,
  className = "",
}: SecretTriggerProps) {
  const item = birthdayConfig.secretSurprises.find((s) => s.id === secretId);
  if (!item) return null;

  const isFound = foundSecrets.includes(secretId);

  const handleClick = () => {
    soundEngine.playSparkle();
    if (!isFound) {
      fireMiniConfetti(0.5, 0.35);
    }
    onDiscover(item);
  };

  const renderIcon = () => {
    switch (item.kind) {
      case "star":
        return <Star className="w-5 h-5" fill={isFound ? "currentColor" : "rgba(253,230,138,0.45)"} />;
      case "heart":
        return <Heart className="w-5 h-5" fill={isFound ? "currentColor" : "rgba(249,168,212,0.45)"} />;
      case "gift":
        return <Gift className="w-5 h-5" />;
      case "flower":
        return <Flower2 className="w-5 h-5" />;
    }
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label={`Secret surprise: ${item.title}`}
      title={isFound ? `${item.title} (Discovered!)` : "Psst... tap me ✨"}
      animate={{
        y: [0, -5, 0],
        scale: isFound ? 1 : [1, 1.12, 1],
      }}
      transition={{
        duration: 2.8,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      whileHover={{ scale: 1.22 }}
      whileTap={{ scale: 0.9 }}
      className={`inline-flex items-center justify-center w-10 h-10 rounded-full border shadow-md backdrop-blur-sm cursor-pointer transition-colors ${
        isFound
          ? "bg-amber-50/90 border-amber-300 text-amber-600"
          : "bg-white/85 border-rosegold/55 text-burgundy hover:bg-blush"
      } ${className}`}
    >
      {renderIcon()}
    </motion.button>
  );
}

interface SecretModalProps {
  activeSecret: SecretSurpriseItem | null;
  onClose: () => void;
}

export function SecretModal({ activeSecret, onClose }: SecretModalProps) {
  return (
    <AnimatePresence>
      {activeSecret && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-burgundy/35 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-md w-full rounded-3xl bg-cream border border-rosegold/60 p-7 text-center shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close secret message"
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-blush/70 text-burgundy flex items-center justify-center cursor-pointer hover:bg-blush"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto w-12 h-12 rounded-full bg-gradient-to-br from-pink-100 to-violet-100 border border-rosegold/45 flex items-center justify-center mb-4">
              <Sparkles className="w-5 h-5 text-burgundy" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-rosegold-deep">
              Secret Surprise Found!
            </span>

            <h3 className="font-serif text-2xl font-bold text-burgundy mt-1 mb-3">
              {activeSecret.title}
            </h3>

            <p className="font-handwritten text-2xl text-burgundy leading-snug">
              {activeSecret.message}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
