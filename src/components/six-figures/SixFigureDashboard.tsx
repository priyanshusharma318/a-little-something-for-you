"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, Sparkles, Award, Briefcase } from "lucide-react";
import { sixFiguresConfig, SkillCardData } from "@/config/sixFiguresConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";

interface SixFigureDashboardProps {
  viewedSkills: string[];
  onViewSkill: (skillId: string) => void;
}

export function SixFigureDashboard({
  viewedSkills,
  onViewSkill,
}: SixFigureDashboardProps) {
  const { title, disclaimer, milestoneTitle, milestoneNote, chartPoints, skills, opportunities } =
    sixFiguresConfig.dashboard;

  const [activeSkill, setActiveSkill] = useState<SkillCardData>(skills[0]);
  const [milestoneCelebrated, setMilestoneCelebrated] = useState(false);

  const handleSkillClick = (skill: SkillCardData) => {
    soundEngine.playFlip();
    setActiveSkill(skill);
    onViewSkill(skill.id);
  };

  const handleMilestoneClick = () => {
    soundEngine.playCelebration();
    fireMiniConfetti(0.5, 0.5);
    setMilestoneCelebrated(true);
  };

  // Build SVG coordinates for the illustrative upward curve (viewBox 0..400 x 0..150)
  const coords = chartPoints.map((pt, idx) => ({
    ...pt,
    cx: 35 + idx * 82,
    cy: 128 - (pt.value / 100) * 98,
  }));

  const pathD = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.cx} ${c.cy}`)
    .join(" ");

  const areaD = `${pathD} L ${coords[coords.length - 1].cx} 135 L ${coords[0].cx} 135 Z`;

  return (
    <div className="space-y-8">
      {/* Header + Illustrative Disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep">
            <TrendingUp className="w-3.5 h-3.5" />
            Illustrative Ambition Analytics
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-burgundy mt-1">
            {title}
          </h3>
        </div>

        <button
          type="button"
          onClick={handleMilestoneClick}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-100 via-blush to-lavender border border-rosegold/55 px-4 py-2 text-xs font-semibold text-burgundy shadow-sm hover:shadow-md cursor-pointer transition-all"
        >
          <Award className="w-4 h-4 text-amber-600" />
          <span>{milestoneCelebrated ? "Milestone Celebrated ✨" : milestoneTitle}</span>
        </button>
      </div>

      {/* Growth Chart + Milestone Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-3xl bg-white/85 backdrop-blur-md border border-rosegold/45 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-burgundy">
              Upward Ambition Trajectory
            </span>
            <span className="text-[11px] rounded-full bg-blush/70 px-2.5 py-0.5 text-burgundy-soft">
              Illustrative Visual
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox="0 0 400 155"
              className="w-full h-44 sm:h-52"
              role="img"
              aria-label="Illustrative upward career ambition growth chart"
            >
              <defs>
                <linearGradient id="ambitionArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f472b6" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#ede9fe" stopOpacity="0.05" />
                </linearGradient>
                <linearGradient id="ambitionStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#c97d82" />
                  <stop offset="50%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#eab308" />
                </linearGradient>
              </defs>

              {/* Soft grid lines */}
              {[35, 68, 102, 135].map((y) => (
                <line
                  key={y}
                  x1="20"
                  y1={y}
                  x2="380"
                  y2={y}
                  stroke="rgba(201,125,130,0.18)"
                  strokeDasharray="3 3"
                />
              ))}

              <motion.path
                d={areaD}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.9 }}
                fill="url(#ambitionArea)"
              />

              <motion.path
                d={pathD}
                fill="none"
                stroke="url(#ambitionStroke)"
                strokeWidth="3.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.4, ease: "easeOut" }}
              />

              {coords.map((pt, idx) => (
                <g key={pt.label}>
                  <motion.circle
                    cx={pt.cx}
                    cy={pt.cy}
                    r={idx === coords.length - 1 ? 6.5 : 4.5}
                    fill={idx === coords.length - 1 ? "#f59e0b" : "#ffffff"}
                    stroke="#581833"
                    strokeWidth="2"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 + idx * 0.15 }}
                  />
                  <text
                    x={pt.cx}
                    y="149"
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#7a314f"
                    fontWeight="600"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <p className="mt-2 text-[11px] text-burgundy-soft/80 italic">{disclaimer}</p>
        </div>

        {/* Career Opportunity Highlights */}
        <div className="rounded-3xl bg-gradient-to-br from-blush/65 via-white/90 to-lavender/65 border border-rosegold/45 p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-burgundy-soft mb-2">
              <Briefcase className="w-3.5 h-3.5 text-rosegold-deep" />
              <span>Opportunity Horizon</span>
            </div>
            <p className="text-xs text-burgundy-soft mb-3">{milestoneNote}</p>

            <div className="space-y-2.5">
              {opportunities.map((opp) => (
                <div
                  key={opp.title}
                  className="rounded-2xl bg-white/85 border border-rosegold/30 px-3.5 py-2.5"
                >
                  <p className="text-xs font-bold text-burgundy">{opp.title}</p>
                  <p className="text-[11px] text-burgundy-soft leading-snug mt-0.5">
                    {opp.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 7 Interactive Skill Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <p className="text-xs sm:text-sm font-semibold text-burgundy">
            Tap any analyst skill card to read a motivational note:
          </p>
          <span className="text-xs text-burgundy-soft">
            Explored: <strong className="tabular-nums">{viewedSkills.length} / {skills.length}</strong>
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {skills.map((skill) => {
            const isSelected = activeSkill.id === skill.id;
            const isViewed = viewedSkills.includes(skill.id);

            return (
              <motion.button
                key={skill.id}
                type="button"
                onClick={() => handleSkillClick(skill)}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.96 }}
                aria-pressed={isSelected}
                className={`rounded-2xl p-3 text-left border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy ${
                  isSelected
                    ? "bg-gradient-to-br from-burgundy to-burgundy-soft text-white border-burgundy shadow-md"
                    : isViewed
                    ? "bg-white/95 border-rosegold-deep/50 text-burgundy"
                    : "bg-white/75 border-rosegold/35 text-burgundy hover:bg-blush/50"
                }`}
              >
                <span
                  className={`block text-[10px] uppercase tracking-wider mb-1 ${
                    isSelected ? "text-pink-200" : "text-rosegold-deep"
                  }`}
                >
                  {skill.tag}
                </span>
                <span className="font-serif text-sm sm:text-base font-bold leading-tight block">
                  {skill.name}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Skill Motivational Message */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSkill.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl bg-white/90 border border-rosegold/45 p-5 text-center shadow-xs"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-rosegold-deep mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{activeSkill.name}</span>
            </div>
            <p className="font-handwritten text-2xl sm:text-[26px] text-burgundy leading-snug">
              “{activeSkill.message}”
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
