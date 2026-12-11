"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  RotateCcw,
  Play,
  Pause,
  Sparkles,
  Loader2,
  AlertTriangle,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { beyondRealityConfig, PortraitFraming } from "@/config/beyondRealityConfig";
import { isWebGLAvailable } from "@/lib/webgl";
import { sampleSourceToAsciiGrid } from "./ASCIICharacterGenerator";
import { BloomPipeline, createBloomPipeline } from "./BloomComposer";

interface Portrait3DProps {
  imageUrl?: string;
  onNextPhase?: () => void;
  showNextButton?: boolean;
}

type RenderStyle = "ivory" | "color" | "lavender" | "crimson";

const ATLAS_CHARS = "@#%*=+-:.";

function createAsciiAtlasTexture(): THREE.CanvasTexture {
  const cellSize = 128;
  const count = ATLAS_CHARS.length;
  const canvas = document.createElement("canvas");
  canvas.width = cellSize * count;
  canvas.height = cellSize;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "700 88px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff";

    for (let i = 0; i < count; i++) {
      ctx.fillText(ATLAS_CHARS[i], i * cellSize + cellSize / 2, cellSize / 2 + 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function Portrait3D({
  imageUrl = beyondRealityConfig.sourcePortraitUrl,
  onNextPhase,
  showNextButton = false,
}: Portrait3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pipelineRef = useRef<BloomPipeline | null>(null);

  const [webglOk] = useState(() => isWebGLAvailable());
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [framing, setFraming] = useState<PortraitFraming>("portrait");
  const [autoSpin, setAutoSpin] = useState(true);
  const [density, setDensity] = useState(132);
  const [depthScale, setDepthScale] = useState(1.25);
  const [spinSpeed, setSpinSpeed] = useState(0.45);
  const [bloomStrength, setBloomStrength] = useState(0.5);
  const [renderStyle, setRenderStyle] = useState<RenderStyle>("ivory");

  const autoSpinRef = useRef(true);
  const depthRef = useRef(depthScale);
  const speedRef = useRef(spinSpeed);
  const styleRef = useRef<RenderStyle>(renderStyle);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const zoomTargetRef = useRef(5.3);
  const explosionStartRef = useRef(-10000);
  const pointerDownRef = useRef({ x: 0, y: 0 });
  const resetRotationRef = useRef(false);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    depthRef.current = depthScale;
  }, [depthScale]);

  useEffect(() => {
    speedRef.current = spinSpeed;
  }, [spinSpeed]);

  useEffect(() => {
    styleRef.current = renderStyle;
  }, [renderStyle]);

  useEffect(() => {
    pipelineRef.current?.updateParams({
      enabled: bloomStrength > 0.02,
      strength: bloomStrength,
    });
  }, [bloomStrength]);

  const triggerExplosion = () => {
    explosionStartRef.current = performance.now();
  };

  useEffect(() => {
    if (!webglOk) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const isSmallViewport = window.innerWidth < 640;
    const effectiveCols = isSmallViewport ? Math.min(density, 112) : density;

    let renderer: THREE.WebGLRenderer | null = null;
    let pipeline: BloomPipeline | null = null;
    let atlasTex: THREE.CanvasTexture | null = null;
    let instancedMesh: THREE.InstancedMesh | null = null;
    let quadGeo: THREE.PlaneGeometry | null = null;
    let asciiMat: THREE.ShaderMaterial | null = null;
    let dustGeo: THREE.BufferGeometry | null = null;
    let dustMat: THREE.PointsMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;

    img.onerror = () => {
      if (!disposed) setStatus("error");
    };

    img.onload = () => {
      if (disposed) return;

      const width = container.clientWidth || 720;
      const height = container.clientHeight || 520;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      try {
        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        });
      } catch {
        setStatus("error");
        return;
      }

      renderer.setClearColor(0x040409, 1);
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0, zoomTargetRef.current);

      pipeline = createBloomPipeline(renderer, scene, camera, width, height, dpr, {
        enabled: bloomStrength > 0.02,
        strength: bloomStrength,
        radius: 0.45,
        threshold: 0.72,
        exposure: 1.06,
      });
      pipelineRef.current = pipeline;

      atlasTex = createAsciiAtlasTexture();
      const portraitGroup = new THREE.Group();
      scene.add(portraitGroup);

      // Background cosmic dust
      const dustCount = 220;
      const dustPos = new Float32Array(dustCount * 3);
      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 9.5;
        dustPos[i * 3 + 1] = (Math.random() - 0.5) * 7.0;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 5.5 - 1.0;
      }
      dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      dustMat = new THREE.PointsMaterial({
        color: 0xc4b5fd,
        size: 0.028,
        transparent: true,
        opacity: 0.45,
      });
      const dustPoints = new THREE.Points(dustGeo, dustMat);
      scene.add(dustPoints);

      const grid = sampleSourceToAsciiGrid(
        img,
        effectiveCols,
        0.04,
        1.42,
        "classic",
        false,
        1.0,
        framing
      );

      const validCells = grid.cells.filter((c) => c.lum > 0.06 && c.char !== " ");
      const count = validCells.length;
      if (count === 0) {
        setStatus("error");
        return;
      }

      const worldSpan = 3.55;
      const cellPitch = worldSpan / grid.cols;
      const quadSize = cellPitch * 1.18;
      quadGeo = new THREE.PlaneGeometry(quadSize, quadSize);

      const baseDepths = new Float32Array(count);
      const glyphIndices = new Float32Array(count);
      const luminances = new Float32Array(count);
      const burstDirs = new Float32Array(count * 3);
      const cellColors = new Float32Array(count * 3);

      for (let i = 0; i < count; i++) {
        const cell = validCells[i];
        baseDepths[i] = cell.depth - 0.38;
        const idx = ATLAS_CHARS.indexOf(cell.char);
        glyphIndices[i] = idx >= 0 ? idx : ATLAS_CHARS.length - 1;
        luminances[i] = cell.lum;

        // Spherical burst + spiral swirl vector for click explosion
        const angle = i * 2.39996;
        const elev = ((i % 73) / 73 - 0.5) * 2.2;
        const wx = (cell.col - grid.cols / 2) * cellPitch;
        const wy = -(cell.row - grid.rows / 2) * cellPitch;
        burstDirs[i * 3] = wx * 1.1 + Math.cos(angle) * 1.5;
        burstDirs[i * 3 + 1] = wy * 1.1 + Math.sin(angle) * 1.5;
        burstDirs[i * 3 + 2] = 1.2 + elev * 1.4;

        cellColors[i * 3] = cell.r / 255;
        cellColors[i * 3 + 1] = cell.g / 255;
        cellColors[i * 3 + 2] = cell.b / 255;
      }

      quadGeo.setAttribute("aBaseDepth", new THREE.InstancedBufferAttribute(baseDepths, 1));
      quadGeo.setAttribute("aGlyph", new THREE.InstancedBufferAttribute(glyphIndices, 1));
      quadGeo.setAttribute("aLum", new THREE.InstancedBufferAttribute(luminances, 1));
      quadGeo.setAttribute("aBurstDir", new THREE.InstancedBufferAttribute(burstDirs, 3));
      quadGeo.setAttribute("aPhotoCol", new THREE.InstancedBufferAttribute(cellColors, 3));

      asciiMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: true,
        side: THREE.DoubleSide,
        uniforms: {
          uAtlas: { value: atlasTex },
          uCharCount: { value: ATLAS_CHARS.length },
          uTime: { value: 0 },
          uDepthScale: { value: depthRef.current },
          uExplode: { value: 0 },
          uPointerWorld: { value: new THREE.Vector2(0, 0) },
          uPointerActive: { value: 0 },
          uLightPos: { value: new THREE.Vector3(1.2, 1.0, 2.5) },
          uColorWeight: { value: 0 },
          uPaletteWeight: { value: new THREE.Vector3(1, 0, 0) }, // ivory, lavender, crimson
        },
        vertexShader: `
          attribute float aBaseDepth;
          attribute float aGlyph;
          attribute float aLum;
          attribute vec3 aBurstDir;
          attribute vec3 aPhotoCol;
          varying vec2 vUv;
          varying float vGlyph;
          varying float vLum;
          varying float vDepth;
          varying float vWaveGlow;
          varying float vLightFactor;
          varying vec3 vPhotoCol;
          uniform float uTime;
          uniform float uDepthScale;
          uniform float uExplode;
          uniform vec2 uPointerWorld;
          uniform float uPointerActive;
          uniform vec3 uLightPos;

          void main() {
            vUv = uv;
            vGlyph = aGlyph;
            vLum = aLum;
            vPhotoCol = aPhotoCol;

            vec4 localPos = instanceMatrix * vec4(position, 1.0);
            localPos.z += aBaseDepth * uDepthScale;

            // Cursor-reactive circular wave disturbance
            float cursorDist = length(localPos.xy - uPointerWorld);
            float cursorField = uPointerActive * smoothstep(0.95, 0.0, cursorDist);
            float ripple = sin(cursorDist * 11.0 - uTime * 7.0) * cursorField;
            localPos.z += ripple * 0.22 + cursorField * 0.16;
            localPos.xy += normalize(localPos.xy - uPointerWorld + vec2(0.0001)) * cursorField * 0.08;
            vWaveGlow = cursorField;

            // Click-triggered explosion & reconstruction envelope
            if (uExplode > 0.001) {
              localPos.xyz += aBurstDir * (uExplode * 1.85);
            }

            // Dynamic interactive lighting calculation
            vec3 toLight = normalize(uLightPos - localPos.xyz);
            float rimLight = clamp(0.45 + dot(vec3(0.0, 0.0, 1.0), toLight) * 0.55, 0.25, 1.25);
            float lightDist = length(uLightPos.xy - localPos.xy);
            vLightFactor = rimLight + smoothstep(2.4, 0.0, lightDist) * 0.48;

            vDepth = clamp(aBaseDepth + 0.45, 0.0, 1.0);
            gl_Position = projectionMatrix * modelViewMatrix * localPos;
          }
        `,
        fragmentShader: `
          uniform sampler2D uAtlas;
          uniform float uCharCount;
          uniform float uColorWeight;
          uniform vec3 uPaletteWeight;
          varying vec2 vUv;
          varying float vGlyph;
          varying float vLum;
          varying float vDepth;
          varying float vWaveGlow;
          varying float vLightFactor;
          varying vec3 vPhotoCol;

          void main() {
            float pad = 0.06;
            float u = (vGlyph + pad + vUv.x * (1.0 - pad * 2.0)) / uCharCount;
            float v = pad + vUv.y * (1.0 - pad * 2.0);
            vec4 tex = texture2D(uAtlas, vec2(u, v));
            if (tex.a < 0.24) discard;

            vec3 ivoryPrimary = vec3(1.0, 0.96, 0.91);
            vec3 ivoryRim = vec3(0.7, 0.6, 0.96);

            vec3 lavPrimary = vec3(0.93, 0.88, 1.0);
            vec3 lavRim = vec3(0.48, 0.72, 1.0);

            vec3 crimPrimary = vec3(1.0, 0.86, 0.9);
            vec3 crimRim = vec3(0.88, 0.44, 0.62);

            float tMix = smoothstep(0.15, 0.95, vDepth * 0.72 + vLum * 0.36);
            vec3 monoCol =
              mix(ivoryRim, ivoryPrimary, tMix) * uPaletteWeight.x +
              mix(lavRim, lavPrimary, tMix) * uPaletteWeight.y +
              mix(crimRim, crimPrimary, tMix) * uPaletteWeight.z;

            vec3 trueColor = clamp(vPhotoCol * 1.25 + vec3(0.08), 0.0, 1.3);
            vec3 baseCol = mix(monoCol, trueColor, uColorWeight);

            float hdrBoost =
              (0.45 + vLum * 0.75 + smoothstep(0.76, 1.0, vLum) * 0.42 + vWaveGlow * 0.55) *
              (0.75 + vLightFactor * 0.32);

            gl_FragColor = vec4(baseCol * hdrBoost, tex.a * (0.42 + vLum * 0.58));
          }
        `,
      });

      instancedMesh = new THREE.InstancedMesh(quadGeo, asciiMat, count);
      instancedMesh.frustumCulled = false;
      const dummy = new THREE.Object3D();

      for (let i = 0; i < count; i++) {
        const cell = validCells[i];
        const x = (cell.col - grid.cols / 2 + 0.5) * cellPitch;
        const y = -(cell.row - grid.rows / 2 + 0.5) * cellPitch;
        dummy.position.set(x, y, 0);
        const lumScale = 0.72 + cell.lum * 0.38;
        dummy.scale.set(lumScale, lumScale, 1);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);
      }
      instancedMesh.instanceMatrix.needsUpdate = true;
      portraitGroup.add(instancedMesh);

      const handleResize = () => {
        if (!container || disposed || !pipeline) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 520;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        pipeline.resize(w, h, Math.min(window.devicePixelRatio || 1, 2));
      };

      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        zoomTargetRef.current = Math.max(3.1, Math.min(8.2, zoomTargetRef.current + e.deltaY * 0.0028));
      };

      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      window.addEventListener("resize", handleResize);
      container.addEventListener("wheel", handleWheel, { passive: false });

      const startMs = performance.now();
      let lastMs = startMs;
      let curColorWeight = styleRef.current === "color" ? 1 : 0;
      const curPalette = new THREE.Vector3(1, 0, 0);
      setStatus("ready");

      const animate = (now: number) => {
        if (disposed || !pipeline) return;
        rafId = window.requestAnimationFrame(animate);

        const dt = Math.min(0.05, (now - lastMs) / 1000);
        lastMs = now;
        const t = (now - startMs) / 1000;

        // Smooth scroll-controlled zoom
        camera.position.z += (zoomTargetRef.current - camera.position.z) * 0.1;

        // Compute explosion envelope (0 -> 1 burst, 1 -> 0 magnetic reconstruction over 2.2s)
        const explodeElapsed = (now - explosionStartRef.current) / 1000;
        let explodeVal = 0;
        if (explodeElapsed >= 0 && explodeElapsed < 2.2) {
          if (explodeElapsed < 0.55) {
            const k = explodeElapsed / 0.55;
            explodeVal = 1 - Math.pow(1 - k, 3);
          } else {
            const k = (explodeElapsed - 0.55) / 1.65;
            explodeVal = Math.pow(1 - k, 2.2);
          }
        }

        // Smooth transitions between monochrome palettes & color mode
        const st = styleRef.current;
        const targetColorWeight = st === "color" ? 1 : 0;
        curColorWeight += (targetColorWeight - curColorWeight) * 0.1;

        const targetPal =
          st === "lavender"
            ? new THREE.Vector3(0, 1, 0)
            : st === "crimson"
            ? new THREE.Vector3(0, 0, 1)
            : new THREE.Vector3(1, 0, 0);
        curPalette.lerp(targetPal, 0.12);

        if (asciiMat) {
          asciiMat.uniforms.uTime.value = t;
          asciiMat.uniforms.uDepthScale.value = depthRef.current;
          asciiMat.uniforms.uExplode.value = explodeVal;
          asciiMat.uniforms.uColorWeight.value = curColorWeight;
          asciiMat.uniforms.uPaletteWeight.value.copy(curPalette);

          asciiMat.uniforms.uPointerWorld.value.set(
            pointerRef.current.x * 1.9,
            -pointerRef.current.y * 1.9
          );
          const targetActive = pointerRef.current.active ? 1 : 0;
          asciiMat.uniforms.uPointerActive.value +=
            (targetActive - asciiMat.uniforms.uPointerActive.value) * 0.14;

          asciiMat.uniforms.uLightPos.value.set(
            pointerRef.current.x * 2.2 + Math.sin(t * 0.7) * 0.5,
            -pointerRef.current.y * 2.0 + Math.cos(t * 0.5) * 0.4,
            2.4
          );
        }

        if (resetRotationRef.current) {
          portraitGroup.rotation.set(0, 0, 0);
          zoomTargetRef.current = 5.3;
          resetRotationRef.current = false;
        }

        if (autoSpinRef.current) {
          portraitGroup.rotation.y =
            Math.sin(t * speedRef.current) * 0.46 + pointerRef.current.x * 0.52;
          portraitGroup.rotation.x =
            Math.sin(t * speedRef.current * 0.65) * 0.08 + pointerRef.current.y * 0.3;
        } else {
          portraitGroup.rotation.y += (pointerRef.current.x * 0.85 - portraitGroup.rotation.y) * 0.08;
          portraitGroup.rotation.x += (pointerRef.current.y * 0.45 - portraitGroup.rotation.x) * 0.08;
        }

        dustPoints.rotation.y = t * 0.04;
        pipeline.render(dt);
      };

      rafId = window.requestAnimationFrame(animate);

      return () => {
        window.removeEventListener("resize", handleResize);
        container.removeEventListener("wheel", handleWheel);
      };
    };

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      instancedMesh?.dispose();
      quadGeo?.dispose();
      asciiMat?.dispose();
      dustGeo?.dispose();
      dustMat?.dispose();
      atlasTex?.dispose();
      pipeline?.dispose();
      pipelineRef.current = null;
      renderer?.dispose();
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglOk, imageUrl, density, framing, reloadKey]);

  return (
    <div className="rounded-3xl bg-[#040409] border border-violet-300/25 shadow-[0_24px_80px_rgba(88,28,135,0.28)] overflow-hidden text-zinc-100 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-zinc-950/95 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-200" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            3D Living ASCII Portrait
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["portrait", "full"] as PortraitFraming[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFraming(f)}
              className={`rounded-md px-2.5 py-1 text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                framing === f
                  ? "bg-violet-300 text-slate-950 font-bold"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800"
              }`}
            >
              {f === "portrait" ? "Portrait Focus" : "Full Photo"}
            </button>
          ))}

          {(["ivory", "color", "lavender", "crimson"] as RenderStyle[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setRenderStyle(st)}
              className={`rounded-md px-2.5 py-1 text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                renderStyle === st
                  ? "bg-amber-200 text-slate-950 font-bold"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800"
              }`}
            >
              {st}
            </button>
          ))}

          <button
            type="button"
            onClick={triggerExplosion}
            className="inline-flex items-center gap-1 rounded-md bg-rose-400/20 hover:bg-rose-400/30 border border-rose-300/60 text-rose-200 px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
          >
            <Zap className="w-3 h-3" />
            <span>Explode</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoSpin((s) => !s)}
            className="inline-flex items-center gap-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1 text-[11px] cursor-pointer"
          >
            {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{autoSpin ? "Pause" : "Spin"}</span>
          </button>

          <button
            type="button"
            aria-label="Zoom in 3D ASCII"
            onClick={() => {
              zoomTargetRef.current = Math.max(3.1, zoomTargetRef.current - 0.6);
            }}
            className="rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 p-1 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            aria-label="Zoom out 3D ASCII"
            onClick={() => {
              zoomTargetRef.current = Math.min(8.2, zoomTargetRef.current + 0.6);
            }}
            className="rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 p-1 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              resetRotationRef.current = true;
              pointerRef.current = { x: 0, y: 0, active: false };
            }}
            className="inline-flex items-center gap-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1 text-[11px] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Center</span>
          </button>
        </div>
      </div>

      {!webglOk ? (
        <div className="h-[420px] flex flex-col items-center justify-center p-6 text-center text-sm text-zinc-300">
          <p>WebGL is unavailable in this browser context. Please enable hardware acceleration.</p>
        </div>
      ) : (
        <div className="relative w-full h-[400px] sm:h-[510px]">
          <div
            ref={mountRef}
            onPointerDown={(e) => {
              pointerDownRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const dx = e.clientX - pointerDownRef.current.x;
              const dy = e.clientY - pointerDownRef.current.y;
              if (Math.hypot(dx, dy) < 8) {
                triggerExplosion();
              }
            }}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current = {
                x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
                y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
                active: true,
              };
            }}
            onPointerLeave={() => {
              pointerRef.current.active = false;
            }}
            className="w-full h-full cursor-pointer touch-none"
          />

          <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/70 border border-white/15 px-3 py-1 text-[10px] text-zinc-300">
            Move cursor for wave &amp; lighting · Scroll to zoom · Click to explode &amp; reconstruct
          </div>

          {status === "loading" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#040409]/90 text-xs text-violet-200">
              <Loader2 className="w-5 h-5 animate-spin text-amber-200" />
              <span>Sculpting instanced 3D ASCII geometry...</span>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#040409]/95 p-6 text-center text-xs text-rose-200">
              <AlertTriangle className="w-6 h-6 text-rose-300" />
              <p>Could not load {imageUrl} or initialize 3D ASCII rendering.</p>
              <button
                type="button"
                onClick={() => setReloadKey((k) => k + 1)}
                className="rounded-full bg-rose-300 text-slate-950 px-4 py-1.5 font-bold uppercase tracking-wider cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}

      {/* Interactive 3D Depth, Density, Speed & Bloom Controls */}
      <div className="px-4 py-3.5 bg-zinc-950 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Density</span>
          <input
            type="range"
            min={72}
            max={168}
            step={8}
            value={density}
            onChange={(e) => setDensity(parseInt(e.target.value, 10))}
            className="flex-1 accent-amber-200 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{density}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">3D Depth</span>
          <input
            type="range"
            min={0.2}
            max={2.4}
            step={0.1}
            value={depthScale}
            onChange={(e) => setDepthScale(parseFloat(e.target.value))}
            className="flex-1 accent-amber-200 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{depthScale.toFixed(1)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Spin Speed</span>
          <input
            type="range"
            min={0.1}
            max={1.4}
            step={0.05}
            value={spinSpeed}
            onChange={(e) => setSpinSpeed(parseFloat(e.target.value))}
            className="flex-1 accent-amber-200 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{spinSpeed.toFixed(2)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Bloom</span>
          <input
            type="range"
            min={0}
            max={1.3}
            step={0.05}
            value={bloomStrength}
            onChange={(e) => setBloomStrength(parseFloat(e.target.value))}
            className="flex-1 accent-amber-200 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{bloomStrength.toFixed(2)}</span>
        </label>
      </div>

      {showNextButton && onNextPhase && (
        <div className="px-4 py-3 bg-black border-t border-zinc-900 flex justify-end">
          <button
            type="button"
            onClick={onNextPhase}
            className="rounded-full bg-amber-200 text-slate-950 hover:bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Continue to Dot-Matrix →
          </button>
        </div>
      )}
    </div>
  );
}
