import fs from "node:fs";
import path from "node:path";
import { photoManifest, PhotoCategory, PhotoManifestEntry } from "@/config/photoManifest";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const CATEGORIES: PhotoCategory[] = ["memory-wall", "photo-album", "memory-cinema"];
const TAPE_CYCLE: NonNullable<PhotoManifestEntry["tapeColor"]>[] = [
  "pink",
  "lavender",
  "rosegold",
  "cream",
];
const TILT_CYCLE = [-3, 2.5, -2, 3, -2.5, 2];

/**
 * Loads the central `photoManifest` and verifies each entry exists in `public/images/`.
 * Also auto-discovers any extra image files dropped into `public/images/` later
 * so adding new photographs never requires rewriting components.
 */
export function getLocalGalleryPhotos(): PhotoManifestEntry[] {
  const imagesDir = path.join(process.cwd(), "public", "images");
  let diskFiles: string[] = [];

  try {
    if (fs.existsSync(imagesDir)) {
      diskFiles = fs
        .readdirSync(imagesDir)
        .filter((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
    }
  } catch {
    diskFiles = [];
  }

  const diskSet = new Set(diskFiles.map((f) => `/images/${f}`));

  const verifiedManifest = [...photoManifest]
    .filter((entry) => diskSet.size === 0 || diskSet.has(entry.imageUrl))
    .sort((a, b) => a.order - b.order);

  const manifestUrls = new Set(verifiedManifest.map((e) => e.imageUrl));

  // Append any newly added photos in `public/images/` not yet listed in photoManifest.ts
  const extraEntries: PhotoManifestEntry[] = diskFiles
    .filter((file) => !manifestUrls.has(`/images/${file}`))
    .map((file, idx) => {
      const nextOrder = verifiedManifest.length + idx + 1;
      return {
        id: nextOrder,
        imageUrl: `/images/${file}`,
        caption: `Moment ${nextOrder}`,
        alt: `Personal photograph ${nextOrder} of the birthday girl`,
        order: nextOrder,
        category: CATEGORIES[idx % CATEGORIES.length],
        revealAnimation: "fade",
        featured: false,
        tilt: TILT_CYCLE[idx % TILT_CYCLE.length],
        tapeColor: TAPE_CYCLE[idx % TAPE_CYCLE.length],
        cardSize: "square",
      };
    });

  return [...verifiedManifest, ...extraEntries];
}
