export interface SkillCardData {
  id: string;
  name: string;
  tag: string;
  message: string;
}

export interface CareerStarData {
  id: string;
  name: string;
  x: number;
  y: number;
  message: string;
}

export interface ChallengeStageData {
  id: string;
  topic: "SQL" | "Excel" | "Data Interpretation";
  question: string;
  hint: string;
  options: string[];
  correctIndex: number;
  unlockMessage: string;
}

export const sixFiguresConfig = {
  chapterTitle: "PROJECT: SIX FIGURES",
  subtitle: "Big dreams deserve big plans.",
  openingMessage:
    "Some people dream. Some people build their way towards those dreams. Keep going — your next chapter could be incredible.",

  dashboard: {
    title: "Six-Figure Ambition Dashboard",
    disclaimer:
      "Illustrative ambition curve — purely motivational, not an actual measurement or salary prediction.",
    milestoneTitle: "Ambition Target: Six Figures",
    milestoneNote: "Curiosity + consistency + courage = unstoppable momentum.",
    chartPoints: [
      { label: "Start", value: 24 },
      { label: "Skills", value: 42 },
      { label: "Projects", value: 60 },
      { label: "Impact", value: 78 },
      { label: "Six Figures ✨", value: 100 },
    ],
    skills: [
      {
        id: "sql",
        name: "SQL",
        tag: "Query Craft",
        message: "Every clean query turns messy tables into clear answers — small habits compound fast.",
      },
      {
        id: "excel",
        name: "Excel",
        tag: "Spreadsheet Magic",
        message: "Sometimes the simplest spreadsheet unlocks the smartest decision in the room.",
      },
      {
        id: "python",
        name: "Python",
        tag: "Automation & Depth",
        message: "Learning one new library or pattern at a time opens doors you haven't even pictured yet.",
      },
      {
        id: "power-bi",
        name: "Power BI",
        tag: "Interactive Insights",
        message: "Turning raw numbers into dashboards people actually understand is a superpower.",
      },
      {
        id: "statistics",
        name: "Statistics",
        tag: "Sharp Thinking",
        message: "Knowing what the numbers *really* mean keeps you calm and confident in any room.",
      },
      {
        id: "data-viz",
        name: "Data Visualization",
        tag: "Visual Clarity",
        message: "A great chart doesn't just show data — it tells a story anyone can care about.",
      },
      {
        id: "communication",
        name: "Communication",
        tag: "Human Connection",
        message: "Explaining complex insights with warmth and clarity is often what sets great analysts apart.",
      },
    ] as SkillCardData[],
    opportunities: [
      {
        title: "High-Impact Projects",
        detail: "Building work that makes teams say, 'Wait — she thought of that too?'",
      },
      {
        title: "Strategic Influence",
        detail: "Moving from pulling numbers to shaping the decisions behind them.",
      },
      {
        title: "Bold Milestones",
        detail: "Stepping into roles that value both your analytical mind and your voice.",
      },
    ],
  },

  terminal: {
    title: "Analyst Terminal v12.12",
    promptLabel: "analyst@birthday-lab:~$",
    welcomeBanner:
      "Welcome to the Birthday Analytics Console. Type 'help' or tap a command below.",
    responses: {
      help: [
        "Available commands:",
        "• analyze happiness",
        "• predict success",
        "• run birthday.exe",
        "• show future",
        "• unlock surprise",
        "• clear",
      ].join("\n"),
      "analyze happiness":
        "Analysis complete. More laughter, bigger opportunities and countless good surprises recommended.",
      "predict success":
        "Forecast: A future full of possibilities. Keep learning and keep going.",
      "run birthday.exe":
        "Birthday.exe successfully executed. A little extra happiness has been generated.",
      "show future":
        "Future visualization: New opportunities, exciting projects and milestones worth celebrating.",
      "unlock surprise":
        "Hidden Surprise Unlocked ✨: No dashboard can measure how exciting your future looks when you keep believing in your own pace. Happy Birthday, future star!",
    } as Record<string, string>,
  },

  careerConstellation: {
    title: "Her Career Constellation ✨",
    subtitle: "Click each glowing star to illuminate a piece of your journey.",
    finalMessage: "Every skill you build is another star in your journey.",
    stars: [
      {
        id: "sql",
        name: "SQL",
        x: 12,
        y: 34,
        message: "SQL: The quiet foundation behind every great dataset.",
      },
      {
        id: "excel",
        name: "Excel",
        x: 22,
        y: 62,
        message: "Excel: Fast, sharp, and endlessly underrated.",
      },
      {
        id: "python",
        name: "Python",
        x: 34,
        y: 26,
        message: "Python: Turning hours of manual work into seconds of clarity.",
      },
      {
        id: "power-bi",
        name: "Power BI",
        x: 45,
        y: 54,
        message: "Power BI: Making insights impossible to ignore.",
      },
      {
        id: "statistics",
        name: "Statistics",
        x: 56,
        y: 22,
        message: "Statistics: Seeing the signal beneath all the noise.",
      },
      {
        id: "data-viz",
        name: "Data Visualization",
        x: 66,
        y: 66,
        message: "Data Visualization: Where logic meets clean design.",
      },
      {
        id: "communication",
        name: "Communication",
        x: 75,
        y: 32,
        message: "Communication: Turning analysis into trust and action.",
      },
      {
        id: "confidence",
        name: "Confidence",
        x: 84,
        y: 58,
        message: "Confidence: Trusting your own voice even in unfamiliar rooms.",
      },
      {
        id: "opportunities",
        name: "Opportunities",
        x: 91,
        y: 28,
        message: "Opportunities: Ready to meet you halfway as you keep growing.",
      },
    ] as CareerStarData[],
  },

  futureLetter: {
    title: "Open when you reach your next big milestone.",
    subtitle: "A sealed note tucked away for your future self.",
    content: `Hey future you,

I hope you're reading this after achieving something you've worked really hard for.

I hope you remember the days when it was just a dream, the effort you put in and the courage it took to keep going.

Whatever your next milestone looks like, I hope you're proud of how far you've come.

Keep learning. Keep growing. And never stop believing in what you can achieve.

With best wishes for everything ahead.`,
  },

  badge: {
    title: "FUTURE SIX-FIGURE DATA ANALYST",
    subtitle: "Ambition detected. Potential unlimited.",
    disclaimer:
      "Motivational future-oriented keepsake badge — not an actual salary achievement or guarantee.",
  },

  challenge: {
    title: "Optional Mini Career Challenge 🧩",
    subtitle: "Zero pressure, beginner-friendly, and just for fun — try all three quick questions!",
    stages: [
      {
        id: "sql-stage",
        topic: "SQL",
        question: "Which SQL clause filters rows based on a condition before grouping?",
        hint: "Think of asking: 'Show me rows ____ status = happy.'",
        options: ["WHERE", "ORDER BY", "GROUP BY", "LIMIT"],
        correctIndex: 0,
        unlockMessage: "Clean query! Filtering out the noise is half the magic.",
      },
      {
        id: "excel-stage",
        topic: "Excel",
        question:
          "In Excel, which function adds up numbers only when a specific condition is met?",
        hint: "Combine 'SUM' with a conditional word!",
        options: ["COUNT", "SUMIF", "CONCAT", "TODAY"],
        correctIndex: 1,
        unlockMessage: "Spreadsheet pro energy ✨ One formula closer to effortless clarity.",
      },
      {
        id: "viz-stage",
        topic: "Data Interpretation",
        question:
          "Looking at an upward trend line from Q1 (25) to Q4 (95), what story does it tell?",
        hint: "Compare where it started vs where it's heading!",
        options: [
          "Consistent upward momentum over time",
          "Flat zero growth",
          "Sudden downward drop",
          "Not enough pixels to tell",
        ],
        correctIndex: 0,
        unlockMessage: "Spot on! Just like the trajectory waiting ahead of you.",
      },
    ] as ChallengeStageData[],
  },

  finale: {
    message: `One day, you'll look back at this version of yourself and realise how much you were capable of.

Until then, keep learning, keep growing and keep surprising yourself.

Here's to your dreams and every little step that takes you closer to them.`,
  },
};
