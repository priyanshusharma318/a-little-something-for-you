"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCcw, Sparkles, ScanLine, Loader2, AlertTriangle, Zap } from "lucide-react";
import { beyondRealityConfig, PortraitFraming } from "@/config/beyondRealityConfig";
import { isWebGLAvailable } from "@/lib/webgl";
import { sampleSourceToAsciiGrid } from "./ASCIICharacterGenerator";
import { buildParticleMorphBuffers } from "./ParticleMorph";
import { BloomPipeline, createBloomPipeline } from "./BloomComposer";

interface ParticlePortraitProps {
  imageUrl?: string;
  onNextPhase?: () => void;
  showNextButton?: boolean;
}

export function ParticlePortrait({
  imageUrl = beyondRealityConfig.sourcePortraitUrl,
  onNextPhase,
  showNextButton = false,
}: ParticlePortraitProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const pointerDownRef = useRef({ x: 0, y: 0 });
  const morphStartRef = useRef<number>(0);
  const scatterStartRef = useRef<number>(-10000);
  const pipelineRef = useRef<BloomPipeline | null>(null);

  const [webglOk] = useState(() => isWebGLAvailable());
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [framing, setFraming] = useState<PortraitFraming>("portrait");
  const [replayCount, setReplayCount] = useState(0);
  const [dotDensity, setDotDensity] = useState(148);
  const [dotSize, setDotSize] = useState(1.05);
  const [depthRelief, setDepthRelief] = useState(1.35);
  const [bloomStrength, setBloomStrength] = useState(0.5);
  const [scanActive, setScanActive] = useState(true);

  const dotSizeRef = useRef(dotSize);
  const depthRef = useRef(depthRelief);
  const scanRef = useRef(scanActive);

  useEffect(() => {
    dotSizeRef.current = dotSize;
  }, [dotSize]);

  useEffect(() => {
    depthRef.current = depthRelief;
  }, [depthRelief]);

  useEffect(() => {
    scanRef.current = scanActive;
  }, [scanActive]);

  useEffect(() => {
    pipelineRef.current?.updateParams({
      enabled: bloomStrength > 0.02,
      strength: bloomStrength,
    });
  }, [bloomStrength]);

  const triggerScatter = () => {
    scatterStartRef.current = performance.now();
  };

  useEffect(() => {
    if (!webglOk) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const isSmallViewport = window.innerWidth < 640;
    const effectiveCols = isSmallViewport ? Math.min(dotDensity, 118) : dotDensity;

    let renderer: THREE.WebGLRenderer | null = null;
    let pipeline: BloomPipeline | null = null;
    let instancedDots: THREE.InstancedMesh | null = null;
    let dotGeo: THREE.CircleGeometry | null = null;
    let dotMat: THREE.ShaderMaterial | null = null;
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
      const height = container.clientHeight || 500;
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

      renderer.setClearColor(0x04030b, 1);
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0, 5.4);

      pipeline = createBloomPipeline(renderer, scene, camera, width, height, dpr, {
        enabled: bloomStrength > 0.02,
        strength: bloomStrength,
        radius: 0.46,
        threshold: 0.78,
        exposure: 1.04,
      });
      pipelineRef.current = pipeline;

      const group = new THREE.Group();
      scene.add(group);

      const grid = sampleSourceToAsciiGrid(
        img,
        effectiveCols,
        0.03,
        1.42,
        "classic",
        false,
        1.0,
        framing
      );
      const buffers = buildParticleMorphBuffers(grid);

      if (buffers.count === 0) {
        setStatus("error");
        return;
      }

      dotGeo = new THREE.CircleGeometry(buffers.pitch * 0.56, 14);
      dotGeo.setAttribute(
        "aTargetPos",
        new THREE.InstancedBufferAttribute(buffers.targetPositions, 3)
      );
      dotGeo.setAttribute(
        "aStartPos",
        new THREE.InstancedBufferAttribute(buffers.startPositions, 3)
      );
      dotGeo.setAttribute(
        "aBurstVec",
        new THREE.InstancedBufferAttribute(buffers.burstVectors, 3)
      );
      dotGeo.setAttribute("aLum", new THREE.InstancedBufferAttribute(buffers.brightness, 1));
      dotGeo.setAttribute("aDepth", new THREE.InstancedBufferAttribute(buffers.depths, 1));

      dotMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: true,
        side: THREE.DoubleSide,
        uniforms: {
          uMorph: { value: 0 },
          uScatter: { value: 0 },
          uTime: { value: 0 },
          uDotSize: { value: dotSizeRef.current },
          uDepthRelief: { value: depthRef.current },
          uScanActive: { value: scanRef.current ? 1 : 0 },
          uPointerWorld: { value: new THREE.Vector2(0, 0) },
          uPointerActive: { value: 0 },
          uLightPos: { value: new THREE.Vector3(1.2, 1.0, 2.5) },
        },
        vertexShader: `
          attribute vec3 aTargetPos;
          attribute vec3 aStartPos;
          attribute vec3 aBurstVec;
          attribute float aLum;
          attribute float aDepth;
          varying vec2 vUv;
          varying float vLum;
          varying float vDepth;
          varying float vScanGlow;
          varying float vCursorGlow;
          varying float vLightFactor;
          uniform float uMorph;
          uniform float uScatter;
          uniform float uTime;
          uniform float uDotSize;
          uniform float uDepthRelief;
          uniform float uScanActive;
          uniform vec2 uPointerWorld;
          uniform float uPointerActive;
          uniform vec3 uLightPos;

          void main() {
            vUv = uv;
            vLum = aLum;
            vDepth = aDepth;

            float ease = smoothstep(0.0, 1.0, uMorph);
            vec3 sculptedCenter = vec3(
              aTargetPos.x,
              aTargetPos.y,
              aTargetPos.z * uDepthRelief
            );
            vec3 center = mix(aStartPos, sculptedCenter, ease);

            // Interactive cursor particle displacement & glow field
            float cursorDist = length(center.xy - uPointerWorld);
            float cursorField = uPointerActive * smoothstep(0.95, 0.0, cursorDist);
            vec2 repelDir = normalize(center.xy - uPointerWorld + vec2(0.0001));
            center.xy += repelDir * cursorField * 0.24;
            center.z += cursorField * 0.34;
            vCursorGlow = cursorField;

            // Click-triggered scatter & automatic portrait reconstruction
            center += aBurstVec * (uScatter * 1.45);

            // Subtle breathing drift
            center.z += sin(uTime * 1.15 + center.y * 2.2 + center.x * 1.6) * 0.012 * ease;

            // Vertical scanning light beam
            float scanY = sin(uTime * 1.1) * 1.75;
            vScanGlow = uScanActive * smoothstep(0.26, 0.0, abs(center.y - scanY));

            // Depth & directional cursor light shading
            float lightDist = length(uLightPos - center);
            vLightFactor = 0.72 + aDepth * 0.35 + smoothstep(2.6, 0.0, lightDist) * 0.4;

            float dotScale =
              (0.28 + pow(aLum, 0.85) * 0.9 + vScanGlow * 0.22 + vCursorGlow * 0.28) * uDotSize;
            vec3 transformed = center + vec3(position.x * dotScale, position.y * dotScale, 0.0);

            gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          varying float vLum;
          varying float vDepth;
          varying float vScanGlow;
          varying float vCursorGlow;
          varying float vLightFactor;

          void main() {
            float d = distance(vUv, vec2(0.5)) * 2.0;
            if (d > 1.0) discard;
            float edge = 1.0 - smoothstep(0.72, 1.0, d);

            vec3 warmIvory = vec3(1.0, 0.96, 0.91);
            vec3 softViolet = vec3(0.56, 0.48, 0.96);
            vec3 roseScan = vec3(1.18, 0.74, 0.9);
            vec3 goldCursor = vec3(1.2, 0.95, 0.65);

            vec3 col = mix(softViolet, warmIvory, clamp(vLum * 0.92 + vDepth * 0.22, 0.0, 1.0));
            col = mix(col, roseScan, vScanGlow * 0.72);
            col = mix(col, goldCursor, vCursorGlow * 0.55);

            float intensity = (0.4 + vLum * 0.72 + vScanGlow * 0.55 + vCursorGlow * 0.45) * vLightFactor * 0.82;
            gl_FragColor = vec4(col * intensity, edge);
          }
        `,
      });

      instancedDots = new THREE.InstancedMesh(dotGeo, dotMat, buffers.count);
      instancedDots.frustumCulled = false;
      const identity = new THREE.Matrix4();
      for (let i = 0; i < buffers.count; i++) {
        instancedDots.setMatrixAt(i, identity);
      }
      instancedDots.instanceMatrix.needsUpdate = true;
      group.add(instancedDots);

      const handleResize = () => {
        if (!container || disposed || !pipeline) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 500;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        pipeline.resize(w, h, Math.min(window.devicePixelRatio || 1, 2));
      };

      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      window.addEventListener("resize", handleResize);

      const startMs = performance.now();
      morphStartRef.current = startMs;
      let lastMs = startMs;
      setStatus("ready");

      const animate = (now: number) => {
        if (disposed || !pipeline) return;
        rafId = window.requestAnimationFrame(animate);

        const dt = Math.min(0.05, (now - lastMs) / 1000);
        lastMs = now;
        const t = (now - startMs) / 1000;

        // Scatter & reconstruct envelope over 2.2s
        const scElapsed = (now - scatterStartRef.current) / 1000;
        let scatterVal = 0;
        if (scElapsed >= 0 && scElapsed < 2.2) {
          if (scElapsed < 0.55) {
            const k = scElapsed / 0.55;
            scatterVal = 1 - Math.pow(1 - k, 3);
          } else {
            const k = (scElapsed - 0.55) / 1.65;
            scatterVal = Math.pow(1 - k, 2.2);
          }
        }

        if (dotMat) {
          const morphElapsed = (now - morphStartRef.current) / 2100;
          dotMat.uniforms.uMorph.value = Math.min(1, Math.max(0, morphElapsed));
          dotMat.uniforms.uScatter.value = scatterVal;
          dotMat.uniforms.uTime.value = t;
          dotMat.uniforms.uDotSize.value = dotSizeRef.current;
          dotMat.uniforms.uDepthRelief.value = depthRef.current;
          dotMat.uniforms.uScanActive.value = scanRef.current ? 1 : 0;

          dotMat.uniforms.uPointerWorld.value.set(
            pointerRef.current.x * 1.9,
            -pointerRef.current.y * 1.9
          );
          const targetActive = pointerRef.current.active ? 1 : 0;
          dotMat.uniforms.uPointerActive.value +=
            (targetActive - dotMat.uniforms.uPointerActive.value) * 0.14;
          dotMat.uniforms.uLightPos.value.set(
            pointerRef.current.x * 2.2,
            -pointerRef.current.y * 2.2,
            2.4
          );
        }

        group.rotation.y = Math.sin(t * 0.42) * 0.34 + pointerRef.current.x * 0.44;
        group.rotation.x = pointerRef.current.y * 0.24;

        pipeline.render(dt);
      };

      rafId = window.requestAnimationFrame(animate);

      return () => {
        window.removeEventListener("resize", handleResize);
      };
    };

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      instancedDots?.dispose();
      dotGeo?.dispose();
      dotMat?.dispose();
      pipeline?.dispose();
      pipelineRef.current = null;
      renderer?.dispose();
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglOk, imageUrl, replayCount, dotDensity, framing]);

  return (
    <div className="rounded-3xl bg-[#04030b] border border-indigo-400/25 shadow-[0_24px_80px_rgba(79,70,229,0.25)] overflow-hidden text-zinc-100 font-mono relative">
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-black/75 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-300" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            Dot-Matrix 3D Particle Sculpture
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

          <button
            type="button"
            onClick={triggerScatter}
            className="inline-flex items-center gap-1 rounded-md bg-amber-200/20 hover:bg-amber-200/30 border border-amber-200/60 text-amber-200 px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
          >
            <Zap className="w-3 h-3" />
            <span>Scatter</span>
          </button>

          <button
            type="button"
            onClick={() => setScanActive((s) => !s)}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] border cursor-pointer ${
              scanActive
                ? "bg-rose-400/20 border-rose-300/60 text-rose-200"
                : "bg-zinc-900 border-zinc-700 text-zinc-400"
            }`}
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>{scanActive ? "Light Scan On" : "Scan Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => setReplayCount((c) => c + 1)}
            className="inline-flex items-center gap-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-3 py-1 text-[11px] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay Morph</span>
          </button>
        </div>
      </div>

      {!webglOk ? (
        <div className="h-[420px] flex items-center justify-center p-6 text-center text-sm text-zinc-300">
          WebGL is unavailable in this browser context.
        </div>
      ) : (
        <div className="relative w-full h-[400px] sm:h-[490px]">
          <div
            ref={mountRef}
            onPointerDown={(e) => {
              pointerDownRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const dx = e.clientX - pointerDownRef.current.x;
              const dy = e.clientY - pointerDownRef.current.y;
              if (Math.hypot(dx, dy) < 8) {
                triggerScatter();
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
            Hover to ripple particles · Click to scatter &amp; automatically reconstruct
          </div>

          {status === "loading" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#04030b]/90 text-xs text-violet-200">
              <Loader2 className="w-5 h-5 animate-spin text-violet-300" />
              <span>Reconstructing high-density dot-matrix portrait...</span>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#04030b]/95 p-6 text-center text-xs text-rose-200">
              <AlertTriangle className="w-6 h-6 text-rose-300" />
              <p>Could not load {imageUrl} or initialize Dot-Matrix WebGL.</p>
              <button
                type="button"
                onClick={() => setReplayCount((c) => c + 1)}
                className="rounded-full bg-rose-300 text-slate-950 px-4 py-1.5 font-bold uppercase tracking-wider cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}

      {/* Adjustable Dot Density, Dot Size, 3D Depth & Bloom */}
      <div className="relative z-10 px-4 py-3.5 bg-zinc-950/90 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Dot Density</span>
          <input
            type="range"
            min={80}
            max={184}
            step={8}
            value={dotDensity}
            onChange={(e) => setDotDensity(parseInt(e.target.value, 10))}
            className="flex-1 accent-violet-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{dotDensity}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Dot Size</span>
          <input
            type="range"
            min={0.5}
            max={1.65}
            step={0.05}
            value={dotSize}
            onChange={(e) => setDotSize(parseFloat(e.target.value))}
            className="flex-1 accent-violet-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{dotSize.toFixed(2)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">3D Depth</span>
          <input
            type="range"
            min={0.2}
            max={2.6}
            step={0.1}
            value={depthRelief}
            onChange={(e) => setDepthRelief(parseFloat(e.target.value))}
            className="flex-1 accent-violet-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{depthRelief.toFixed(1)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Bloom</span>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.05}
            value={bloomStrength}
            onChange={(e) => setBloomStrength(parseFloat(e.target.value))}
            className="flex-1 accent-violet-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{bloomStrength.toFixed(2)}</span>
        </label>
      </div>

      {/* Editorial Closing Typography */}
      <div className="relative z-10 px-6 py-5 bg-gradient-to-t from-black via-black/85 to-transparent text-center space-y-2">
        <p className="font-serif text-2xl sm:text-4xl font-bold tracking-[0.14em] text-white uppercase">
          {beyondRealityConfig.dotMatrix.headline}
        </p>
        <p className="text-sm sm:text-lg font-medium tracking-[0.18em] text-amber-200">
          {beyondRealityConfig.dotMatrix.subheadline}
        </p>

        {showNextButton && onNextPhase && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onNextPhase}
              className="rounded-full bg-gradient-to-r from-violet-400 via-pink-400 to-amber-200 text-slate-950 px-7 py-2.5 text-xs font-bold uppercase tracking-widest shadow-lg cursor-pointer hover:opacity-95"
            >
              Continue to Living ASCII Studio →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
