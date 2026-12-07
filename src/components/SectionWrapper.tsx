"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface SectionWrapperProps {
  id: string;
  chapter: string;
  title: string;
  subtitle?: string;
  completed?: boolean;
  children: ReactNode;
}

export function SectionWrapper({
  id,
  chapter,
  title,
  subtitle,
  completed = false,
  children,
}: SectionWrapperProps) {
  return (
    <section id={id} className="relative scroll-mt-24 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className="glass-card rounded-[2rem] p-6 sm:p-10 relative overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="inline-flex items-center gap-2 rounded-full bg-blush/80 border border-rosegold/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-burgundy-soft">
            {chapter}
          </span>

          {completed && (
            <motion.span
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Explored
            </motion.span>
          )}
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-burgundy mb-2">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm sm:text-base text-burgundy-soft max-w-2xl leading-relaxed mb-8">
            {subtitle}
          </p>
        )}

        {children}
      </motion.div>
    </section>
  );
}
