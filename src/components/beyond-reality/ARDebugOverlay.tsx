"use client";

import { useEffect, useRef } from "react";
import { TrackedFaceState } from "./FaceTracker";
import { TrackedHandState } from "./HandTracker";

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

interface ARDebugOverlayProps {
  face: TrackedFaceState | null;
  hands: TrackedHandState[];
  videoAspect: number;
  visible: boolean;
}

function toCoverPx(
  nx: number,
  ny: number,
  w: number,
  h: number,
  videoAspect: number
): [number, number] {
  const containerAspect = w / Math.max(1, h);
  let sx = nx;
  let sy = ny;
  if (videoAspect > containerAspect) {
    sx = 0.5 + (nx - 0.5) * (videoAspect / containerAspect);
  } else if (videoAspect < containerAspect) {
    sy = 0.5 + (ny - 0.5) * (containerAspect / videoAspect);
  }
  return [sx * w, sy * h];
}

/**
 * Developer-only 2D canvas overlay rendering exact MediaPipe face landmarks,
 * forehead/eye/nose/chin anchors, wrist & finger skeletons, and Euler readouts.
 */
export function ARDebugOverlay({
  face,
  hands,
  videoAspect,
  visible,
}: ARDebugOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.clientWidth || 720;
    const h = canvas.clientHeight || 480;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.clearRect(0, 0, w, h);
    if (!visible) return;

    // 1. Face Landmarks + Key Anchor Points
    if (face) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
      for (let i = 0; i < face.landmarks.length; i += 3) {
        const lm = face.landmarks[i];
        const xNorm = face.mirrored ? 1 - lm.x : lm.x;
        const [px, py] = toCoverPx(xNorm, lm.y, w, h, videoAspect);
        ctx.fillRect(px - 1, py - 1, 2, 2);
      }

      const anchors: { label: string; pt: { x: number; y: number }; color: string }[] = [
        { label: "FOREHEAD", pt: face.forehead, color: "#fde047" },
        { label: "L-EYE", pt: face.leftEye, color: "#38bdf8" },
        { label: "R-EYE", pt: face.rightEye, color: "#38bdf8" },
        { label: "NOSE", pt: face.nose, color: "#fb7185" },
        { label: "CHIN", pt: face.chin, color: "#a78bfa" },
      ];

      ctx.font = "600 10px ui-monospace, monospace";
      for (const a of anchors) {
        const [px, py] = toCoverPx(a.pt.x, a.pt.y, w, h, videoAspect);
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillText(a.label, px + 6, py - 4);
      }

      // Vertical chin -> forehead vector line
      const [cx, cy] = toCoverPx(face.chin.x, face.chin.y, w, h, videoAspect);
      const [fx, fy] = toCoverPx(face.forehead.x, face.forehead.y, w, h, videoAspect);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect(10, 10, 260, 24);
      ctx.fillStyle = "#7dd3fc";
      const deg = (r: number) => Math.round((r * 180) / Math.PI);
      ctx.fillText(
        `FACE r:${deg(face.rollAngle)}° y:${deg(face.yawAngle)}° p:${deg(face.pitchAngle)}° s:${face.faceScale.toFixed(2)}`,
        16,
        26
      );
    }

    // 2. Hand Landmarks, Wrist-to-Middle Vector & Orientation Readout
    hands.forEach((hand, idx) => {
      ctx.strokeStyle = hand.handedness === "Left" ? "#fbbf24" : "#f472b6";
      ctx.lineWidth = 2;

      for (const [a, b] of HAND_CONNECTIONS) {
        const lmA = hand.landmarks[a];
        const lmB = hand.landmarks[b];
        if (!lmA || !lmB) continue;
        const ax = hand.mirrored ? 1 - lmA.x : lmA.x;
        const bx = hand.mirrored ? 1 - lmB.x : lmB.x;
        const [pxA, pyA] = toCoverPx(ax, lmA.y, w, h, videoAspect);
        const [pxB, pyB] = toCoverPx(bx, lmB.y, w, h, videoAspect);
        ctx.beginPath();
        ctx.moveTo(pxA, pyA);
        ctx.lineTo(pxB, pyB);
        ctx.stroke();
      }

      const keyPoints: [number, string][] = [
        [0, "WRIST"],
        [4, "THUMB"],
        [9, "MCP"],
        [17, "PINKY"],
      ];
      ctx.font = "600 10px ui-monospace, monospace";
      for (const [ptIdx, label] of keyPoints) {
        const lm = hand.landmarks[ptIdx];
        const xNorm = hand.mirrored ? 1 - lm.x : lm.x;
        const [px, py] = toCoverPx(xNorm, lm.y, w, h, videoAspect);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillText(label, px + 5, py + 3);
      }

      const [wx, wy] = toCoverPx(hand.wristX, hand.wristY, w, h, videoAspect);
      const [mx, my] = toCoverPx(hand.middleMcpX, hand.middleMcpY, w, h, videoAspect);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      const rollDeg = Math.round((hand.tiltAngle * 180) / Math.PI);
      const barY = 40 + idx * 24;
      ctx.fillStyle = "rgba(2, 6, 23, 0.78)";
      ctx.fillRect(10, barY, 275, 22);
      ctx.fillStyle = hand.handedness === "Left" ? "#fde047" : "#f9a8d4";
      ctx.fillText(
        `${hand.handedness.toUpperCase()} ${hand.isPalmFacingCamera ? "PALM" : "BACK"} r:${rollDeg}°${hand.isPalmForward ? " REPULSE" : ""}`,
        16,
        barY + 15
      );
    });
  }, [face, hands, videoAspect, visible]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-30"
    />
  );
}
