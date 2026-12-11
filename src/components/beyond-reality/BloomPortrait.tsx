"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Sparkles, RotateCcw, Eye, AlertTriangle, Loader2 } from "lucide-react";
import { beyondRealityConfig, PortraitFraming } from "@/config/beyondRealityConfig";
import { isWebGLAvailable } from "@/lib/webgl";
import { BloomPipeline, createBloomPipeline } from "./BloomComposer";
import { createTropicalFlower, TropicalFlowerRig } from "./FlowerGenerator";
import { BloomParticleSystem } from "./ParticleSystem";

interface BloomPortraitProps {
  imageUrl?: string;
  onNextPhase?: () => void;
  showNextButton?: boolean;
}

interface FramingFlowerSlot {
  rig: TropicalFlowerRig;
  basePos: THREE.Vector3;
  hoverBoost: number;
  rotOffset: number;
}

interface FloatingPetal {
  mesh: THREE.Mesh;
  speedY: number;
  swayPhase: number;
  spinSpeed: number;
  baseX: number;
}

export function BloomPortrait({
  imageUrl = beyondRealityConfig.sourcePortraitUrl,
  onNextPhase,
  showNextButton = false,
}: BloomPortraitProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const pipelineRef = useRef<BloomPipeline | null>(null);

  const [webglOk] = useState(() => isWebGLAvailable());
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [framing, setFraming] = useState<PortraitFraming>("portrait");

  const [bloomEnabled, setBloomEnabled] = useState(true);
  const [strength, setStrength] = useState(0.75);
  const [radius, setRadius] = useState(0.55);
  const [threshold, setThreshold] = useState(0.68);
  const [exposure, setExposure] = useState(1.08);
  const [depthRelief, setDepthRelief] = useState(0.6);

  const depthRef = useRef(depthRelief);
  useEffect(() => {
    depthRef.current = depthRelief;
  }, [depthRelief]);

  useEffect(() => {
    pipelineRef.current?.updateParams({
      enabled: bloomEnabled,
      strength,
      radius,
      threshold,
      exposure,
    });
  }, [bloomEnabled, strength, radius, threshold, exposure]);

  useEffect(() => {
    if (!webglOk) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = imageUrl;

    let renderer: THREE.WebGLRenderer | null = null;
    let pipeline: BloomPipeline | null = null;
    let portraitTex: THREE.CanvasTexture | null = null;
    let meshGeo: THREE.PlaneGeometry | null = null;
    let meshMat: THREE.ShaderMaterial | null = null;
    let haloGeo: THREE.PlaneGeometry | null = null;
    let haloMat: THREE.ShaderMaterial | null = null;
    let petalGeo: THREE.PlaneGeometry | null = null;
    let petalMat: THREE.MeshBasicMaterial | null = null;
    let trailGeo: THREE.BufferGeometry | null = null;
    let trailMat: THREE.LineBasicMaterial | null = null;
    let particleSystem: BloomParticleSystem | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const framingFlowers: FramingFlowerSlot[] = [];

    img.onerror = () => {
      if (!disposed) setStatus("error");
    };

    img.onload = () => {
      if (disposed) return;

      const texCanvas = document.createElement("canvas");
      const texSize = 1024;
      const nw = img.naturalWidth || 1024;
      const nh = img.naturalHeight || 1024;
      let sx = 0;
      let sy = 0;
      let sw = nw;
      let sh = nh;

      if (framing === "portrait") {
        if (nw / nh < 1.25) {
          sx = Math.round(nw * 0.14);
          sy = Math.round(nh * 0.02);
          sw = Math.round(nw * 0.72);
          sh = Math.round(nh * 0.68);
        } else {
          sx = Math.round(nw * 0.18);
          sy = 0;
          sw = Math.round(nw * 0.64);
          sh = Math.round(nh * 0.85);
        }
      }

      const aspect = sw / sh;
      texCanvas.width = texSize;
      texCanvas.height = Math.round(texSize / aspect);
      const tctx = texCanvas.getContext("2d");
      if (!tctx) {
        setStatus("error");
        return;
      }
      tctx.drawImage(img, sx, sy, sw, sh, 0, 0, texCanvas.width, texCanvas.height);

      portraitTex = new THREE.CanvasTexture(texCanvas);
      portraitTex.colorSpace = THREE.SRGBColorSpace;
      portraitTex.minFilter = THREE.LinearMipmapLinearFilter;
      portraitTex.magFilter = THREE.LinearFilter;
      portraitTex.needsUpdate = true;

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

      renderer.setClearColor(0x040308, 1);
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0, 5.15);

      const ambient = new THREE.AmbientLight(0xffe4e6, 0.9);
      const keyLight = new THREE.DirectionalLight(0xfde68a, 1.35);
      keyLight.position.set(2.4, 2.8, 3.8);
      const pinkFill = new THREE.PointLight(0xf472b6, 1.8, 12);
      pinkFill.position.set(-2.5, -0.6, 2.5);
      scene.add(ambient, keyLight, pinkFill);

      pipeline = createBloomPipeline(renderer, scene, camera, width, height, dpr, {
        enabled: bloomEnabled,
        strength,
        radius,
        threshold,
        exposure,
      });
      pipelineRef.current = pipeline;

      const parallaxGroup = new THREE.Group();
      scene.add(parallaxGroup);

      // 1. Soft Luminous Radial Halo Behind Portrait (gold + warm pink pulse)
      haloGeo = new THREE.PlaneGeometry(5.6, 5.6);
      haloMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          varying vec2 vUv;
          void main() {
            float d = distance(vUv, vec2(0.5)) * 2.0;
            float pulse = 0.9 + 0.12 * sin(uTime * 1.4);
            float halo = exp(-d * d * 2.6) * 0.68 * pulse;
            float outerRing = exp(-pow((d - 0.62) * 5.2, 2.0)) * 0.25 * pulse;

            vec3 warmGold = vec3(1.25, 0.96, 0.56);
            vec3 softPink = vec3(1.18, 0.62, 0.85);
            vec3 col = mix(softPink, warmGold, smoothstep(0.9, 0.1, d));
            gl_FragColor = vec4(col * (halo + outerRing), clamp(halo + outerRing, 0.0, 1.0));
          }
        `,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.set(0, 0, -0.35);
      parallaxGroup.add(haloMesh);

      // 2. Sculpted 3D Portrait of photo2.jpeg (never clipped or overexposed)
      const planeH = 3.05;
      const planeW = planeH * aspect;
      meshGeo = new THREE.PlaneGeometry(planeW, planeH, 140, 140);
      meshMat = new THREE.ShaderMaterial({
        transparent: true,
        uniforms: {
          uMap: { value: portraitTex },
          uTime: { value: 0 },
          uDepthRelief: { value: depthRef.current },
        },
        vertexShader: `
          uniform sampler2D uMap;
          uniform float uDepthRelief;
          varying vec2 vUv;
          varying float vLum;

          void main() {
            vUv = uv;
            vec3 texCol = texture2D(uMap, uv).rgb;
            float lum = dot(texCol, vec3(0.2126, 0.7152, 0.0722));
            vLum = lum;

            vec2 c = (uv - vec2(0.5, 0.54)) * vec2(1.45, 1.35);
            float radial = clamp(1.0 - length(c), 0.0, 1.0);
            radial = radial * radial * (3.0 - 2.0 * radial);

            float zOffset = (radial * 0.4 + lum * 0.34) * uDepthRelief;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, position.y, position.z + zOffset, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uTime;
          varying vec2 vUv;
          varying float vLum;

          void main() {
            vec3 col = texture2D(uMap, vUv).rgb;
            vec2 dUv = (vUv - 0.5) * 2.0;
            float vig = 1.0 - smoothstep(0.72, 1.08, length(dUv));
            float borderGlow = smoothstep(0.18, 0.0, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y))) * vig;

            vec3 warmEdge = vec3(1.15, 0.85, 0.92) * borderGlow * 0.42;
            vec3 highlight = col * smoothstep(0.78, 0.99, vLum) * 0.35;
            gl_FragColor = vec4((col + highlight) * vig + warmEdge, vig);
          }
        `,
      });
      const portraitMesh = new THREE.Mesh(meshGeo, meshMat);
      parallaxGroup.add(portraitMesh);

      // 3. NO CROWN — 6 Luminous 3D Flowers framing left, right & lower edges (cursor-reactive)
      const flowerLayout = [
        { pos: new THREE.Vector3(-1.95, 0.92, 0.35), scale: 0.78, rotZ: 0.35 },
        { pos: new THREE.Vector3(-2.12, -0.15, 0.45), scale: 0.88, rotZ: 0.2 },
        { pos: new THREE.Vector3(-1.58, -1.25, 0.52), scale: 0.72, rotZ: -0.25 },
        { pos: new THREE.Vector3(1.95, 0.88, 0.35), scale: 0.78, rotZ: -0.35 },
        { pos: new THREE.Vector3(2.12, -0.18, 0.45), scale: 0.88, rotZ: -0.2 },
        { pos: new THREE.Vector3(1.58, -1.25, 0.52), scale: 0.72, rotZ: 0.25 },
      ];

      for (let i = 0; i < flowerLayout.length; i++) {
        const cfg = flowerLayout[i];
        const rig = createTropicalFlower(cfg.scale);
        rig.group.position.copy(cfg.pos);
        rig.group.rotation.set(0.42, 0, cfg.rotZ);
        parallaxGroup.add(rig.group);
        framingFlowers.push({
          rig,
          basePos: cfg.pos.clone(),
          hoverBoost: 0,
          rotOffset: cfg.rotZ,
        });
      }

      // 4. Floating Glowing Drifting Petals
      petalGeo = new THREE.PlaneGeometry(0.16, 0.24, 4, 6);
      const pPos = petalGeo.attributes.position;
      for (let i = 0; i < pPos.count; i++) {
        const x = pPos.getX(i);
        const y = pPos.getY(i);
        pPos.setZ(i, x * x * 1.4 - y * y * 0.5);
      }
      petalGeo.computeVertexNormals();
      petalMat = new THREE.MeshBasicMaterial({
        color: "#f9a8d4",
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const floatingPetals: FloatingPetal[] = [];
      for (let i = 0; i < 24; i++) {
        const mesh = new THREE.Mesh(petalGeo, petalMat);
        const bx = (Math.random() - 0.5) * 5.8;
        mesh.position.set(bx, (Math.random() - 0.5) * 4.4, 0.2 + Math.random() * 1.1);
        scene.add(mesh);
        floatingPetals.push({
          mesh,
          speedY: 0.22 + Math.random() * 0.3,
          swayPhase: Math.random() * Math.PI * 2,
          spinSpeed: (Math.random() - 0.5) * 1.6,
          baseX: bx,
        });
      }

      // 5. Golden & Pink Particle System + Cursor Light Trail Ribbon
      particleSystem = new BloomParticleSystem();
      scene.add(particleSystem.points);

      const trailLen = 28;
      const trailPositions = new Float32Array(trailLen * 3);
      trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
      trailMat = new THREE.LineBasicMaterial({
        color: "#fde68a",
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
      });
      const trailLine = new THREE.Line(trailGeo, trailMat);
      scene.add(trailLine);

      const smoothTrailHead = new THREE.Vector3(0, 0, 0.9);
      const cursorWorld = new THREE.Vector3();

      const handleResize = () => {
        if (!container || disposed || !pipeline) return;
        const w = container.clientWidth || 720;
        const h = container.clientHeight || 520;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        pipeline.resize(w, h, Math.min(window.devicePixelRatio || 1, 2));
      };

      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      window.addEventListener("resize", handleResize);

      const startMs = performance.now();
      let lastMs = startMs;
      setStatus("ready");

      const animate = (now: number) => {
        if (disposed || !pipeline) return;
        rafId = window.requestAnimationFrame(animate);

        const dt = Math.min(0.05, (now - lastMs) / 1000);
        lastMs = now;
        const t = (now - startMs) / 1000;

        if (haloMat) haloMat.uniforms.uTime.value = t;
        if (meshMat) {
          meshMat.uniforms.uTime.value = t;
          meshMat.uniforms.uDepthRelief.value = depthRef.current;
        }

        // Smooth camera/scene parallax
        parallaxGroup.rotation.y += (pointerRef.current.x * 0.22 - parallaxGroup.rotation.y) * 0.08;
        parallaxGroup.rotation.x += (pointerRef.current.y * 0.14 - parallaxGroup.rotation.x) * 0.08;

        // Project cursor to world plane at Z = 0.5 for flower glow reaction + trail
        cursorWorld.set(pointerRef.current.x * 2.6, -pointerRef.current.y * 1.9, 0.65);
        smoothTrailHead.lerp(cursorWorld, 0.22);

        for (let k = trailLen - 1; k > 0; k--) {
          trailPositions[k * 3] = trailPositions[(k - 1) * 3];
          trailPositions[k * 3 + 1] = trailPositions[(k - 1) * 3 + 1];
          trailPositions[k * 3 + 2] = trailPositions[(k - 1) * 3 + 2];
        }
        trailPositions[0] = smoothTrailHead.x;
        trailPositions[1] = smoothTrailHead.y;
        trailPositions[2] = smoothTrailHead.z;
        trailGeo!.attributes.position.needsUpdate = true;

        if (pointerRef.current.active && Math.random() < 0.45) {
          particleSystem?.emit(smoothTrailHead, 1, true);
        }

        // Update flowers: glow brighter & release tiny luminous particles when cursor approaches
        for (let i = 0; i < framingFlowers.length; i++) {
          const slot = framingFlowers[i];
          const dist = pointerRef.current.active
            ? Math.hypot(cursorWorld.x - slot.basePos.x, cursorWorld.y - slot.basePos.y)
            : 99;

          const targetHover = Math.max(0, Math.min(1, 1 - dist / 1.15));
          slot.hoverBoost += (targetHover - slot.hoverBoost) * 0.14;

          slot.rig.group.position.y = slot.basePos.y + Math.sin(t * 1.4 + i) * 0.06;
          slot.rig.group.scale.setScalar(1 + slot.hoverBoost * 0.18);
          slot.rig.update(t + i * 0.6, 0.92, slot.hoverBoost);

          if (slot.hoverBoost > 0.25 && Math.random() < 0.28 + slot.hoverBoost * 0.35) {
            particleSystem?.emit(slot.rig.group.position, 1, true);
          } else if (Math.random() < 0.03) {
            particleSystem?.emit(slot.rig.group.position, 1, false);
          }
        }

        // Ambient floating petals
        for (const p of floatingPetals) {
          p.mesh.position.y -= p.speedY * dt;
          p.mesh.position.x = p.baseX + Math.sin(t * 0.9 + p.swayPhase) * 0.28;
          p.mesh.rotation.x += p.spinSpeed * dt;
          p.mesh.rotation.y += p.spinSpeed * 0.8 * dt;
          if (p.mesh.position.y < -2.4) {
            p.mesh.position.y = 2.4;
          }
        }

        particleSystem?.update(dt);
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
      framingFlowers.forEach((f) => f.rig.dispose());
      meshGeo?.dispose();
      meshMat?.dispose();
      haloGeo?.dispose();
      haloMat?.dispose();
      petalGeo?.dispose();
      petalMat?.dispose();
      trailGeo?.dispose();
      trailMat?.dispose();
      portraitTex?.dispose();
      particleSystem?.dispose();
      pipeline?.dispose();
      pipelineRef.current = null;
      renderer?.dispose();
      if (renderer && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglOk, imageUrl, framing, reloadKey]);

  return (
    <div className="rounded-3xl bg-[#040308] border border-pink-300/25 shadow-[0_24px_80px_rgba(244,114,182,0.16)] overflow-hidden text-zinc-100 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-zinc-950 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-rose-300" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            Dreamy Flower &amp; Halo Portrait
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
                  ? "bg-rose-300 text-slate-950 font-bold"
                  : "bg-zinc-900 text-zinc-300 border border-zinc-800"
              }`}
            >
              {f === "portrait" ? "Portrait Focus" : "Full Photo"}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setBloomEnabled((b) => !b)}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] border cursor-pointer ${
              bloomEnabled
                ? "bg-amber-200 text-slate-950 border-amber-200 font-bold"
                : "bg-zinc-900 text-zinc-300 border-zinc-700"
            }`}
          >
            <Eye className="w-3 h-3" />
            <span>{bloomEnabled ? "Bloom On" : "Bloom Off"}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStrength(0.75);
              setRadius(0.55);
              setThreshold(0.68);
              setExposure(1.08);
              setDepthRelief(0.6);
              setBloomEnabled(true);
            }}
            className="inline-flex items-center gap-1 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-2.5 py-1 text-[11px] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {!webglOk ? (
        <div className="h-[420px] flex flex-col items-center justify-center p-6 text-center text-sm text-zinc-300">
          WebGL is unavailable in this browser context. Hardware acceleration is required.
        </div>
      ) : (
        <div className="relative w-full h-[420px] sm:h-[520px]">
          <div
            ref={mountRef}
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
            className="w-full h-full cursor-crosshair touch-none"
          />

          <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/70 border border-pink-300/20 px-3 py-1 text-[10px] text-rose-200">
            Hover near any flower to brighten its petals &amp; release golden sparkles
          </div>

          {status === "loading" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#040308]/90 text-xs text-rose-200">
              <Loader2 className="w-5 h-5 animate-spin text-amber-200" />
              <span>Opening luminous blossoms around {imageUrl}...</span>
            </div>
          )}

          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#040308]/95 p-6 text-center text-xs text-rose-200">
              <AlertTriangle className="w-6 h-6 text-rose-300" />
              <p>Could not initialize WebGL Bloom or load {imageUrl}.</p>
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

      <div className="px-4 py-3.5 bg-zinc-950 border-t border-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-[11px]">
        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Strength</span>
          <input
            type="range"
            min={0}
            max={1.8}
            step={0.04}
            value={strength}
            onChange={(e) => setStrength(parseFloat(e.target.value))}
            className="flex-1 accent-rose-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{strength.toFixed(2)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Radius</span>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.05}
            value={radius}
            onChange={(e) => setRadius(parseFloat(e.target.value))}
            className="flex-1 accent-rose-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{radius.toFixed(2)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Threshold</span>
          <input
            type="range"
            min={0.2}
            max={0.98}
            step={0.02}
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            className="flex-1 accent-rose-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{threshold.toFixed(2)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">Exposure</span>
          <input
            type="range"
            min={0.6}
            max={1.6}
            step={0.04}
            value={exposure}
            onChange={(e) => setExposure(parseFloat(e.target.value))}
            className="flex-1 accent-rose-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{exposure.toFixed(2)}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-zinc-400 w-20 shrink-0">3D Relief</span>
          <input
            type="range"
            min={0}
            max={1.4}
            step={0.05}
            value={depthRelief}
            onChange={(e) => setDepthRelief(parseFloat(e.target.value))}
            className="flex-1 accent-rose-300 cursor-pointer"
          />
          <span className="w-8 text-right tabular-nums">{depthRelief.toFixed(2)}</span>
        </label>
      </div>

      {showNextButton && onNextPhase && (
        <div className="px-4 py-3 bg-black border-t border-zinc-900 flex justify-end">
          <button
            type="button"
            onClick={onNextPhase}
            className="rounded-full bg-rose-300 text-slate-950 hover:bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Continue to 3D ASCII Portrait →
          </button>
        </div>
      )}
    </div>
  );
}
