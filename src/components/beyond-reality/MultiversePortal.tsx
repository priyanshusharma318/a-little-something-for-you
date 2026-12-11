"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  Orbit,
  Sparkles,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { isWebGLAvailable } from "@/lib/webgl";
import { BloomPipeline, createBloomPipeline } from "./BloomComposer";

interface MultiversePortalProps {
  photos: PhotoManifestEntry[];
  onNextPhase?: () => void;
  showNextButton?: boolean;
}

type PortalStage = "closed" | "opening" | "inside";

interface PortalVortexViewportProps {
  webglOk: boolean;
  stage: PortalStage;
  onActivate: () => void;
  onEnterDirectly: () => void;
}

function PortalVortexViewport({
  webglOk,
  stage,
  onActivate,
  onEnterDirectly,
}: PortalVortexViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const openStartRef = useRef(-1);
  const stageRef = useRef<PortalStage>(stage);

  useEffect(() => {
    stageRef.current = stage;
    if (stage === "opening" && openStartRef.current < 0) {
      openStartRef.current = performance.now();
    } else if (stage === "closed") {
      openStartRef.current = -1;
    }
  }, [stage]);

  useEffect(() => {
    if (!webglOk) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 500;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x03020a, 1);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    const pipeline: BloomPipeline = createBloomPipeline(renderer, scene, camera, width, height, dpr, {
      enabled: true,
      strength: 0.85,
      radius: 0.58,
      threshold: 0.62,
      exposure: 1.08,
    });

    const portalGroup = new THREE.Group();
    scene.add(portalGroup);

    const vortexGeo = new THREE.PlaneGeometry(4.2, 4.2, 1, 1);
    const vortexMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpen: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpen;
        uniform vec2 uPointer;
        varying vec2 vUv;

        void main() {
          vec2 p = (vUv - 0.5) * 2.0 + uPointer * 0.05;
          float r = length(p);
          float a = atan(p.y, p.x);

          float swirl = sin(a * 5.0 - uTime * 2.6 + r * 9.0) * 0.5 + 0.5;
          float swirl2 = cos(a * 3.0 + uTime * 1.9 - r * 12.0) * 0.5 + 0.5;

          float horizon = mix(0.68, 0.96, uOpen);
          float ring = exp(-pow((r - horizon) * 6.5, 2.0));
          float innerVortex = smoothstep(horizon + 0.08, 0.05, r) * (0.35 + swirl * 0.55);

          vec3 violet = vec3(0.62, 0.34, 1.15);
          vec3 blue = vec3(0.24, 0.78, 1.25);
          vec3 rose = vec3(1.18, 0.42, 0.84);

          vec3 col = mix(violet, blue, swirl);
          col = mix(col, rose, swirl2 * 0.55 + ring * 0.45);

          float coreVoid = smoothstep(0.32 + uOpen * 0.38, 0.0, r) * 0.75;
          float alpha = clamp(ring * 1.1 + innerVortex * 0.65 - coreVoid * 0.4, 0.0, 1.0);

          gl_FragColor = vec4(col * (0.75 + ring * 1.05 + uOpen * 0.6), alpha);
        }
      `,
    });
    const vortexMesh = new THREE.Mesh(vortexGeo, vortexMat);
    portalGroup.add(vortexMesh);

    const ringGeo1 = new THREE.TorusGeometry(1.42, 0.018, 12, 96);
    const ringGeo2 = new THREE.TorusGeometry(1.66, 0.014, 12, 96);
    const ringGeo3 = new THREE.TorusGeometry(1.18, 0.012, 10, 80);

    const ringMat1 = new THREE.MeshBasicMaterial({ color: "#c084fc" });
    const ringMat2 = new THREE.MeshBasicMaterial({ color: "#38bdf8" });
    const ringMat3 = new THREE.MeshBasicMaterial({ color: "#f472b6" });

    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
    portalGroup.add(ring1, ring2, ring3);

    const pCount = 650;
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    const palette = [
      new THREE.Color("#a855f7"),
      new THREE.Color("#38bdf8"),
      new THREE.Color("#f472b6"),
      new THREE.Color("#fde68a"),
    ];
    for (let i = 0; i < pCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rad = 0.8 + Math.random() * 2.2;
      pPos[i * 3] = Math.cos(angle) * rad;
      pPos[i * 3 + 1] = Math.sin(angle) * rad;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.4;

      const c = palette[i % palette.length];
      pCol[i * 3] = c.r * 1.3;
      pCol[i * 3 + 1] = c.g * 1.3;
      pCol[i * 3 + 2] = c.b * 1.3;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pSystem = new THREE.Points(pGeo, pMat);
    portalGroup.add(pSystem);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      pipeline.resize(w, h, Math.min(window.devicePixelRatio || 1, 2));
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    window.addEventListener("resize", handleResize);

    const startMs = performance.now();
    let lastMs = startMs;

    const animate = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(animate);

      const dt = Math.min(0.05, (now - lastMs) / 1000);
      lastMs = now;
      const t = (now - startMs) / 1000;

      const openProgress =
        stageRef.current === "opening" && openStartRef.current > 0
          ? Math.min(1, (now - openStartRef.current) / 1150)
          : 0;

      vortexMat.uniforms.uTime.value = t;
      vortexMat.uniforms.uOpen.value = openProgress;
      vortexMat.uniforms.uPointer.value.set(pointerRef.current.x, pointerRef.current.y);

      const speedBoost = 1 + openProgress * 4.5;
      ring1.rotation.z = t * 0.55 * speedBoost;
      ring1.rotation.x = Math.sin(t * 0.4) * 0.25;
      ring2.rotation.z = -t * 0.42 * speedBoost;
      ring2.rotation.y = Math.cos(t * 0.35) * 0.28;
      ring3.rotation.z = t * 0.78 * speedBoost;
      ring3.rotation.y = Math.sin(t * 0.5) * 0.2;

      pSystem.rotation.z = t * 0.18 * speedBoost;

      camera.position.z = 5.2 - openProgress * 3.1;
      portalGroup.rotation.y += (pointerRef.current.x * 0.28 - portalGroup.rotation.y) * 0.08;
      portalGroup.rotation.x += (pointerRef.current.y * 0.18 - portalGroup.rotation.x) * 0.08;

      pipeline.render(dt);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
      vortexGeo.dispose();
      vortexMat.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      ringGeo3.dispose();
      ringMat1.dispose();
      ringMat2.dispose();
      ringMat3.dispose();
      pGeo.dispose();
      pMat.dispose();
      pipeline.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglOk]);

  if (!webglOk) {
    return (
      <div className="h-[440px] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <p className="text-sm text-zinc-300 max-w-md font-sans">
          {beyondRealityConfig.portal.subtitle}
        </p>
        <button
          type="button"
          onClick={onEnterDirectly}
          className="rounded-full bg-violet-300 text-slate-950 px-6 py-2.5 text-xs font-bold uppercase cursor-pointer"
        >
          Open Memory Gallery
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[430px] sm:h-[520px]">
      <div
        ref={mountRef}
        onClick={onActivate}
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

      <div className="pointer-events-none absolute inset-x-0 bottom-5 flex flex-col items-center text-center px-4">
        <span className="rounded-full bg-black/70 backdrop-blur-md border border-violet-300/35 px-4 py-1.5 text-[11px] text-violet-100">
          {stage === "opening"
            ? "Stepping through the multiverse gateway..."
            : "Move cursor to tilt energy field · Click the portal to enter Memory Gallery"}
        </span>
      </div>
    </div>
  );
}

export function MultiversePortal({
  photos,
  onNextPhase,
  showNextButton = false,
}: MultiversePortalProps) {
  const [webglOk] = useState(() => isWebGLAvailable());
  const [stage, setStage] = useState<PortalStage>("closed");
  const [activeSlide, setActiveSlide] = useState(0);
  const [enlargedIndex, setEnlargedIndex] = useState<number | null>(null);

  const portalGallery = useMemo(() => {
    const filtered = photos.filter((p) => !p.imageUrl.includes("photo9."));
    const photo2 = filtered.find((p) => p.imageUrl.includes("photo2."));
    const rest = filtered.filter((p) => !p.imageUrl.includes("photo2."));
    return photo2 ? [photo2, ...rest].slice(0, 6) : filtered.slice(0, 6);
  }, [photos]);

  const activatePortal = () => {
    if (stage !== "closed") return;
    setStage("opening");
    window.setTimeout(() => {
      setStage("inside");
    }, 1150);
  };

  const exitPortal = () => {
    setEnlargedIndex(null);
    setStage("closed");
  };

  const currentPhoto = portalGallery[activeSlide] || portalGallery[0];

  return (
    <div className="rounded-3xl bg-[#03020a] border border-violet-400/30 shadow-[0_24px_80px_rgba(139,92,246,0.22)] overflow-hidden text-zinc-100 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-zinc-950 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Orbit className="w-4 h-4 text-violet-300" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            {beyondRealityConfig.portal.title}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {stage === "inside" ? (
            <button
              type="button"
              onClick={exitPortal}
              className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-violet-300/40 px-3.5 py-1 text-[11px] font-semibold text-violet-200 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Step Out of Portal</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={activatePortal}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-400 via-pink-400 to-sky-400 text-slate-950 px-4 py-1 text-[11px] font-bold uppercase tracking-wider cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>{stage === "opening" ? "Opening Rift..." : "Open Portal"}</span>
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {stage !== "inside" ? (
          <motion.div
            key="portal-exterior"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.45 }}
            className="relative"
          >
            <PortalVortexViewport
              webglOk={webglOk}
              stage={stage}
              onActivate={activatePortal}
              onEnterDirectly={() => setStage("inside")}
            />
          </motion.div>
        ) : (
          <motion.div
            key="portal-interior"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="p-5 sm:p-8 bg-[radial-gradient(circle_at_top,rgba(139,92,246,0.22),rgba(14,10,28,0.98)_55%)] space-y-6"
          >
            <div className="text-center max-w-xl mx-auto space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-sky-300">
                Inside the Cosmic Gateway
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
                {beyondRealityConfig.portal.galleryNote}
              </h2>
            </div>

            {currentPhoto && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center max-w-4xl mx-auto">
                <div className="lg:col-span-7">
                  <button
                    type="button"
                    onClick={() => setEnlargedIndex(activeSlide)}
                    className="group relative w-full aspect-[4/3.6] rounded-2xl overflow-hidden border border-violet-300/35 shadow-[0_0_50px_rgba(139,92,246,0.3)] cursor-pointer block"
                  >
                    <Image
                      src={currentPhoto.imageUrl}
                      alt={currentPhoto.alt}
                      fill
                      sizes="(max-width: 1024px) 92vw, 520px"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 text-left">
                      <p className="font-serif text-lg text-white">
                        {currentPhoto.caption || `Keepsake Frame 0${activeSlide + 1}`}
                      </p>
                      <p className="text-xs text-pink-200 font-sans mt-0.5">
                        {currentPhoto.note || "A gentle moment worth holding onto."}
                      </p>
                    </div>
                  </button>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {portalGallery.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`relative aspect-square rounded-xl overflow-hidden border-2 cursor-pointer transition-all ${
                          idx === activeSlide
                            ? "border-amber-200 scale-105 shadow-lg"
                            : "border-white/15 opacity-65 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={item.imageUrl}
                          alt={item.alt}
                          fill
                          sizes="120px"
                          className="object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((i) => (i - 1 + portalGallery.length) % portalGallery.length)
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Prev</span>
                    </button>

                    <span className="text-xs text-zinc-400 tabular-nums">
                      {activeSlide + 1} / {portalGallery.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setActiveSlide((i) => (i + 1) % portalGallery.length)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs cursor-pointer"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {enlargedIndex !== null && portalGallery[enlargedIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setEnlargedIndex(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-zinc-950 border border-violet-300/35 rounded-2xl overflow-hidden p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-violet-200">
                {portalGallery[enlargedIndex].caption}
              </span>
              <button
                type="button"
                onClick={() => setEnlargedIndex(null)}
                className="rounded-full bg-white/10 p-1.5 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="relative aspect-[4/4.2] w-full rounded-xl overflow-hidden bg-black">
              <Image
                src={portalGallery[enlargedIndex].imageUrl}
                alt={portalGallery[enlargedIndex].alt}
                fill
                sizes="(max-width: 768px) 95vw, 640px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {showNextButton && onNextPhase && (
        <div className="px-4 py-3 bg-black border-t border-zinc-900 flex justify-end">
          <button
            type="button"
            onClick={onNextPhase}
            className="rounded-full bg-violet-300 text-slate-950 hover:bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Open Hologram HUD →
          </button>
        </div>
      )}
    </div>
  );
}
