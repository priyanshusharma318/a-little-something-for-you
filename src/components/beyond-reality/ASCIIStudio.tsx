"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CameraOff,
  Upload,
  Video as VideoIcon,
  Image as ImageIcon,
  Play,
  Pause,
  RotateCcw,
  Download,
  Maximize2,
  Minimize2,
  Loader2,
  AlertTriangle,
  Zap,
} from "lucide-react";
import {
  ASCII_CHARSETS,
  AsciiCharsetKey,
  AsciiColorMode,
  AsciiSettings,
  beyondRealityConfig,
  DEFAULT_ASCII_SETTINGS,
  PortraitFraming,
} from "@/config/beyondRealityConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { sampleSourceToAsciiGrid, SampledAsciiGrid } from "./ASCIICharacterGenerator";

interface ASCIIStudioProps {
  photos: PhotoManifestEntry[];
}

type StudioSourceMode = "preset" | "image-upload" | "video-upload" | "webcam";

export function ASCIIStudio({ photos }: ASCIIStudioProps) {
  const [sourceMode, setSourceMode] = useState<StudioSourceMode>("preset");
  const [selectedPreset, setSelectedPreset] = useState<string>(
    beyondRealityConfig.sourcePortraitUrl
  );
  const [framing, setFraming] = useState<PortraitFraming>("portrait");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [settings, setSettings] = useState<AsciiSettings>(DEFAULT_ASCII_SETTINGS);
  const [isPlaying, setIsPlaying] = useState(true);
  const [webcamActive, setWebcamActive] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [recordingMsg, setRecordingMsg] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const gridRef = useRef<SampledAsciiGrid>({ cols: 0, rows: 0, cells: [] });
  const settingsRef = useRef(settings);
  const playingRef = useRef(isPlaying);
  const modeRef = useRef(sourceMode);
  const framingRef = useRef(framing);
  const startTimeRef = useRef(0);
  const explodeStartRef = useRef<number>(-10000);
  const pointerCanvasRef = useRef<{ nx: number; ny: number; active: boolean }>({
    nx: 0.5,
    ny: 0.5,
    active: false,
  });

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    modeRef.current = sourceMode;
  }, [sourceMode]);

  useEffect(() => {
    framingRef.current = framing;
  }, [framing]);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setWebcamActive(false);
  };

  useEffect(() => {
    return () => {
      stopWebcam();
      if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    };
  }, [uploadedUrl]);

  // Load static image when in preset or image-upload mode
  useEffect(() => {
    if (sourceMode !== "preset" && sourceMode !== "image-upload") return;
    const src = sourceMode === "image-upload" && uploadedUrl ? uploadedUrl : selectedPreset;
    if (!src) return;

    let cancelled = false;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onerror = () => {
      if (!cancelled) setStatus("error");
    };

    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      const s = settingsRef.current;
      const cellW = Math.max(4, s.charSize * 0.62 * s.resolution);
      const cellH = Math.max(6, s.charSize * 1.12 * s.resolution);
      const activeFraming: PortraitFraming =
        sourceMode === "image-upload" ? "full" : framingRef.current;

      gridRef.current = sampleSourceToAsciiGrid(
        img,
        s.density,
        s.brightness,
        s.contrast,
        s.charset,
        s.inversion,
        cellW / cellH,
        activeFraming
      );
      setStatus("ready");
    };

    return () => {
      cancelled = true;
    };
  }, [sourceMode, selectedPreset, uploadedUrl]);

  // Re-sample static image cleanly whenever settings/framing change
  useEffect(() => {
    if (sourceMode !== "preset" && sourceMode !== "image-upload") return;
    const img = imgRef.current;
    if (!img || status !== "ready") return;

    const cellW = Math.max(4, settings.charSize * 0.62 * settings.resolution);
    const cellH = Math.max(6, settings.charSize * 1.12 * settings.resolution);
    const activeFraming: PortraitFraming =
      sourceMode === "image-upload" ? "full" : framing;

    gridRef.current = sampleSourceToAsciiGrid(
      img,
      settings.density,
      settings.brightness,
      settings.contrast,
      settings.charset,
      settings.inversion,
      cellW / cellH,
      activeFraming
    );
  }, [
    sourceMode,
    status,
    framing,
    settings.density,
    settings.brightness,
    settings.contrast,
    settings.charset,
    settings.inversion,
    settings.charSize,
    settings.resolution,
  ]);

  const startWebcam = async () => {
    setWebcamError(null);
    stopWebcam();
    setSourceMode("webcam");
    setStatus("loading");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setWebcamActive(true);
      setIsPlaying(true);
      setStatus("ready");
    } catch {
      setWebcamError("Camera permission was declined or unavailable.");
      setWebcamActive(false);
      setStatus("error");
    }
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopWebcam();
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setSourceMode("image-upload");
  };

  const handleUploadVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    stopWebcam();
    if (uploadedUrl) URL.revokeObjectURL(uploadedUrl);
    const url = URL.createObjectURL(file);
    setUploadedUrl(url);
    setSourceMode("video-upload");
    setStatus("ready");
    if (videoRef.current) {
      videoRef.current.srcObject = null;
      videoRef.current.src = url;
      videoRef.current.loop = true;
      videoRef.current.muted = true;
      videoRef.current.play().catch(() => {});
    }
    setIsPlaying(true);
  };

  // Real-time ASCII render loop (handles both live video/webcam frames & static photos)
  useEffect(() => {
    let rafId = 0;
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);

      const s = settingsRef.current;
      const mode = modeRef.current;
      const cellW = Math.max(4, s.charSize * 0.62 * s.resolution);
      const cellH = Math.max(6, s.charSize * 1.12 * s.resolution);

      if ((mode === "webcam" || mode === "video-upload") && videoRef.current) {
        const v = videoRef.current;
        if (v.readyState >= 2 && v.videoWidth > 0 && playingRef.current) {
          gridRef.current = sampleSourceToAsciiGrid(
            v,
            s.density,
            s.brightness,
            s.contrast,
            s.charset,
            s.inversion,
            cellW / cellH,
            "full"
          );
        }
      }

      const canvas = canvasRef.current;
      const grid = gridRef.current;
      if (!canvas || grid.cols === 0 || grid.rows === 0) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const logicalW = Math.round(grid.cols * cellW);
      const logicalH = Math.round(grid.rows * cellH);
      const w = Math.round(logicalW * dpr);
      const h = Math.round(logicalH * dpr);

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = `rgba(4, 4, 9, ${Math.max(0.2, s.bgIntensity)})`;
      ctx.fillRect(0, 0, logicalW, logicalH);

      const fontSize = Math.round(s.charSize * s.resolution);
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      const elapsed = playingRef.current
        ? ((now - startTimeRef.current) / 1000) * s.animSpeed
        : 1;
      const windRad = (s.windDirection * Math.PI) / 180;
      const windX = Math.cos(windRad);
      const windY = Math.sin(windRad);
      const charset = ASCII_CHARSETS[s.charset];
      const loopPhase = ((elapsed % s.loopDuration) / s.loopDuration) * Math.PI * 2;
      const scanRow = ((elapsed * 20) % (grid.rows + 14)) - 7;
      const glitchActive = s.glitch && Math.sin(elapsed * 7.3) > 0.92;
      const glitchRowStart = Math.floor(((Math.sin(elapsed * 19.1) + 1) * 0.5) * grid.rows);

      const explodeElapsed = (now - explodeStartRef.current) / 1000;
      let explodeAmp = 0;
      if (explodeElapsed >= 0 && explodeElapsed < 2.0) {
        if (explodeElapsed < 0.45) {
          const k = explodeElapsed / 0.45;
          explodeAmp = 1 - Math.pow(1 - k, 3);
        } else {
          const k = (explodeElapsed - 0.45) / 1.55;
          explodeAmp = Math.pow(1 - k, 2.2);
        }
      }

      const ptr = pointerCanvasRef.current;
      const ptrX = ptr.nx * logicalW;
      const ptrY = ptr.ny * logicalH;
      const centerX = logicalW * 0.5;
      const centerY = logicalH * 0.45;

      for (let i = 0; i < grid.cells.length; i++) {
        const cell = grid.cells[i];
        const drawCol = mode === "webcam" ? grid.cols - 1 - cell.col : cell.col;
        let x = (drawCol + 0.5) * cellW;
        let y = (cell.row + 0.5) * cellH;

        if (cell.lum < 0.06 || cell.char === " ") continue;

        if (explodeAmp > 0.002) {
          const dxE = x - centerX;
          const dyE = y - centerY;
          const distE = Math.hypot(dxE, dyE) || 1;
          const swirl = (i % 19) * 0.34;
          x += ((dxE / distE) * 180 + Math.cos(swirl + elapsed * 3) * 65) * explodeAmp;
          y += ((dyE / distE) * 180 + Math.sin(swirl + elapsed * 3) * 65) * explodeAmp;
        }

        if (ptr.active) {
          const dxP = x - ptrX;
          const dyP = y - ptrY;
          const distP = Math.hypot(dxP, dyP);
          const radiusP = Math.min(logicalW, logicalH) * 0.24;
          if (distP < radiusP) {
            const influence = Math.pow(1 - distP / radiusP, 2);
            const angleP = Math.atan2(dyP, dxP);
            const waveP = 18 + Math.sin(distP * 0.12 - elapsed * 8) * 10;
            x += Math.cos(angleP) * influence * waveP;
            y += Math.sin(angleP) * influence * waveP;
          }
        }

        if (s.waveDistortion && s.waveAmplitude > 0) {
          const wave =
            Math.sin(cell.row * 0.2 + loopPhase + cell.col * 0.05) *
            s.waveAmplitude *
            (1 - s.motionStability * 0.5) *
            s.distortionIntensity;
          x += wave * windX;
          y += wave * 0.35 * windY;
        }

        if (s.particleMovement) {
          const drift =
            Math.sin(loopPhase * 2 + cell.col * 0.3 + cell.row * 0.25) *
            (1 - s.smoothness * 0.72) *
            1.6;
          x += drift * windX;
          y += drift * windY;
        }

        if (glitchActive && Math.abs(cell.row - glitchRowStart) <= 2) {
          x += Math.sin(elapsed * 60 + cell.row) * 12 * s.distortionIntensity;
        }

        const distScan = Math.abs(cell.row - scanRow);
        const scanBoost = s.scanlines && distScan < 3 ? (1 - distScan / 3) * 0.28 : 0;

        let glyph = cell.char;
        let lum = Math.min(1, cell.lum + scanBoost);
        if (s.flicker) {
          const n = Math.sin(elapsed * 12 + cell.col * 1.7 + cell.row * 2.3);
          if (n > 0.9 && lum > 0.16) {
            lum *= 0.8;
            const curIdx = charset.indexOf(glyph);
            if (curIdx > 0 && curIdx < charset.length - 1) {
              glyph = charset[Math.max(0, curIdx - 1)];
            }
          }
        }

        if (s.colorMode === "color") {
          const boost = 0.7 + lum * 0.6;
          ctx.fillStyle = `rgba(${Math.min(255, Math.round(cell.r * boost))}, ${Math.min(
            255,
            Math.round(cell.g * boost)
          )}, ${Math.min(255, Math.round(cell.b * boost))}, ${Math.min(1, lum + 0.14)})`;
        } else if (s.colorMode === "neon-green") {
          ctx.fillStyle = `rgba(74, ${Math.min(255, Math.round(135 + lum * 120))}, 92, ${Math.min(
            1,
            lum + 0.12
          )})`;
        } else if (s.colorMode === "lavender") {
          ctx.fillStyle = `rgba(${Math.min(255, Math.round(170 + lum * 85))}, ${Math.min(
            255,
            Math.round(145 + lum * 95)
          )}, 255, ${Math.min(1, lum + 0.12)})`;
        } else {
          const v = Math.min(255, Math.round(78 + lum * 177));
          ctx.fillStyle = `rgba(${v}, ${Math.max(0, v - 4)}, ${Math.max(0, v - 14)}, ${Math.min(
            1,
            lum + 0.14
          )})`;
        }

        if (s.rgbVariation && (cell.edge > 0.42 || glitchActive)) {
          ctx.fillStyle = `rgba(251, 113, 133, ${Math.min(0.8, lum)})`;
          ctx.fillText(glyph, x - 1.1, y);
          ctx.fillStyle = `rgba(192, 132, 252, ${Math.min(0.8, lum)})`;
          ctx.fillText(glyph, x + 1.1, y);
        }

        ctx.fillText(glyph, x, y);
      }

      if (s.scanlines) {
        ctx.fillStyle = "rgba(0,0,0,0.15)";
        for (let sy = 0; sy < logicalH; sy += 4) {
          ctx.fillRect(0, sy, logicalW, 1);
        }
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const update = <K extends keyof AsciiSettings>(key: K, val: AsciiSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "living-ascii-studio.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleExportWebm = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setRecordingMsg("WebM export is unsupported in this browser.");
      return;
    }
    try {
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "living-ascii-studio.webm";
        a.click();
        URL.revokeObjectURL(url);
        setRecordingMsg("Saved living-ascii-studio.webm");
      };
      setRecordingMsg("Recording 3s WebM clip...");
      recorder.start();
      window.setTimeout(() => recorder.state !== "inactive" && recorder.stop(), 3000);
    } catch {
      setRecordingMsg("WebM capture failed on this browser.");
    }
  };

  return (
    <div
      ref={containerRef}
      className="rounded-3xl bg-[#040409] border border-zinc-800 shadow-2xl overflow-hidden text-zinc-100 font-mono"
    >
      <video ref={videoRef} playsInline muted className="hidden" />

      {/* Input Source Selector Bar */}
      <div className="px-4 py-3 bg-zinc-950 border-b border-zinc-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-200 mr-1">
            Living ASCII Studio
          </span>

          <select
            aria-label="Choose uploaded portrait"
            value={selectedPreset}
            onChange={(e) => {
              stopWebcam();
              setSelectedPreset(e.target.value);
              setSourceMode("preset");
            }}
            className="rounded-lg bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-[11px] text-zinc-100"
          >
            {photos.map((p, i) => (
              <option key={p.id} value={p.imageUrl}>
                Photo {i + 1} ({p.imageUrl.split("/").pop()})
              </option>
            ))}
          </select>

          {sourceMode === "preset" && (
            <div className="inline-flex rounded-lg bg-zinc-900 border border-zinc-700 p-0.5">
              {(["portrait", "full"] as PortraitFraming[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFraming(f)}
                  className={`rounded-md px-2 py-1 text-[10px] uppercase cursor-pointer ${
                    framing === f
                      ? "bg-violet-300 text-slate-950 font-bold"
                      : "text-zinc-300"
                  }`}
                >
                  {f === "portrait" ? "Portrait" : "Full"}
                </button>
              ))}
            </div>
          )}

          <label className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer">
            <ImageIcon className="w-3.5 h-3.5 text-purple-300" />
            <span>Upload Photo</span>
            <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
          </label>

          <label className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer">
            <VideoIcon className="w-3.5 h-3.5 text-pink-300" />
            <span>Upload Video</span>
            <input type="file" accept="video/*" onChange={handleUploadVideo} className="hidden" />
          </label>

          {!webcamActive ? (
            <button
              type="button"
              onClick={startWebcam}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-200/15 hover:bg-amber-200/25 border border-amber-200/50 text-amber-200 px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Start Live Webcam</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                stopWebcam();
                setSourceMode("preset");
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-rose-200 px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
            >
              <CameraOff className="w-3.5 h-3.5" />
              <span>Stop Webcam</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              explodeStartRef.current = performance.now();
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-400/20 hover:bg-rose-400/30 border border-rose-300/60 text-rose-200 px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Explode</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              startTimeRef.current = performance.now();
              explodeStartRef.current = -10000;
              setIsPlaying(true);
            }}
            className="rounded-lg bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            Restart
          </button>

          <button
            type="button"
            onClick={() => setSettings(DEFAULT_ASCII_SETTINGS)}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            onClick={handleExportWebm}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>WebM</span>
          </button>

          <button
            type="button"
            aria-label="Toggle fullscreen studio"
            onClick={() => {
              const el = containerRef.current;
              if (!el) return;
              if (!document.fullscreenElement) {
                el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
              } else {
                document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
              }
            }}
            className="rounded-lg bg-zinc-900 border border-zinc-700 p-1.5 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Studio Viewport + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 bg-[#040409] flex flex-col items-center justify-center p-4 min-h-[380px] sm:min-h-[500px] relative">
          {webcamError && (
            <p className="mb-3 text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg px-3 py-2">
              {webcamError}
            </p>
          )}

          {status === "loading" && (
            <div className="flex flex-col items-center gap-2 text-xs text-amber-200">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Preparing Living ASCII feed...</span>
            </div>
          )}

          {status === "error" && !webcamError && (
            <div className="flex flex-col items-center gap-2 text-xs text-rose-200">
              <AlertTriangle className="w-5 h-5 text-rose-300" />
              <span>Could not load media source.</span>
            </div>
          )}

          <canvas
            ref={canvasRef}
            onClick={() => {
              explodeStartRef.current = performance.now();
            }}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerCanvasRef.current = {
                nx: (e.clientX - rect.left) / rect.width,
                ny: (e.clientY - rect.top) / rect.height,
                active: true,
              };
            }}
            onPointerLeave={() => {
              pointerCanvasRef.current.active = false;
            }}
            className={`max-w-full max-h-[65vh] w-auto h-auto rounded-lg cursor-pointer touch-none ${
              status === "ready" ? "block" : "hidden"
            }`}
          />
          {recordingMsg && <p className="mt-2 text-[11px] text-amber-200">{recordingMsg}</p>}
        </div>

        <div className="lg:col-span-4 bg-zinc-950 border-t lg:border-t-0 lg:border-l border-zinc-800 p-4 space-y-3 max-h-[540px] overflow-y-auto text-[11px]">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200">
            Live Engine Controls
          </p>

          {(
            [
              ["Density", "density", 48, 176, 4],
              ["Char Size", "charSize", 6, 15, 1],
              ["Brightness", "brightness", -0.35, 0.35, 0.02],
              ["Contrast", "contrast", 0.6, 2.4, 0.05],
              ["Resolution", "resolution", 0.6, 1.4, 0.1],
              ["Bg Alpha", "bgIntensity", 0.2, 1, 0.05],
              ["Speed", "animSpeed", 0.2, 2.4, 0.1],
              ["Wave Amp", "waveAmplitude", 0, 16, 0.5],
              ["Smoothness", "smoothness", 0.1, 1, 0.05],
              ["Stability", "motionStability", 0.1, 1, 0.05],
              ["Loop (s)", "loopDuration", 4, 16, 1],
              ["Wind Angle", "windDirection", -180, 180, 15],
              ["Distortion", "distortionIntensity", 0, 2, 0.1],
            ] as [string, keyof AsciiSettings, number, number, number][]
          ).map(([label, key, min, max, step]) => (
            <label key={key} className="flex items-center justify-between gap-2">
              <span className="text-zinc-400 w-24 shrink-0">{label}</span>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={settings[key] as number}
                onChange={(e) => update(key, parseFloat(e.target.value) as never)}
                className="flex-1 accent-amber-200 cursor-pointer"
              />
              <span className="w-9 text-right text-zinc-300 tabular-nums">
                {Number.isInteger(step)
                  ? (settings[key] as number)
                  : (settings[key] as number).toFixed(1)}
              </span>
            </label>
          ))}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <select
              aria-label="Studio charset"
              value={settings.charset}
              onChange={(e) => update("charset", e.target.value as AsciiCharsetKey)}
              className="rounded-md bg-zinc-900 border border-zinc-700 px-2 py-1"
            >
              <option value="classic">Classic</option>
              <option value="dense">Dense</option>
              <option value="geometric">Geometric</option>
              <option value="minimal">Minimal</option>
            </select>

            <select
              aria-label="Studio color mode"
              value={settings.colorMode}
              onChange={(e) => update("colorMode", e.target.value as AsciiColorMode)}
              className="rounded-md bg-zinc-900 border border-zinc-700 px-2 py-1"
            >
              <option value="warm-white">Warm White</option>
              <option value="color">Full Color</option>
              <option value="neon-green">Neon Green</option>
              <option value="lavender">Lavender</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-zinc-800">
            {(
              [
                ["scanlines", "Scanlines"],
                ["glitch", "Glitch"],
                ["flicker", "Flickering"],
                ["particleMovement", "Particles"],
                ["rgbVariation", "RGB Shift"],
                ["inversion", "Invert"],
                ["waveDistortion", "Wave"],
              ] as [keyof AsciiSettings, string][]
            ).map(([key, label]) => {
              const active = Boolean(settings[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => update(key, !active as never)}
                  className={`rounded-md px-2.5 py-1.5 text-left border cursor-pointer ${
                    active
                      ? "bg-amber-200/15 border-amber-200/60 text-amber-200"
                      : "bg-zinc-900 border-zinc-800 text-zinc-400"
                  }`}
                >
                  {active ? "● " : "○ "}
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
