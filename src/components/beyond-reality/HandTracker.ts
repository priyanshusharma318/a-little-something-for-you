"use client";

import { FilesetResolver, HandLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";

export interface TrackedHandState {
  /** Mirrored visual handedness ("Left" = subject's left hand on screen, "Right" = subject's right) */
  handedness: "Left" | "Right";
  /** Screen-space normalized coordinates [0..1] (0=top/left, 1=bottom/right) */
  palmX: number;
  palmY: number;
  wristX: number;
  wristY: number;
  middleMcpX: number;
  middleMcpY: number;
  indexMcpX: number;
  indexMcpY: number;
  pinkyMcpX: number;
  pinkyMcpY: number;
  thumbTipX: number;
  thumbTipY: number;
  palmScale: number;
  /** Z roll around Three.js camera axis (0 = fingers pointing straight UP +Y!) */
  tiltAngle: number;
  /** True when palm faces toward camera rather than back-of-hand */
  isPalmFacingCamera: boolean;
  isOpen: boolean;
  isFist: boolean;
  isPalmForward: boolean;
  isSnapPose: boolean;
  landmarks: NormalizedLandmark[];
  mirrored: boolean;
}

function dist2D(a: { x: number; y: number }, b: { x: number; y: number }): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Computes upright Three.js rollAngle and handedness-aware palm orientation
 * directly from MediaPipe's 21 hand landmarks.
 */
export function computeHandPoseMetrics(
  lm: { x: number; y: number; z?: number }[],
  rawCategoryName: string | undefined,
  mirrorX: boolean,
  aspectRatio = 16 / 9
): Omit<TrackedHandState, "landmarks" | "mirrored"> {
  const mapX = (x: number) => (mirrorX ? 1 - x : x);

  // MediaPipe hands labels are flipped by horizontal selfie mirroring
  const isRawLeft = rawCategoryName === "Left";
  const handedness: "Left" | "Right" = mirrorX
    ? isRawLeft
      ? "Right"
      : "Left"
    : isRawLeft
    ? "Left"
    : "Right";

  const wrist = lm[0];
  const thumbTip = lm[4];
  const indexMcp = lm[5];
  const middleMcp = lm[9];
  const ringMcp = lm[13];
  const pinkyMcp = lm[17];

  const rawPalmX =
    (wrist.x + indexMcp.x + middleMcp.x + ringMcp.x + pinkyMcp.x) / 5;
  const rawPalmY =
    (wrist.y + indexMcp.y + middleMcp.y + ringMcp.y + pinkyMcp.y) / 5;

  const palmX = mapX(rawPalmX);
  const palmY = rawPalmY;
  const wristX = mapX(wrist.x);
  const wristY = wrist.y;
  const middleMcpX = mapX(middleMcp.x);
  const middleMcpY = middleMcp.y;
  const indexMcpX = mapX(indexMcp.x);
  const indexMcpY = indexMcp.y;
  const pinkyMcpX = mapX(pinkyMcp.x);
  const pinkyMcpY = pinkyMcp.y;
  const thumbTipX = mapX(thumbTip.x);
  const thumbTipY = thumbTip.y;

  // Compute hand Up vector (wrist -> middle MCP) in Three.js world (+X right, +Y UP!)
  const vx = (middleMcpX - wristX) * aspectRatio;
  const vy = wristY - middleMcpY; // Positive when fingers point UP!
  const tiltAngle = Math.atan2(-vx, vy);

  const palmScale = Math.max(0.06, dist2D(wrist, middleMcp));

  // Cross product (wrist->index) x (wrist->pinky) in Three.js +X right, +Y UP determines palm vs dorsal side!
  const vIndX = (indexMcpX - wristX) * aspectRatio;
  const vIndY = wristY - indexMcpY;
  const vPinkX = (pinkyMcpX - wristX) * aspectRatio;
  const vPinkY = wristY - pinkyMcpY;
  const crossZ = vIndX * vPinkY - vIndY * vPinkX;

  // Check anatomical handedness vs 2D winding in Three.js (+X right, +Y UP):
  // - Right hand (palm facing camera): thumb/index(5) is +X relative to wrist, pinky(17) is -X -> crossZ > 0
  // - Left hand (palm facing camera): thumb/index(5) is -X relative to wrist, pinky(17) is +X -> crossZ < 0
  const isPalmFacingCamera = handedness === "Right" ? crossZ > 0 : crossZ < 0;

  const fingerPairs: [number, number][] = [
    [8, 6],
    [12, 10],
    [16, 14],
    [20, 18],
  ];
  let extendedCount = 0;
  const extendedFlags: boolean[] = [];
  for (const [tipIdx, pipIdx] of fingerPairs) {
    const ext = dist2D(lm[tipIdx], wrist) > dist2D(lm[pipIdx], wrist) * 1.12;
    extendedFlags.push(ext);
    if (ext) extendedCount += 1;
  }

  const isOpen = extendedCount >= 3;
  const isFist = extendedCount <= 1;

  // Repulsor palm: >= 4 fingers open and upright/camera-facing
  const isPalmForward =
    extendedCount >= 4 &&
    Math.abs((middleMcp.z ?? 0) - (wrist.z ?? 0)) < 0.16 &&
    dist2D(thumbTip, indexMcp) > palmScale * 0.4;

  // Infinity Snap: thumb tip (4) pinched close to middle fingertip (12) while ring/pinky relaxed
  const thumbMiddleDist = dist2D(thumbTip, lm[12]);
  const isSnapPose =
    thumbMiddleDist < palmScale * 0.48 && !extendedFlags[2] && !extendedFlags[3];

  return {
    handedness,
    palmX,
    palmY,
    wristX,
    wristY,
    middleMcpX,
    middleMcpY,
    indexMcpX,
    indexMcpY,
    pinkyMcpX,
    pinkyMcpY,
    thumbTipX,
    thumbTipY,
    palmScale,
    tiltAngle,
    isPalmFacingCamera,
    isOpen,
    isFist,
    isPalmForward,
    isSnapPose,
  };
}

export class HandTrackerEngine {
  private landmarker: HandLandmarker | null = null;
  private loadingPromise: Promise<void> | null = null;

  public async init(): Promise<void> {
    if (this.landmarker) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(
        beyondRealityConfig.mediapipe.wasmRoot
      );
      this.landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: beyondRealityConfig.mediapipe.handLandmarkerModel,
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.45,
        minHandPresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
      });
    })();

    return this.loadingPromise;
  }

  public detect(
    video: HTMLVideoElement,
    timestampMs: number,
    mirrorX = true
  ): TrackedHandState[] {
    if (!this.landmarker || video.readyState < 2 || video.videoWidth === 0) {
      return [];
    }

    const result = this.landmarker.detectForVideo(video, timestampMs);
    if (!result.landmarks || result.landmarks.length === 0) {
      return [];
    }

    const aspect = video.videoWidth / Math.max(1, video.videoHeight);

    return result.landmarks.map((lm, idx) => ({
      ...computeHandPoseMetrics(
        lm,
        result.handednesses?.[idx]?.[0]?.categoryName,
        mirrorX,
        aspect
      ),
      landmarks: lm,
      mirrored: mirrorX,
    }));
  }

  public dispose(): void {
    if (this.landmarker) {
      this.landmarker.close();
      this.landmarker = null;
    }
    this.loadingPromise = null;
  }
}
