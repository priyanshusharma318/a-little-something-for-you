export type AsciiCharsetKey = "classic" | "dense" | "geometric" | "minimal";
export type AsciiColorMode = "warm-white" | "color" | "neon-green" | "lavender";
export type PortraitFraming = "portrait" | "full";

export interface AsciiSettings {
  density: number; // cols: 48 - 180
  charSize: number; // px: 6 - 16
  brightness: number; // -0.5 to 0.5
  contrast: number; // 0.5 to 2.4
  resolution: number; // 0.5 to 1.5 scale
  charset: AsciiCharsetKey;
  colorMode: AsciiColorMode;
  bgIntensity: number; // 0 to 1
  animSpeed: number; // 0.2 to 2.5
  waveAmplitude: number; // 0 to 18
  smoothness: number; // 0.1 to 1
  motionStability: number; // 0.1 to 1
  loopDuration: number; // seconds: 4 - 20
  windDirection: number; // degrees: -180 to 180
  distortionIntensity: number; // 0 to 2
  scanlines: boolean;
  glitch: boolean;
  flicker: boolean;
  particleMovement: boolean;
  rgbVariation: boolean;
  inversion: boolean;
  waveDistortion: boolean;
}

export const DEFAULT_ASCII_SETTINGS: AsciiSettings = {
  density: 128,
  charSize: 9,
  brightness: 0.04,
  contrast: 1.4,
  resolution: 1,
  charset: "classic",
  colorMode: "warm-white",
  bgIntensity: 0.96,
  animSpeed: 1,
  waveAmplitude: 2.5,
  smoothness: 0.88,
  motionStability: 0.88,
  loopDuration: 8,
  windDirection: 15,
  distortionIntensity: 0.4,
  scanlines: true,
  glitch: false,
  flicker: true,
  particleMovement: true,
  rgbVariation: false,
  inversion: false,
  waveDistortion: false,
};

export const ASCII_CHARSETS: Record<AsciiCharsetKey, string> = {
  classic: "@#%*=+-:. ",
  dense: "@#W$9876543210?!abc;:+=-,._ ",
  geometric: "█▓▒░@#%*+=/:. ",
  minimal: "@%*+=-:. ",
};

export interface MemoryStoneConfig {
  id: "memory" | "happiness" | "dreams" | "friendship" | "magic" | "birthday";
  name: string;
  aspect: string;
  colorHex: string;
  glowHex: string;
  headline: string;
  message: string;
  photoUrl?: string;
}

export const beyondRealityConfig = {
  /**
   * Editable recipient display name for the Holographic HUD interface.
   */
  recipientDisplayName: "Birthday Star ✨",

  /**
   * Exact photo sequence rule:
   * - Countdown reveal & ALL portrait-based effects inside BEYOND REALITY: `/images/photo2.jpeg`
   * - Absolute final photograph (`FinalSurprise.tsx` ONLY): `/images/photo9.jpeg`
   */
  heroPhotoUrl: "/images/photo2.jpeg",
  sourcePortraitUrl: "/images/photo2.jpeg",
  finalPhotoUrl: "/images/photo9.jpeg",

  mediapipe: {
    wasmRoot: "/mediapipe/wasm",
    handLandmarkerModel: "/mediapipe/hand_landmarker.task",
    faceLandmarkerModel: "/mediapipe/face_landmarker.task",
  },

  avengersModels: {
    helmetGlb: "/models/iron-helmet.glb",
    gauntletGlb: "/models/infinity-gauntlet.glb",
  },

  dotMatrix: {
    headline: "AND SOMEHOW",
    subheadline: "IT TURNED INTERESTING..",
  },

  avengersStudio: {
    title: "AVENGERS AR STUDIO",
    subtitle: "Your birthday. Your superhero moment.",
    snapMessage: "THAT WAS LEGENDARY!",
  },

  portal: {
    title: "Cosmic Memory Portal",
    subtitle:
      "Move across the event horizon and step inside to reveal moments curated for your day.",
    galleryNote:
      "Every frame holds its own quiet story — enjoy this little constellation of moments.",
  },

  hologram: {
    codename: "CHRONO-ROSE HUD · v12.12",
    birthdayMessage:
      "No rush, no grand promises — just genuine appreciation for how bright your presence makes ordinary days, and every good wish for your year ahead.",
    telemetryLabel: "TARGET_DATE // 12 DEC 2026 · 00:00 IST",
  },

  memoryStones: [
    {
      id: "memory",
      name: "Memory",
      aspect: "Keepsake Frame",
      colorHex: "#fb7185",
      glowHex: "#fda4af",
      headline: "A Moment Worth Keeping",
      message:
        "Some photographs don't need long explanations — they just hold an easy kind of warmth that makes you smile every time.",
      photoUrl: "/images/photo2.jpeg",
    },
    {
      id: "happiness",
      name: "Happiness",
      aspect: "Lighthearted Joy",
      colorHex: "#fbbf24",
      glowHex: "#fde68a",
      headline: "A Little Extra Laughter",
      message:
        "Friendly reminder: today you are officially excused from overthinking anything, and required to eat something really good.",
    },
    {
      id: "dreams",
      name: "Dreams",
      aspect: "Future Horizon",
      colorHex: "#a78bfa",
      glowHex: "#c4b5fd",
      headline: "Chasing Big Plans",
      message:
        "May this next year reward all the quiet effort you put into your goals — here's to bold milestones and proud moments ahead.",
    },
    {
      id: "friendship",
      name: "Friendship",
      aspect: "Genuine Connection",
      colorHex: "#38bdf8",
      glowHex: "#7dd3fc",
      headline: "Glad Our Paths Crossed",
      message:
        "Getting to know you — one random conversation and shared laugh at a time — has genuinely been a bright spot.",
    },
    {
      id: "magic",
      name: "Magic",
      aspect: "Hidden Spark",
      colorHex: "#34d399",
      glowHex: "#6ee7b7",
      headline: "A Quiet Kind of Wonder",
      message:
        "Even ordinary afternoons seem a little less ordinary when you talk about the tiny things you notice.",
    },
    {
      id: "birthday",
      name: "Birthday",
      aspect: "12 December Wish",
      colorHex: "#f472b6",
      glowHex: "#f9a8d4",
      headline: "Happiest Birthday!",
      message:
        "Wishing you a year filled with calm mornings, spontaneous adventures, genuine smiles, and everything you've been hoping for.",
    },
  ] as MemoryStoneConfig[],

  stonesConvergenceMessage:
    "All six sparks aligned — wishing you a year where happiness, bold dreams, good company, and a little everyday magic come together effortlessly.",

  ending: {
    headline: "YOU ARE THE ART.",
    subtitle: "Technology meets imagination.",
  },
};
