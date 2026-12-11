"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  CameraOff,
  RefreshCw,
  Shield,
  Hand,
  Volume2,
  VolumeX,
  Aperture,
  Download,
  Share2,
  Sparkles,
  LogOut,
  Zap,
  X,
  Eye,
  EyeOff,
  Bug,
} from "lucide-react";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { isWebGLAvailable } from "@/lib/webgl";
import { soundEngine } from "@/lib/audio";
import { FaceTrackerEngine, TrackedFaceState } from "./FaceTracker";
import { HandTrackerEngine, TrackedHandState } from "./HandTracker";
import { HandLandmarks } from "./HandLandmarks";
import { ARDebugOverlay } from "./ARDebugOverlay";
import { AvengersARCanvas, AvengersStudioMode } from "./AvengersARCanvas";

const IS_DEV = process.env.NODE_ENV === "development";

interface AvengersARExperienceProps {
  onExit?: () => void;
}

export function AvengersARExperience({ onExit }: AvengersARExperienceProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const faceTrackerRef = useRef<FaceTrackerEngine | null>(null);
  const handTrackerRef = useRef<HandTrackerEngine | null>(null);
  const rafRef = useRef<number>(0);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [webglOk] = useState(() => isWebGLAvailable());
  const [studioMode, setStudioMode] = useState<AvengersStudioMode>("full");
  const [cameraActive, setCameraActive] = useState(false);
  const [previewFallback, setPreviewFallback] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [canSwitchCamera, setCanSwitchCamera] = useState(false);
  const [videoAspect, setVideoAspect] = useState(16 / 9);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modelSource, setModelSource] = useState<"loading" | "glb" | "fallback">("loading");

  const [showHelmet, setShowHelmet] = useState(true);
  const [showGauntlets, setShowGauntlets] = useState(true);
  const [showLandmarks, setShowLandmarks] = useState(false);
  const [showDebugOverlay, setShowDebugOverlay] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [face, setFace] = useState<TrackedFaceState | null>(null);
  const [hands, setHands] = useState<TrackedHandState[]>([]);
  const [snapBannerVisible, setSnapBannerVisible] = useState(false);
  const [repulsorFlashVisible, setRepulsorFlashVisible] = useState(false);
  const [snapTriggerTimestamp, setSnapTriggerTimestamp] = useState(0);
  const [repulsorBlastTimestamp, setRepulsorBlastTimestamp] = useState(0);

  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [canSharePhoto] = useState(
    () => typeof navigator !== "undefined" && typeof navigator.share === "function"
  );

  const modeRef = useRef<AvengersStudioMode>(studioMode);
  const facingRef = useRef(facingMode);
  const helmetOnRef = useRef(showHelmet);
  const gauntletsOnRef = useRef(showGauntlets);
  const soundOnRef = useRef(soundEnabled);
  const lastSnapAtRef = useRef(0);
  const lastRepulsorAtRef = useRef(0);
  const wasSnapPinchRef = useRef(false);
  const wasRepulsorRef = useRef(false);

  useEffect(() => {
    modeRef.current = studioMode;
  }, [studioMode]);

  useEffect(() => {
    facingRef.current = facingMode;
  }, [facingMode]);

  useEffect(() => {
    helmetOnRef.current = showHelmet;
  }, [showHelmet]);

  useEffect(() => {
    gauntletsOnRef.current = showGauntlets;
  }, [showGauntlets]);

  useEffect(() => {
    soundOnRef.current = soundEnabled;
  }, [soundEnabled]);

  const selectStudioMode = (next: AvengersStudioMode) => {
    setStudioMode(next);
    if (next === "ironman") {
      setShowHelmet(true);
      setShowGauntlets(false);
    } else if (next === "gauntlet") {
      setShowHelmet(false);
      setShowGauntlets(true);
    } else {
      setShowHelmet(true);
      setShowGauntlets(true);
    }
  };

  const triggerRepulsorFlash = useCallback(() => {
    const now = performance.now();
    if (now - lastRepulsorAtRef.current < 1600) return;
    lastRepulsorAtRef.current = now;
    setRepulsorBlastTimestamp(now);
    setRepulsorFlashVisible(true);
    if (soundOnRef.current) soundEngine.playRepulsorBlast();
    window.setTimeout(() => setRepulsorFlashVisible(false), 380);
  }, []);

  const triggerSnapEffect = useCallback(() => {
    const now = performance.now();
    if (now - lastSnapAtRef.current < 2800) return;
    lastSnapAtRef.current = now;
    setSnapTriggerTimestamp(now);
    setSnapBannerVisible(true);

    if (soundOnRef.current) {
      soundEngine.playInfinitySnap();
    }

    confetti({
      particleCount: 115,
      spread: 88,
      origin: { y: 0.55 },
      colors: ["#c084fc", "#fde047", "#fbbf24", "#38bdf8", "#f472b6"],
    });

    window.setTimeout(() => {
      setSnapBannerVisible(false);
    }, 2600);
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setFace(null);
    setHands([]);
  }, []);

  const startCamera = async (requestedFacing: "user" | "environment" = facingMode) => {
    if (initializing) return;
    if (!webglOk) {
      setErrorMsg("WebGL is unavailable in this browser. Launching 3D Sandbox Fallback.");
      setPreviewFallback(true);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg("Camera API is unsupported on this browser. Showing 3D Sandbox Fallback.");
      setPreviewFallback(true);
      return;
    }

    stopCamera();
    setPreviewFallback(false);
    setInitializing(true);
    setErrorMsg(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: requestedFacing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;

      if (navigator.mediaDevices.enumerateDevices) {
        const devs = await navigator.mediaDevices.enumerateDevices();
        setCanSwitchCamera(devs.filter((d) => d.kind === "videoinput").length > 1);
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        if (videoRef.current.videoWidth > 0 && videoRef.current.videoHeight > 0) {
          setVideoAspect(videoRef.current.videoWidth / videoRef.current.videoHeight);
        }
      }

      if (!faceTrackerRef.current) faceTrackerRef.current = new FaceTrackerEngine();
      if (!handTrackerRef.current) handTrackerRef.current = new HandTrackerEngine();

      await Promise.all([
        faceTrackerRef.current.init(),
        handTrackerRef.current.init(),
      ]);

      setCameraActive(true);
      setInitializing(false);

      let lastDetect = 0;
      const detectLoop = (now: number) => {
        rafRef.current = window.requestAnimationFrame(detectLoop);
        const video = videoRef.current;
        if (!video) return;

        if (now - lastDetect < 32) return;
        lastDetect = now;

        const mirrorX = facingRef.current === "user";
        const curMode = modeRef.current;
        const needFace = helmetOnRef.current && curMode !== "gauntlet";
        const needHands =
          (gauntletsOnRef.current && curMode !== "ironman") || curMode === "ironman";

        if (needFace && faceTrackerRef.current) {
          setFace(faceTrackerRef.current.detect(video, now, mirrorX));
        } else {
          setFace(null);
        }

        if (needHands && handTrackerRef.current) {
          const detectedHands = handTrackerRef.current.detect(video, now, mirrorX);
          setHands(detectedHands);

          const anyPalmForward =
            curMode !== "gauntlet" && detectedHands.some((h) => h.isPalmForward);
          if (anyPalmForward && !wasRepulsorRef.current) {
            triggerRepulsorFlash();
          }
          wasRepulsorRef.current = anyPalmForward;

          if (curMode !== "ironman") {
            const anyPinchNow = detectedHands.some((h) => h.isSnapPose);
            if (anyPinchNow && !wasSnapPinchRef.current) {
              wasSnapPinchRef.current = true;
            } else if (!anyPinchNow && wasSnapPinchRef.current) {
              wasSnapPinchRef.current = false;
              triggerSnapEffect();
            }
          }
        } else {
          setHands([]);
        }
      };

      rafRef.current = window.requestAnimationFrame(detectLoop);
    } catch {
      stopCamera();
      setInitializing(false);
      setErrorMsg(
        "Camera permission was declined or unavailable. Allow camera access or explore the 3D Sandbox Fallback below."
      );
    }
  };

  const handleSwitchCamera = async () => {
    const nextFacing = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacing);
    if (cameraActive) {
      await startCamera(nextFacing);
    }
  };

  const handleCapturePhoto = () => {
    const glCanvas = glCanvasRef.current;
    if (!glCanvas) return;

    const exportCanvas = document.createElement("canvas");
    const w = glCanvas.width || 1280;
    const h = glCanvas.height || 720;
    exportCanvas.width = w;
    exportCanvas.height = h;
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#04040b";
    ctx.fillRect(0, 0, w, h);

    // Match CSS `object-cover` crop cleanly so video aligns 1:1 with Three.js overlay
    const video = videoRef.current;
    if (cameraActive && video && video.readyState >= 2 && video.videoWidth > 0) {
      const vidAspect = video.videoWidth / video.videoHeight;
      const outAspect = w / h;
      let sx = 0;
      let sy = 0;
      let sw = video.videoWidth;
      let sh = video.videoHeight;

      if (vidAspect > outAspect) {
        sw = Math.round(video.videoHeight * outAspect);
        sx = Math.round((video.videoWidth - sw) * 0.5);
      } else if (vidAspect < outAspect) {
        sh = Math.round(video.videoWidth / outAspect);
        sy = Math.round((video.videoHeight - sh) * 0.5);
      }

      ctx.save();
      if (facingMode === "user") {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, w, h);
      ctx.restore();
    }

    ctx.drawImage(glCanvas, 0, 0, w, h);

    if (snapBannerVisible) {
      ctx.fillStyle = "rgba(88, 28, 135, 0.72)";
      ctx.fillRect(w * 0.22, h * 0.42, w * 0.56, h * 0.16);
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = `700 ${Math.round(w * 0.036)}px serif`;
      ctx.fillText(beyondRealityConfig.avengersStudio.snapMessage, w * 0.5, h * 0.52);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(253, 224, 71, 0.9)";
    ctx.font = `700 ${Math.round(w * 0.018)}px ui-monospace, monospace`;
    ctx.fillText("AVENGERS AR STUDIO · 12 DEC 2026", 24, h - 24);

    setCapturedPhotoUrl(exportCanvas.toDataURL("image/png"));
  };

  const handleSaveCaptured = () => {
    if (!capturedPhotoUrl) return;
    const link = document.createElement("a");
    link.download = "avengers-ar-studio.png";
    link.href = capturedPhotoUrl;
    link.click();
  };

  const handleShareCaptured = async () => {
    if (!capturedPhotoUrl || !navigator.share) return;
    try {
      const res = await fetch(capturedPhotoUrl);
      const blob = await res.blob();
      const file = new File([blob], "avengers-ar-studio.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "Avengers AR Studio",
          text: "Birthday Hero Moment ✨",
          files: [file],
        });
      }
    } catch {
      // User cancelled share or share sheets unsupported for files
    }
  };

  const handleExit = () => {
    stopCamera();
    setPreviewFallback(false);
    setCapturedPhotoUrl(null);
    onExit?.();
  };

  useEffect(() => {
    return () => {
      stopCamera();
      faceTrackerRef.current?.dispose();
      handTrackerRef.current?.dispose();
      faceTrackerRef.current = null;
      handTrackerRef.current = null;
    };
  }, [stopCamera]);

  const hasRepulsor = studioMode !== "gauntlet" && hands.some((h) => h.isPalmForward);

  return (
    <div className="rounded-3xl bg-[#04030c] border border-amber-400/35 shadow-[0_24px_80px_rgba(147,51,234,0.22)] overflow-hidden text-zinc-100 font-mono">
      {/* Studio Title & Mode Selector Bar */}
      <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-[#13060a] via-[#090814] to-[#130820] border-b border-amber-400/25 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <h2 className="text-sm sm:text-base font-black uppercase tracking-[0.22em] text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-200 to-purple-300">
              {beyondRealityConfig.avengersStudio.title}
            </h2>
          </div>
          <p className="text-xs text-zinc-300 font-sans mt-0.5">
            {beyondRealityConfig.avengersStudio.subtitle}
          </p>
        </div>

        <div
          role="group"
          aria-label="Avengers AR Mode Selector"
          className="inline-flex flex-wrap rounded-2xl bg-black/60 backdrop-blur-md border border-white/10 p-1 gap-1"
        >
          {(
            [
              ["ironman", "Iron Man"],
              ["gauntlet", "Infinity Gauntlet"],
              ["full", "Full Avengers Mode"],
            ] as [AvengersStudioMode, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => selectStudioMode(id)}
              className={`rounded-xl px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                studioMode === id
                  ? id === "ironman"
                    ? "bg-gradient-to-r from-red-600 to-amber-400 text-slate-950 shadow-md"
                    : id === "gauntlet"
                    ? "bg-gradient-to-r from-amber-400 to-purple-400 text-slate-950 shadow-md"
                    : "bg-gradient-to-r from-red-500 via-amber-300 to-purple-400 text-slate-950 shadow-md"
                  : "text-zinc-300 hover:text-white hover:bg-white/5"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Glass Control Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-zinc-950/90 border-b border-zinc-800/80">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowHelmet((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
              showHelmet
                ? "bg-red-500/25 border-red-400/60 text-red-200"
                : "bg-zinc-900 border-zinc-800 text-zinc-400"
            }`}
          >
            <Shield className="w-3 h-3" />
            <span>Helmet {showHelmet ? "On" : "Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGauntlets((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold border cursor-pointer transition-colors ${
              showGauntlets
                ? "bg-amber-400/25 border-amber-300/60 text-amber-200"
                : "bg-zinc-900 border-zinc-800 text-zinc-400"
            }`}
          >
            <Hand className="w-3 h-3" />
            <span>Gauntlets {showGauntlets ? "On" : "Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="inline-flex items-center gap-1 rounded-full bg-zinc-900 border border-zinc-700 px-3 py-1 text-[11px] cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-sky-300" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-zinc-400" />
            )}
            <span>{soundEnabled ? "Sound On" : "Sound Off"}</span>
          </button>

          {cameraActive && (
            <button
              type="button"
              onClick={() => setShowLandmarks((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-zinc-900 border border-zinc-700 px-3 py-1 text-[11px] cursor-pointer"
            >
              {showLandmarks ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{showLandmarks ? "Hide Mesh" : "Hand Mesh"}</span>
            </button>
          )}

          {IS_DEV && (cameraActive || previewFallback) && (
            <button
              type="button"
              onClick={() => setShowDebugOverlay((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] border cursor-pointer ${
                showDebugOverlay
                  ? "bg-cyan-400/25 border-cyan-300/60 text-cyan-200"
                  : "bg-zinc-900 border-zinc-700 text-zinc-400"
              }`}
            >
              <Bug className="w-3 h-3" />
              <span>{showDebugOverlay ? "Debug On" : "Dev Debug"}</span>
            </button>
          )}
        </div>

        {(cameraActive || previewFallback) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {(canSwitchCamera || cameraActive) && (
              <button
                type="button"
                onClick={handleSwitchCamera}
                className="inline-flex items-center gap-1 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-3 py-1 text-[11px] cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Switch Camera</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCapturePhoto}
              className="inline-flex items-center gap-1 rounded-full bg-purple-400/20 hover:bg-purple-400/30 border border-purple-300/55 text-purple-100 px-3.5 py-1 text-[11px] font-semibold cursor-pointer"
            >
              <Aperture className="w-3.5 h-3.5" />
              <span>Capture Photo</span>
            </button>

            <button
              type="button"
              onClick={handleExit}
              className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 border border-rose-400/60 text-rose-200 px-3 py-1 text-[11px] font-semibold cursor-pointer"
            >
              {cameraActive ? <CameraOff className="w-3 h-3" /> : <LogOut className="w-3 h-3" />}
              <span>Exit Experience</span>
            </button>
          </div>
        )}
      </div>

      {/* Large Live Camera & Three.js GLB Overlay Viewport */}
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] min-h-[400px] bg-gradient-to-b from-[#060312] via-[#130722] to-[#05040d] overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          muted
          onLoadedMetadata={() => {
            const v = videoRef.current;
            if (v && v.videoWidth > 0 && v.videoHeight > 0) {
              setVideoAspect(v.videoWidth / v.videoHeight);
            }
          }}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            facingMode === "user" ? "-scale-x-100" : ""
          } ${cameraActive ? "opacity-94" : "opacity-0"}`}
        />

        {(cameraActive || previewFallback) && webglOk && (
          <AvengersARCanvas
            mode={studioMode}
            face={face}
            hands={hands}
            active={cameraActive}
            showHelmet={showHelmet}
            showGauntlets={showGauntlets}
            videoAspect={videoAspect}
            showDebug={IS_DEV && showDebugOverlay}
            snapTriggerTimestamp={snapTriggerTimestamp}
            repulsorBlastTimestamp={repulsorBlastTimestamp}
            previewFallbackMode={previewFallback}
            onWebGLCanvasReady={(c) => {
              glCanvasRef.current = c;
            }}
            onModelSourceChange={setModelSource}
          />
        )}

        <HandLandmarks hands={hands} visible={cameraActive && showLandmarks} />

        {IS_DEV && (
          <ARDebugOverlay
            face={face}
            hands={hands}
            videoAspect={videoAspect}
            visible={showDebugOverlay && (cameraActive || previewFallback)}
          />
        )}

        {/* Repulsor Screen Flash overlay */}
        <AnimatePresence>
          {repulsorFlashVisible && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.45 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,rgba(186,230,253,0.75),rgba(56,189,248,0.22)_55%,transparent_80%)]"
            />
          )}
        </AnimatePresence>

        {/* Infinity Snap Celebration Banner */}
        <AnimatePresence>
          {snapBannerVisible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.84 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.08 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center p-4"
            >
              <div className="rounded-2xl bg-purple-950/85 backdrop-blur-md border border-purple-300/65 px-8 py-5 text-center shadow-[0_0_80px_rgba(168,85,247,0.8)]">
                <p className="text-[11px] uppercase tracking-[0.28em] text-amber-200 mb-1">
                  INFINITY STONES IGNITED
                </p>
                <p className="font-serif text-2xl sm:text-4xl font-black tracking-wider text-white">
                  {beyondRealityConfig.avengersStudio.snapMessage}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Permission Explanation & Start AR Gate */}
        {!cameraActive && !previewFallback && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-500/25 via-amber-400/25 to-purple-500/25 border border-amber-300/50 flex items-center justify-center">
              <Camera className="w-7 h-7 text-amber-200" />
            </div>

            <div className="max-w-lg space-y-2">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                Ready for Your Superhero Transformation?
              </h3>
              <p className="text-xs sm:text-sm text-zinc-300 font-sans leading-relaxed">
                Uses MediaPipe Face &amp; Hand tracking with Three.js GLB models locally in your
                browser. Your camera stream stays 100% on your device — never uploaded or saved.
              </p>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-200 bg-rose-950/75 border border-rose-500/45 rounded-xl px-4 py-2 max-w-md">
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={initializing}
                onClick={() => startCamera(facingMode)}
                className="rounded-full bg-gradient-to-r from-red-600 via-amber-400 to-yellow-300 text-slate-950 px-8 py-3 text-xs sm:text-sm font-bold uppercase tracking-wider shadow-[0_0_32px_rgba(234,179,8,0.45)] cursor-pointer disabled:opacity-60"
              >
                {initializing ? "Loading AR Studio..." : "Start AR"}
              </button>

              <button
                type="button"
                onClick={() => setPreviewFallback(true)}
                className="rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 px-5 py-3 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Open 3D Model Fallback
              </button>
            </div>
          </div>
        )}

        {/* Sandbox Fallback HUD */}
        {previewFallback && (
          <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <span className="rounded-full bg-black/75 border border-amber-300/35 px-3.5 py-1 text-[11px] text-amber-200">
              3D Fallback Sandbox ({modelSource === "glb" ? "GLB Loaded" : "PBR Armor"}) · Move cursor to inspect
            </span>
            <div className="pointer-events-auto flex items-center gap-1.5">
              {studioMode !== "gauntlet" && (
                <button
                  type="button"
                  onClick={triggerRepulsorFlash}
                  className="inline-flex items-center gap-1 rounded-full bg-sky-400/25 hover:bg-sky-400/40 border border-sky-300/60 px-3 py-1 text-[11px] text-sky-100 font-semibold cursor-pointer"
                >
                  <Zap className="w-3 h-3" />
                  <span>Repulsor</span>
                </button>
              )}
              {studioMode !== "ironman" && (
                <button
                  type="button"
                  onClick={triggerSnapEffect}
                  className="inline-flex items-center gap-1 rounded-full bg-purple-500/30 hover:bg-purple-500/45 border border-purple-300/60 px-3 py-1 text-[11px] text-purple-100 font-semibold cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Cosmic Snap</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Live Camera Tracking Guidance */}
        {cameraActive && (
          <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <span className="rounded-full bg-black/75 backdrop-blur-md border border-amber-300/40 px-3.5 py-1.5 text-[11px] text-amber-100">
              {hasRepulsor
                ? "⚡ Repulsor Energy Blast Engaged!"
                : !face && showHelmet && studioMode !== "gauntlet"
                ? "Face not detected yet — center your face to lock the Iron Man Helmet"
                : hands.length === 0 && (showGauntlets || studioMode === "ironman")
                ? "No hands detected — raise one or both hands in view"
                : studioMode === "ironman"
                ? "Point open palm toward camera for Repulsor blast"
                : "Pinch thumb + middle finger & flick open for Infinity Snap!"}
            </span>

            <span className="rounded-full bg-black/75 backdrop-blur-md border border-purple-300/40 px-3 py-1.5 text-[11px] text-purple-200">
              Face: {face ? "Locked" : "Scanning"} · Hands: {hands.length} ·{" "}
              {modelSource === "glb" ? "GLB" : "Fallback"}
            </span>
          </div>
        )}
      </div>

      {/* Captured Photo Save / Share Preview Overlay */}
      {capturedPhotoUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setCapturedPhotoUrl(null)}
        >
          <div
            className="max-w-xl w-full rounded-2xl bg-zinc-950 border border-amber-300/40 p-4 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-200">
                Captured Hero Snapshot
              </span>
              <button
                type="button"
                aria-label="Close captured photo"
                onClick={() => setCapturedPhotoUrl(null)}
                className="rounded-full bg-white/10 hover:bg-white/20 p-1.5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={capturedPhotoUrl}
              alt="Captured Avengers AR Studio snapshot"
              className="w-full rounded-xl border border-white/15"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setCapturedPhotoUrl(null)}
                className="rounded-full bg-zinc-900 border border-zinc-700 px-4 py-2 text-xs text-zinc-200 cursor-pointer"
              >
                Retake
              </button>

              <div className="flex items-center gap-2">
                {canSharePhoto && (
                  <button
                    type="button"
                    onClick={handleShareCaptured}
                    className="inline-flex items-center gap-1.5 rounded-full bg-purple-400/20 hover:bg-purple-400/30 border border-purple-300/50 text-purple-100 px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveCaptured}
                  className="inline-flex items-center gap-1.5 rounded-full bg-amber-300 text-slate-950 hover:bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save Photo</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Privacy & Gesture Summary */}
      <div className="px-4 py-3 bg-zinc-950 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-400">
        <div className="flex flex-wrap gap-4">
          <span>🛡️ Face: Red-and-Gold Helmet</span>
          <span>🖐️ Open Palm: Cyan Repulsor</span>
          <span>🫰 Pinch &amp; Flick: Infinity Snap</span>
        </div>

        <span className="text-[10px] text-zinc-500">
          Processed locally in browser · Nothing uploaded or stored
        </span>
      </div>
    </div>
  );
}
