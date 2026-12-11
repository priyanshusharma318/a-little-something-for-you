import { SampledAsciiGrid } from "./ASCIICharacterGenerator";

export interface MorphBuffers {
  count: number;
  pitch: number;
  startPositions: Float32Array;
  targetPositions: Float32Array;
  burstVectors: Float32Array;
  colors: Float32Array;
  brightness: Float32Array;
  depths: Float32Array;
}

/**
 * Generates GPU particle start (scattered 3D space), burst explosion vectors,
 * RGB colors, and target (depth-mapped 3D portrait) buffers from a 1:1 sampled portrait grid.
 */
export function buildParticleMorphBuffers(grid: SampledAsciiGrid): MorphBuffers {
  const valid = grid.cells.filter((c) => c.lum > 0.05);
  const count = valid.length;

  const worldWidth = 3.6;
  const cols = Math.max(1, grid.cols);
  const rows = Math.max(1, grid.rows);
  const pitch = worldWidth / cols;

  const startPositions = new Float32Array(count * 3);
  const targetPositions = new Float32Array(count * 3);
  const burstVectors = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const brightness = new Float32Array(count);
  const depths = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const cell = valid[i];

    const tx = (cell.col - cols / 2 + 0.5) * pitch;
    const ty = -(cell.row - rows / 2 + 0.5) * pitch;
    const tz = cell.depth - 0.38;

    targetPositions[i * 3] = tx;
    targetPositions[i * 3 + 1] = ty;
    targetPositions[i * 3 + 2] = tz;

    // Deterministic spherical cosmic start cloud
    const t = i * 2.3999632;
    const radius = 2.4 + ((i * 17) % 100) * 0.038;
    const spreadY = (((i * 31) % 100) / 100 - 0.5) * 4.8;
    startPositions[i * 3] = Math.cos(t) * radius;
    startPositions[i * 3 + 1] = spreadY;
    startPositions[i * 3 + 2] = Math.sin(t) * radius - 1.0;

    // Normalized-ish 3D outward burst direction with swirl for click explosion
    const len = Math.sqrt(tx * tx + ty * ty + 0.35) || 1;
    const swirlAngle = t * 0.7;
    burstVectors[i * 3] = (tx / len) * 2.4 + Math.cos(swirlAngle) * 0.9;
    burstVectors[i * 3 + 1] = (ty / len) * 2.4 + Math.sin(swirlAngle) * 0.9;
    burstVectors[i * 3 + 2] = 1.1 + (((i * 13) % 100) / 100 - 0.35) * 2.4;

    colors[i * 3] = cell.r / 255;
    colors[i * 3 + 1] = cell.g / 255;
    colors[i * 3 + 2] = cell.b / 255;

    brightness[i] = cell.lum;
    depths[i] = cell.depth;
  }

  return {
    count,
    pitch,
    startPositions,
    targetPositions,
    burstVectors,
    colors,
    brightness,
    depths,
  };
}
