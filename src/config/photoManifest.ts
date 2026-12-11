export type PhotoCategory = "memory-wall" | "photo-album" | "memory-cinema";
export type RevealAnimationType = "fade" | "slide-left" | "slide-right" | "zoom";

export interface PhotoManifestEntry {
  id: number;
  /** Exact path under /public/images/ (case-sensitive on Linux/production). */
  imageUrl: string;
  caption?: string;
  alt: string;
  order: number;
  category: PhotoCategory;
  revealAnimation?: RevealAnimationType;
  featured?: boolean;
  tilt?: number;
  tapeColor?: "pink" | "lavender" | "rosegold" | "cream";
  cardSize?: "tall" | "wide" | "square";
  note?: string;
}

/**
 * Central Editable Photo Manifest
 * --------------------------------
 * All 15 genuine personal photographs in `public/images/` are listed here with their
 * exact filenames and extensions (note `photo13.JPG`, `photo14.JPG`, `photo15.JPG`).
 *
 * Distribution:
 * - Memory Wall (`memory-wall`): 5 photos (photo1 - photo5)
 * - Interactive Photo Album (`photo-album`): 5 photos (photo6 - photo10)
 * - Memory Cinema (`memory-cinema`): 5 photos (photo11 - photo15)
 *
 * To add more photos later:
 * 1. Drop the new image inside `public/images/`.
 * 2. Append a new entry below with its exact filename & category.
 */
export const photoManifest: PhotoManifestEntry[] = [
  // === A. MEMORY WALL (5 photographs) ===
  {
    id: 1,
    imageUrl: "/images/photo1.jpeg",
    caption: "A moment worth keeping",
    alt: "Personal portrait photograph 1 of the birthday girl",
    order: 1,
    category: "memory-wall",
    revealAnimation: "slide-left",
    featured: true,
    tilt: -3,
    tapeColor: "pink",
    cardSize: "tall",
    note: "Some frames naturally make you smile.",
  },
  {
    id: 2,
    imageUrl: "/images/photo2.jpeg",
    caption: "Simple & bright",
    alt: "Personal portrait photograph 2 of the birthday girl",
    order: 2,
    category: "memory-wall",
    revealAnimation: "zoom",
    featured: true,
    tilt: 2.5,
    tapeColor: "lavender",
    cardSize: "square",
    note: "Easygoing warmth in a single frame.",
  },
  {
    id: 3,
    imageUrl: "/images/photo3.jpeg",
    caption: "Effortlessly radiant",
    alt: "Personal portrait photograph 3 of the birthday girl",
    order: 3,
    category: "memory-wall",
    revealAnimation: "fade",
    featured: false,
    tilt: -2,
    tapeColor: "rosegold",
    cardSize: "wide",
    note: "A quiet kind of glow.",
  },
  {
    id: 4,
    imageUrl: "/images/photo4.jpeg",
    caption: "A snapshot to smile at",
    alt: "Personal portrait photograph 4 of the birthday girl",
    order: 4,
    category: "memory-wall",
    revealAnimation: "slide-right",
    featured: false,
    tilt: 3,
    tapeColor: "cream",
    cardSize: "square",
    note: "Wishing you days just as bright as this.",
  },
  {
    id: 5,
    imageUrl: "/images/photo5.jpeg",
    caption: "Unmistakably you",
    alt: "Personal portrait photograph 5 of the birthday girl",
    order: 5,
    category: "memory-wall",
    revealAnimation: "zoom",
    featured: true,
    tilt: -2.5,
    tapeColor: "pink",
    cardSize: "tall",
    note: "One of those frames you glance at twice.",
  },

  // === B. INTERACTIVE PHOTO ALBUM (5 photographs) ===
  {
    id: 6,
    imageUrl: "/images/photo6.jpeg",
    caption: "Page one · Quiet charm",
    alt: "Personal portrait photograph 6 of the birthday girl",
    order: 6,
    category: "photo-album",
    revealAnimation: "fade",
    featured: true,
    tilt: 1.5,
    tapeColor: "lavender",
  },
  {
    id: 7,
    imageUrl: "/images/photo7.jpeg",
    caption: "A good day captured",
    alt: "Personal portrait photograph 7 of the birthday girl",
    order: 7,
    category: "photo-album",
    revealAnimation: "slide-left",
    featured: false,
    tilt: -2,
    tapeColor: "rosegold",
  },
  {
    id: 8,
    imageUrl: "/images/photo8.jpeg",
    caption: "Soft afternoon light",
    alt: "Personal portrait photograph 8 of the birthday girl",
    order: 8,
    category: "photo-album",
    revealAnimation: "zoom",
    featured: false,
    tilt: 2,
    tapeColor: "cream",
  },
  {
    id: 9,
    imageUrl: "/images/photo9.jpeg",
    caption: "Warmth in every frame",
    alt: "Personal portrait photograph 9 of the birthday girl",
    order: 9,
    category: "photo-album",
    revealAnimation: "slide-right",
    featured: false,
    tilt: -1.5,
    tapeColor: "pink",
  },
  {
    id: 10,
    imageUrl: "/images/photo10.jpeg",
    caption: "A timeless little pause",
    alt: "Personal portrait photograph 10 of the birthday girl",
    order: 10,
    category: "photo-album",
    revealAnimation: "fade",
    featured: true,
    tilt: 2.5,
    tapeColor: "lavender",
  },

  // === C. MEMORY CINEMA (5 photographs) ===
  {
    id: 11,
    imageUrl: "/images/photo11.jpeg",
    caption: "Frame 01 · Golden hour",
    alt: "Personal portrait photograph 11 of the birthday girl",
    order: 11,
    category: "memory-cinema",
    revealAnimation: "zoom",
    featured: true,
    tilt: -2,
    tapeColor: "rosegold",
  },
  {
    id: 12,
    imageUrl: "/images/photo12.jpeg",
    caption: "Frame 02 · Genuine grace",
    alt: "Personal portrait photograph 12 of the birthday girl",
    order: 12,
    category: "memory-cinema",
    revealAnimation: "fade",
    featured: false,
    tilt: 2,
    tapeColor: "cream",
  },
  {
    id: 13,
    imageUrl: "/images/photo13.JPG",
    caption: "Frame 03 · Bright spirit",
    alt: "Personal portrait photograph 13 of the birthday girl",
    order: 13,
    category: "memory-cinema",
    revealAnimation: "slide-left",
    featured: false,
    tilt: -3,
    tapeColor: "pink",
  },
  {
    id: 14,
    imageUrl: "/images/photo14.JPG",
    caption: "Frame 04 · A soft smile",
    alt: "Personal portrait photograph 14 of the birthday girl",
    order: 14,
    category: "memory-cinema",
    revealAnimation: "zoom",
    featured: false,
    tilt: 2.5,
    tapeColor: "lavender",
  },
  {
    id: 15,
    imageUrl: "/images/photo15.JPG",
    caption: "Frame 05 · Simply memorable",
    alt: "Personal portrait photograph 15 of the birthday girl",
    order: 15,
    category: "memory-cinema",
    revealAnimation: "fade",
    featured: true,
    tilt: -1.5,
    tapeColor: "rosegold",
  },
];
