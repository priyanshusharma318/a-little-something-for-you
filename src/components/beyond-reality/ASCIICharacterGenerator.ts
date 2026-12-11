import {
  ASCII_CHARSETS,
  AsciiCharsetKey,
  PortraitFraming,
} from "@/config/beyondRealityConfig";

export interface SampledAsciiCell {
  col: number;
  row: number;
  lum: number; // 0..1
  edge: number; // 0..1
  depth: number; // 0..1
  r: number;
  g: number;
  b: number;
  char: string;
}

export interface SampledAsciiGrid {
  cols: number;
  rows: number;
  cells: SampledAsciiCell[];
}

// Persistent offscreen canvas reused across frames (prevents GC churn in webcam/video loops)
let sharedCanvas: HTMLCanvasElement | null = null;
let sharedCtx: CanvasRenderingContext2D | null = null;

function getOffscreenContext(width: number, height: number) {
  if (!sharedCanvas) {
    sharedCanvas = document.createElement("canvas");
    sharedCtx = sharedCanvas.getContext("2d", { willReadFrequently: true });
  }
  if (sharedCanvas.width !== width) sharedCanvas.width = width;
  if (sharedCanvas.height !== height) sharedCanvas.height = height;
  return sharedCtx;
}

/**
 * Samples an HTMLImageElement or HTMLVideoElement onto an offscreen canvas with:
 * - Portrait-aware source framing (when requested for tall/square shots so eyes & face keep full resolution)
 * - Unsharp-mask local micro-contrast enhancement so facial features stay crisp
 * - Accurate aspect ratio preservation (`aspectStretch = 1.0` for 3D grids, `cellW / cellH` for 2D text)
 */
export function sampleSourceToAsciiGrid(
  source: HTMLImageElement | HTMLVideoElement,
  targetCols: number,
  brightness: number,
  contrast: number,
  charsetKey: AsciiCharsetKey,
  inversion: boolean,
  aspectStretch = 0.55,
  framing: PortraitFraming = "full"
): SampledAsciiGrid {
  const srcWidth =
    source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const srcHeight =
    source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;

  if (!srcWidth || !srcHeight) {
    return { cols: 0, rows: 0, cells: [] };
  }

  let sx = 0;
  let sy = 0;
  let sw = srcWidth;
  let sh = srcHeight;

  if (framing === "portrait") {
    const ratio = srcWidth / srcHeight;
    if (ratio < 1.25) {
      // Focus cleanly on upper portrait composition (head, hair, glasses, face, hands, shoulders)
      sx = Math.round(srcWidth * 0.14);
      sy = Math.round(srcHeight * 0.02);
      sw = Math.round(srcWidth * 0.72);
      sh = Math.round(srcHeight * 0.68);
    } else {
      sx = Math.round(srcWidth * 0.18);
      sy = 0;
      sw = Math.round(srcWidth * 0.64);
      sh = Math.round(srcHeight * 0.85);
    }
  }

  const cols = Math.max(24, Math.min(220, Math.round(targetCols)));
  const rows = Math.max(16, Math.round((sh / sw) * cols * aspectStretch));

  const ctx = getOffscreenContext(cols, rows);
  if (!ctx) return { cols: 0, rows: 0, cells: [] };

  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, cols, rows);
  const { data } = ctx.getImageData(0, 0, cols, rows);

  const charset = ASCII_CHARSETS[charsetKey];
  const cells: SampledAsciiCell[] = new Array(cols * rows);
  const rawLums = new Float32Array(cols * rows);

  for (let i = 0; i < cols * rows; i++) {
    const idx = i * 4;
    const lum =
      (0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2]) / 255;
    // Gentle midtone curve preserves eyes & skin shading cleanly
    let adjusted = (Math.pow(lum, 0.92) - 0.5) * contrast + 0.5 + brightness;
    adjusted = Math.max(0, Math.min(1, adjusted));
    if (inversion) adjusted = 1 - adjusted;
    rawLums[i] = adjusted;
  }

  const centerX = cols * 0.5;
  const centerY = framing === "portrait" ? rows * 0.42 : rows * 0.34;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const i = row * cols + col;
      const idx = i * 4;
      const lum = rawLums[i];

      const left = col > 0 ? rawLums[i - 1] : lum;
      const right = col < cols - 1 ? rawLums[i + 1] : lum;
      const up = row > 0 ? rawLums[i - cols] : lum;
      const down = row < rows - 1 ? rawLums[i + cols] : lum;

      // Local average unsharp mask for crisp facial landmarks (eyes, eyebrows, lips, hairline)
      const localAvg = (left + right + up + down + lum) * 0.2;
      const enhancedLum = Math.max(0, Math.min(1, lum + (lum - localAvg) * 0.55));

      const gx = right - left;
      const gy = down - up;
      const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 2.1);

      // Radial facial prominence + luminance depth relief
      const dx = (col - centerX) / (cols * 0.48);
      const dy = (row - centerY) / (rows * 0.48);
      const radialFalloff = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy));
      const smoothedRadial = radialFalloff * radialFalloff * (3 - 2 * radialFalloff);
      const depth = Math.min(
        1,
        smoothedRadial * 0.44 + enhancedLum * 0.44 + edge * 0.12
      );

      // Quantize faithfully along luminance ramp (no jagged slash substitution)
      const charIdx = Math.min(
        charset.length - 1,
        Math.max(0, Math.floor((1 - enhancedLum) * (charset.length - 1)))
      );

      cells[i] = {
        col,
        row,
        lum: enhancedLum,
        edge,
        depth,
        r: data[idx],
        g: data[idx + 1],
        b: data[idx + 2],
        char: charset[charIdx],
      };
    }
  }

  return { cols, rows, cells };
}
