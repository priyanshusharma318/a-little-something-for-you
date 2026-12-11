"use client";

import { FilesetResolver, FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";

export interface FaceAnchorPoint {
  x: number;
  y: number;
}

export interface TrackedFaceState {
  /** Normalized screen coordinates [0..1] (0=top/left, 1=bottom/right after mirrorX) */
  centerX: number;
  centerY: number;
  forehead: FaceAnchorPoint;
  chin: FaceAnchorPoint;
  nose: FaceAnchorPoint;
  leftEye: FaceAnchorPoint;
  rightEye: FaceAnchorPoint;
  /** Normalized face width [0..1] for smooth distance scaling */
  faceScale: number;
  /** Three.js Z rotation in radians (0 = upright, positive = tilt screen-left) */
  rollAngle: number;
  /** Three.js Y rotation in radians (positive = looking screen-right) */
  yawAngle: number;
  /** Three.js X rotation in radians (negative = looking up, positive = looking down) */
  pitchAngle: number;
  /** Raw/mirrored landmarks for developer debug overlay */
  landmarks: NormalizedLandmark[];
  mirrored: boolean;
}

/**
 * Pure coordinate math extracting upright Euler orientation (`roll`, `yaw`, `pitch`)
 * from MediaPipe Face Landmarker points without image-space / selfie-mirror 180° inversions.
 *
 * Coordinate conventions:
 * - Screen X goes 0 (left) -> 1 (right), Y goes 0 (top) -> 1 (bottom).
 * - Three.js world +X = right, +Y = UP (inverted relative to screen Y), +Z = toward viewer.
 */
export function computeFaceOrientation(
  foreheadRaw: { x: number; y: number },
  chinRaw: { x: number; y: number },
  leftTempleRaw: { x: number; y: number },
  rightTempleRaw: { x: number; y: number },
  leftEyeRaw: { x: number; y: number },
  rightEyeRaw: { x: number; y: number },
  noseRaw: { x: number; y: number },
  bridgeRaw: { x: number; y: number },
  mirrorX: boolean,
  aspectRatio = 16 / 9
) {
  const mapX = (x: number) => (mirrorX ? 1 - x : x);

  const forehead = { x: mapX(foreheadRaw.x), y: foreheadRaw.y };
  const chin = { x: mapX(chinRaw.x), y: chinRaw.y };
  const nose = { x: mapX(noseRaw.x), y: noseRaw.y };
  const leftEye = { x: mapX(leftEyeRaw.x), y: leftEyeRaw.y };
  const rightEye = { x: mapX(rightEyeRaw.x), y: rightEyeRaw.y };
  const bridge = { x: mapX(bridgeRaw.x), y: bridgeRaw.y };
  const lTempleX = mapX(leftTempleRaw.x);
  const rTempleX = mapX(rightTempleRaw.x);

  // Convert vertical axis (chin -> forehead) into Three.js XY (+X right, +Y UP)
  const upVecX = (forehead.x - chin.x) * aspectRatio;
  const upVecY = chin.y - forehead.y; // positive when forehead is above chin!
  const faceHeight = Math.max(0.08, Math.hypot(upVecX, upVecY));

  const templeDx = (rTempleX - lTempleX) * aspectRatio;
  const templeDy = rightTempleRaw.y - leftTempleRaw.y;
  const faceWidth = Math.max(0.08, Math.hypot(templeDx, templeDy));

  // Roll around +Z so local +Y stays aligned with chin -> forehead vector (0 when upright!)
  const rollAngle = Math.atan2(-upVecX, upVecY);

  // Yaw around +Y: positive when nose shifts screen-right (+X) relative to temples
  const templeMidX = (lTempleX + rTempleX) * 0.5;
  const yawAngle = Math.max(
    -0.85,
    Math.min(0.85, (((nose.x - templeMidX) * aspectRatio) / faceWidth) * 1.45)
  );

  // Pitch around +X: Three.js right-hand rule means NEGATIVE X rotation tilts front (+Z) UP (+Y)
  const eyeMidY = (leftEye.y + rightEye.y) * 0.5;
  const neutralNoseDrop = (chin.y - eyeMidY) * 0.32;
  const actualNoseDrop = nose.y - eyeMidY;
  const pitchAngle = Math.max(
    -0.65,
    Math.min(0.65, ((actualNoseDrop - neutralNoseDrop) / faceHeight) * 1.35)
  );

  // Position helmet slightly below eyebrow bridge so glowing visor eyes match actual eyes
  const centerX = bridge.x;
  const centerY = bridge.y + (chin.y - forehead.y) * 0.04;

  return {
    centerX,
    centerY,
    forehead,
    chin,
    nose,
    leftEye,
    rightEye,
    faceScale: faceWidth / aspectRatio, // normalized fraction of frame width
    rollAngle,
    yawAngle,
    pitchAngle,
  };
}

export class FaceTrackerEngine {
  private landmarker: FaceLandmarker | null = null;
  private loadingPromise: Promise<void> | null = null;

  public async init(): Promise<void> {
    if (this.landmarker) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(
        beyondRealityConfig.mediapipe.wasmRoot
      );
      this.landmarker = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: beyondRealityConfig.mediapipe.faceLandmarkerModel,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });
    })();

    return this.loadingPromise;
  }

  public detect(
    video: HTMLVideoElement,
    timestampMs: number,
    mirrorX = true
  ): TrackedFaceState | null {
    if (!this.landmarker || video.readyState < 2 || video.videoWidth === 0) {
      return null;
    }

    const result = this.landmarker.detectForVideo(video, timestampMs);
    const lm = result.faceLandmarks?.[0];
    if (!lm || lm.length < 460) {
      return null;
    }

    const aspect = video.videoWidth / Math.max(1, video.videoHeight);
    const orientation = computeFaceOrientation(
      lm[10], // forehead
      lm[152], // chin
      lm[127], // left temple
      lm[356], // right temple
      lm[33], // eye A
      lm[263], // eye B
      lm[1], // nose tip
      lm[168], // nasal bridge
      mirrorX,
      aspect
    );

    return {
      ...orientation,
      landmarks: lm,
      mirrored: mirrorX,
    };
  }

  public dispose(): void {
    if (this.landmarker) {
      this.landmarker.close();
      this.landmarker = null;
    }
    this.loadingPromise = null;
  }
}
