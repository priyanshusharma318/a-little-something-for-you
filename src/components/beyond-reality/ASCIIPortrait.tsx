"use client";

import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Maximize2,
  Minimize2,
  Download,
  Video,
  Sliders,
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
import { sampleSourceToAsciiGrid, SampledAsciiGrid } from "./ASCIICharacterGenerator";

interface ASCIIPortraitProps {
  imageUrl?: string;
  onNextPhase?: () => void;
  showNextButton?: boolean;
}

export function ASCIIPortrait({
  imageUrl = beyondRealityConfig.sourcePortraitUrl,
  onNextPhase,
  showNextButton = false,
}: ASCIIPortraitProps) {
  const [settings, setSettings] = useState<AsciiSettings>(DEFAULT_ASCII_SETTINGS);
  const [framing, setFraming] = useState<PortraitFraming>("portrait");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordNotice, setRecordNotice] = useState<string | null>(null);
  const [showControls, setShowControls] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const gridRef = useRef<SampledAsciiGrid>({ cols: 0, rows: 0, cells: [] });
  const startTimeRef = useRef<number>(0);
  const settingsRef = useRef<AsciiSettings>(settings);
  const playingRef = useRef<boolean>(isPlaying);
  const revealStartRef = useRef<number>(0);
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

  // Load image safely, show loading state, handle errors, and sample accurately
  useEffect(() => {
    let cancelled = false;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;

    img.onerror = () => {
      if (!cancelled) setStatus("error");
    };

    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      const s = settingsRef.current;
      const cellW = Math.max(4, s.charSize * 0.62 * s.resolution);
      const cellH = Math.max(6, s.charSize * 1.12 * s.resolution);
      const cellAspect = cellW / cellH;

      gridRef.current = sampleSourceToAsciiGrid(
        img,
        s.density,
        s.brightness,
        s.contrast,
        s.charset,
        s.inversion,
        cellAspect,
        framing
      );
      revealStartRef.current = performance.now();
      setStatus("ready");
    };

    return () => {
      cancelled = true;
    };
  }, [imageUrl, framing, reloadKey]);

  // Re-sample immediately when sampling controls change after image is ready
  useEffect(() => {
    const img = imgRef.current;
    if (!img || status !== "ready") return;
    const cellW = Math.max(4, settings.charSize * 0.62 * settings.resolution);
    const cellH = Math.max(6, settings.charSize * 1.12 * settings.resolution);
    gridRef.current = sampleSourceToAsciiGrid(
      img,
      settings.density,
      settings.brightness,
      settings.contrast,
      settings.charset,
      settings.inversion,
      cellW / cellH,
      framing
    );
  }, [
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

  // Real-time 60fps ASCII canvas render loop (only draws after image loads)
  useEffect(() => {
    if (status !== "ready") return;

    let rafId = 0;
    startTimeRef.current = performance.now();
    revealStartRef.current = performance.now();

    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);

      const canvas = canvasRef.current;
      const grid = gridRef.current;
      if (!canvas || grid.cols === 0 || grid.rows === 0) return;

      const s = settingsRef.current;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cellW = Math.max(4, s.charSize * 0.62 * s.resolution);
      const cellH = Math.max(6, s.charSize * 1.12 * s.resolution);
      const logicalW = Math.round(grid.cols * cellW);
      const logicalH = Math.round(grid.rows * cellH);
      const targetW = Math.round(logicalW * dpr);
      const targetH = Math.round(logicalH * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const elapsed = playingRef.current
        ? ((now - startTimeRef.current) / 1000) * s.animSpeed
        : 1.5;

      const assembleProgress = Math.min(
        1,
        (now - revealStartRef.current) / (1500 / Math.max(0.4, s.animSpeed))
      );

      const bgAlpha = Math.max(0.18, Math.min(1, s.bgIntensity));
      ctx.fillStyle = `rgba(4, 4, 9, ${bgAlpha})`;
      ctx.fillRect(0, 0, logicalW, logicalH);

      const fontSize = Math.round(s.charSize * s.resolution);
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      const windRad = (s.windDirection * Math.PI) / 180;
      const windX = Math.cos(windRad);
      const windY = Math.sin(windRad);
      const charset = ASCII_CHARSETS[s.charset];
      const loopPhase = ((elapsed % s.loopDuration) / s.loopDuration) * Math.PI * 2;
      const scanRow = ((elapsed * 20) % (grid.rows + 14)) - 7;

      const glitchActive = s.glitch && Math.sin(elapsed * 7.3) > 0.92;
      const glitchRowStart = Math.floor(((Math.sin(elapsed * 19.1) + 1) * 0.5) * grid.rows);

      // Click explosion & reconstruction envelope (0 -> 1 burst -> 0 settle)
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

        const rowThreshold = cell.row / grid.rows;
        if (rowThreshold > assembleProgress * 1.06) continue;
        if (cell.lum < 0.06 || cell.char === " ") continue;

        let x = (cell.col + 0.5) * cellW;
        let y = (cell.row + 0.5) * cellH;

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
            Math.sin(loopPhase * 2 + cell.col * 0.35 + cell.row * 0.25) *
            (1 - s.smoothness * 0.72) *
            1.6;
          x += drift * windX;
          y += drift * windY;
        }

        if (glitchActive && Math.abs(cell.row - glitchRowStart) <= 2) {
          x += Math.sin(elapsed * 60 + cell.row) * 12 * s.distortionIntensity;
        }

        const distToScan = Math.abs(cell.row - scanRow);
        const scanBoost = s.scanlines && distToScan < 3 ? (1 - distToScan / 3) * 0.28 : 0;

        let glyph = cell.char;
        let lum = Math.min(1, cell.lum + scanBoost);
        if (s.flicker) {
          const n = Math.sin(elapsed * 12 + cell.col * 1.7 + cell.row * 2.3);
          if (n > 0.9 && lum > 0.16) {
            lum = Math.max(0.14, lum * 0.8);
            const curIdx = charset.indexOf(glyph);
            if (curIdx > 0 && curIdx < charset.length - 1) {
              glyph = charset[Math.max(0, curIdx - 1)];
            }
          }
        }

        if (s.colorMode === "color") {
          const boost = 0.7 + lum * 0.6;
          const r = Math.min(255, Math.round(cell.r * boost));
          const g = Math.min(255, Math.round(cell.g * boost));
          const b = Math.min(255, Math.round(cell.b * boost));
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, lum + 0.14)})`;
        } else if (s.colorMode === "neon-green") {
          const g = Math.min(255, Math.round(135 + lum * 120));
          ctx.fillStyle = `rgba(74, ${g}, 92, ${Math.min(1, lum + 0.12)})`;
        } else if (s.colorMode === "lavender") {
          const r = Math.min(255, Math.round(170 + lum * 85));
          const g = Math.min(255, Math.round(145 + lum * 95));
          ctx.fillStyle = `rgba(${r}, ${g}, 255, ${Math.min(1, lum + 0.12)})`;
        } else {
          const v = Math.min(255, Math.round(78 + lum * 177));
          ctx.fillStyle = `rgba(${v}, ${Math.max(0, v - 4)}, ${Math.max(0, v - 14)}, ${Math.min(1, lum + 0.14)})`;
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
        ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
        for (let sy = 0; sy < logicalH; sy += 4) {
          ctx.fillRect(0, sy, logicalW, 1);
        }
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [status]);

  const handleRestart = () => {
    revealStartRef.current = performance.now();
    startTimeRef.current = performance.now();
    setIsPlaying(true);
  };

  const handleReset = () => {
    setSettings(DEFAULT_ASCII_SETTINGS);
    handleRestart();
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleExportImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = "living-ascii-portrait.png";
    link.href = url;
    link.click();
  };

  const handleExportAnimation = () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === "undefined" || !canvas.captureStream) {
      setRecordNotice("WebM recording is not supported on this browser.");
      return;
    }
    if (isRecording) return;

    try {
      const stream = canvas.captureStream(30);
      const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "living-ascii-animation.webm";
        a.click();
        URL.revokeObjectURL(url);
        setIsRecording(false);
        setRecordNotice("Saved living-ascii-animation.webm");
      };

      setIsRecording(true);
      setRecordNotice("Recording 3s WebM clip...");
      recorder.start();
      window.setTimeout(() => {
        if (recorder.state !== "inactive") recorder.stop();
      }, 3000);
    } catch {
      setIsRecording(false);
      setRecordNotice("Could not start WebM capture on this device.");
    }
  };

  const update = <K extends keyof AsciiSettings>(key: K, val: AsciiSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <div
      ref={containerRef}
      className="rounded-3xl bg-[#040409] border border-zinc-800 shadow-2xl overflow-hidden text-zinc-100 font-mono"
    >
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-zinc-950 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-200 animate-pulse" />
          <span className="text-xs font-semibold tracking-widest uppercase text-zinc-200">
            Living ASCII Engine
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["portrait", "full"] as PortraitFraming[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFraming(f)}
              className={`rounded-lg px-2.5 py-1.5 text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                framing === f
                  ? "bg-violet-300 text-slate-950 font-bold"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800"
              }`}
            >
              {f === "portrait" ? "Portrait Focus" : "Full Photo"}
            </button>
          ))}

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
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? "Pause" : "Play"}</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={() => setShowControls((s) => !s)}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-200" />
            <span>{showControls ? "Hide Panel" : "Controls"}</span>
          </button>

          <button
            type="button"
            onClick={handleExportImage}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          <button
            type="button"
            disabled={isRecording}
            onClick={handleExportAnimation}
            className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1.5 text-[11px] cursor-pointer disabled:opacity-50"
          >
            <Video className="w-3.5 h-3.5" />
            <span>{isRecording ? "Rec..." : "WebM"}</span>
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Toggle fullscreen"
            className="rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 p-1.5 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Split: Canvas + Dark Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className={`${
            showControls ? "lg:col-span-8" : "lg:col-span-12"
          } bg-[#040409] flex flex-col items-center justify-center p-3 sm:p-5 min-h-[380px] sm:min-h-[520px] relative`}
        >
          {status === "loading" && (
            <div className="flex flex-col items-center justify-center gap-2 text-xs text-amber-200">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Loading portrait for ASCII conversion...</span>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center justify-center gap-3 text-center text-xs text-rose-200">
              <AlertTriangle className="w-6 h-6 text-rose-300" />
              <p>Failed to load {imageUrl}.</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="rounded-full bg-rose-300 text-slate-950 px-4 py-1.5 font-bold uppercase cursor-pointer"
              >
                Retry
              </button>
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
            className={`max-w-full max-h-[68vh] w-auto h-auto rounded-lg cursor-pointer touch-none ${
              status === "ready" ? "block" : "hidden"
            }`}
          />

          {recordNotice && (
            <span className="mt-2 text-[11px] text-amber-200">{recordNotice}</span>
          )}

          {showNextButton && onNextPhase && (
            <button
              type="button"
              onClick={onNextPhase}
              className="mt-4 rounded-full bg-amber-200 text-slate-950 hover:bg-white px-6 py-2.5 text-xs font-bold tracking-wider uppercase cursor-pointer transition-colors"
            >
              Transform into 3D Portrait →
            </button>
          )}
        </div>

        {/* Interactive Control Panel */}
        {showControls && (
          <div className="lg:col-span-4 bg-zinc-950/95 border-t lg:border-t-0 lg:border-l border-zinc-800 p-4 space-y-4 max-h-[560px] overflow-y-auto text-[11px]">
            <div className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200">
                Rendering
              </p>

              <SliderRow
                label="ASCII Density"
                value={settings.density}
                min={48}
                max={176}
                step={4}
                onChange={(v) => update("density", v)}
              />
              <SliderRow
                label="Char Size"
                value={settings.charSize}
                min={6}
                max={15}
                step={1}
                onChange={(v) => update("charSize", v)}
              />
              <SliderRow
                label="Brightness"
                value={settings.brightness}
                min={-0.35}
                max={0.35}
                step={0.02}
                onChange={(v) => update("brightness", v)}
              />
              <SliderRow
                label="Contrast"
                value={settings.contrast}
                min={0.6}
                max={2.4}
                step={0.05}
                onChange={(v) => update("contrast", v)}
              />
              <SliderRow
                label="Resolution"
                value={settings.resolution}
                min={0.6}
                max={1.4}
                step={0.1}
                onChange={(v) => update("resolution", v)}
              />
              <SliderRow
                label="Bg Intensity"
                value={settings.bgIntensity}
                min={0.2}
                max={1}
                step={0.05}
                onChange={(v) => update("bgIntensity", v)}
              />

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="space-y-1">
                  <span className="text-zinc-400">Charset</span>
                  <select
                    value={settings.charset}
                    onChange={(e) => update("charset", e.target.value as AsciiCharsetKey)}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-700 px-2 py-1 text-zinc-100"
                  >
                    <option value="classic">Classic</option>
                    <option value="dense">Dense</option>
                    <option value="geometric">Geometric</option>
                    <option value="minimal">Minimal</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-zinc-400">Color Mode</span>
                  <select
                    value={settings.colorMode}
                    onChange={(e) => update("colorMode", e.target.value as AsciiColorMode)}
                    className="w-full rounded-md bg-zinc-900 border border-zinc-700 px-2 py-1 text-zinc-100"
                  >
                    <option value="warm-white">Warm White</option>
                    <option value="color">Full Color</option>
                    <option value="neon-green">Neon Green</option>
                    <option value="lavender">Lavender</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-800">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">
                Animation
              </p>

              <SliderRow
                label="Speed"
                value={settings.animSpeed}
                min={0.2}
                max={2.4}
                step={0.1}
                onChange={(v) => update("animSpeed", v)}
              />
              <SliderRow
                label="Wave Amp"
                value={settings.waveAmplitude}
                min={0}
                max={16}
                step={0.5}
                onChange={(v) => update("waveAmplitude", v)}
              />
              <SliderRow
                label="Smoothness"
                value={settings.smoothness}
                min={0.1}
                max={1}
                step={0.05}
                onChange={(v) => update("smoothness", v)}
              />
              <SliderRow
                label="Stability"
                value={settings.motionStability}
                min={0.1}
                max={1}
                step={0.05}
                onChange={(v) => update("motionStability", v)}
              />
              <SliderRow
                label="Loop (s)"
                value={settings.loopDuration}
                min={4}
                max={16}
                step={1}
                onChange={(v) => update("loopDuration", v)}
              />
              <SliderRow
                label="Wind Angle"
                value={settings.windDirection}
                min={-180}
                max={180}
                step={15}
                onChange={(v) => update("windDirection", v)}
              />
              <SliderRow
                label="Distortion"
                value={settings.distortionIntensity}
                min={0}
                max={2}
                step={0.1}
                onChange={(v) => update("distortionIntensity", v)}
              />
            </div>

            <div className="space-y-2 pt-2 border-t border-zinc-800">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-200">
                Effects
              </p>
              <div className="grid grid-cols-2 gap-1.5">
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
                      className={`rounded-md px-2.5 py-1.5 text-left border cursor-pointer transition-colors ${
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
        )}
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2">
      <span className="text-zinc-400 w-24 shrink-0">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="flex-1 accent-amber-200 cursor-pointer"
      />
      <span className="w-9 text-right text-zinc-300 tabular-nums">
        {Number.isInteger(step) ? value : value.toFixed(1)}
      </span>
    </label>
  );
}
