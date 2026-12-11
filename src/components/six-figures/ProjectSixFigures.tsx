"use client";

import { motion } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";
import { sixFiguresConfig } from "@/config/sixFiguresConfig";
import { SixFigureDashboard } from "./SixFigureDashboard";
import { AnalystTerminal } from "./AnalystTerminal";
import { CareerConstellation } from "./CareerConstellation";
import { FutureSelfLetter } from "./FutureSelfLetter";
import { AchievementBadge } from "./AchievementBadge";
import { CareerChallenge } from "./CareerChallenge";

interface ProjectSixFiguresProps {
  viewedSkills: string[];
  careerStarsLit: string[];
  futureLetterOpened: boolean;
  badgeRevealed: boolean;
  challengeCompleted: boolean;
  onViewSkill: (id: string) => void;
  onLightCareerStar: (id: string) => void;
  onOpenFutureLetter: () => void;
  onRevealBadge: () => void;
  onCompleteChallenge: () => void;
}

export function ProjectSixFigures({
  viewedSkills,
  careerStarsLit,
  futureLetterOpened,
  badgeRevealed,
  challengeCompleted,
  onViewSkill,
  onLightCareerStar,
  onOpenFutureLetter,
  onRevealBadge,
  onCompleteChallenge,
}: ProjectSixFiguresProps) {
  const isChapterExplored =
    futureLetterOpened || badgeRevealed || challengeCompleted || careerStarsLit.length >= 3;

  return (
    <section id="project-six-figures" className="relative scroll-mt-24 py-12 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        className="glass-card rounded-[2.25rem] p-6 sm:p-10 space-y-14 relative overflow-hidden"
      >
        {/* Chapter Header */}
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blush to-lavender border border-rosegold/45 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-burgundy">
              <Sparkles className="w-3.5 h-3.5 text-rosegold-deep" />
              Special Ambition Chapter
            </span>

            {isChapterExplored && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Explored
              </span>
            )}
          </div>

          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-burgundy tracking-tight">
            {sixFiguresConfig.chapterTitle}
          </h2>

          <p className="font-serif italic text-xl sm:text-2xl text-burgundy-soft">
            {sixFiguresConfig.subtitle}
          </p>

          <p className="text-sm sm:text-base text-burgundy-soft leading-relaxed pt-1">
            {sixFiguresConfig.openingMessage}
          </p>
        </header>

        {/* Part 3: Six-Figure Analytics Dashboard */}
        <SixFigureDashboard viewedSkills={viewedSkills} onViewSkill={onViewSkill} />

        {/* Part 4: Interactive Analyst Terminal */}
        <div className="space-y-3">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep">
              Interactive Console
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mt-1">
              Birthday Analytics Terminal
            </h3>
          </div>
          <AnalystTerminal />
        </div>

        {/* Part 5: Her Career Constellation */}
        <CareerConstellation litIds={careerStarsLit} onLightStar={onLightCareerStar} />

        {/* Part 7: Six-Figure Achievement Badge */}
        <AchievementBadge revealed={badgeRevealed} onReveal={onRevealBadge} />

        {/* Part 8: Optional 3-Stage Career Challenge */}
        <CareerChallenge completed={challengeCompleted} onComplete={onCompleteChallenge} />

        {/* Part 6: Letter to Her Future Self */}
        <FutureSelfLetter opened={futureLetterOpened} onOpen={onOpenFutureLetter} />

        {/* Part 9: Career Chapter Finale with Gentle Animated Upward Chart in Background */}
        <div className="relative rounded-3xl bg-gradient-to-br from-blush/70 via-cream to-lavender/75 border border-rosegold/55 p-7 sm:p-11 text-center overflow-hidden shadow-md">
          <svg
            aria-hidden="true"
            viewBox="0 0 600 180"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-25"
          >
            <motion.path
              d="M0 165 C 120 155, 220 120, 320 95 C 420 70, 500 35, 600 15"
              fill="none"
              stroke="#c97d82"
              strokeWidth="4"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 2.2, ease: "easeOut" }}
            />
          </svg>

          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-rosegold-deep mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>To Your Next Chapter</span>
            </span>

            <p className="font-handwritten text-2xl sm:text-3xl text-burgundy leading-relaxed whitespace-pre-line">
              {sixFiguresConfig.finale.message}
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
