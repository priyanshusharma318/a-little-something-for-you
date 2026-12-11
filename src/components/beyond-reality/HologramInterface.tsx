"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import Image from "next/image";
import { motion } from "framer-motion";
import { Cpu, Activity, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { PhotoManifestEntry } from "@/config/photoManifest";
import { isWebGLAvailable } from "@/lib/webgl";

interface HologramInterfaceProps {
  photos: PhotoManifestEntry[];
  onNextPhase?: () => void;
  showNextButton?: boolean;
}

type CoreFrequency = "starlight" | "harmonic" | "aurora";

export function HologramInterface({
  photos,
  onNextPhase,
  showNextButton = false,
}: HologramInterfaceProps) {
  const coreMountRef = useRef<HTMLDivElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [webglOk] = useState(() => isWebGLAvailable());
  const [frequency, setFrequency] = useState<CoreFrequency>("starlight");
  const [selectedFrame, setSelectedFrame] = useState(0);
  const [orbitBoost, setOrbitBoost] = useState(1);

  const freqRef = useRef<CoreFrequency>(frequency);
  const boostRef = useRef<number>(orbitBoost);

  useEffect(() => {
    freqRef.current = frequency;
  }, [frequency]);

  useEffect(() => {
    boostRef.current = orbitBoost;
  }, [orbitBoost]);

  const galleryFrames = useMemo(() => {
    const allowed = photos.filter((p) => !p.imageUrl.includes("photo9."));
    const photo2 = allowed.find((p) => p.imageUrl.includes("photo2."));
    const rest = allowed.filter((p) => !p.imageUrl.includes("photo2."));
    return photo2 ? [photo2, ...rest].slice(0, 6) : allowed.slice(0, 6);
  }, [photos]);

  // 3D WebGL Holographic Gyroscope & Geometric Core
  useEffect(() => {
    if (!webglOk) return;
    const container = coreMountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 300;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.4);

    const hudGroup = new THREE.Group();
    scene.add(hudGroup);

    const outerRingGeo = new THREE.TorusGeometry(1.38, 0.015, 10, 84);
    const midRingGeo = new THREE.TorusGeometry(1.06, 0.014, 10, 72);
    const innerRingGeo = new THREE.TorusGeometry(0.76, 0.012, 10, 60);
    const coreGeo = new THREE.OctahedronGeometry(0.46, 1);

    const ringMatCyan = new THREE.MeshBasicMaterial({
      color: "#7dd3fc",
      transparent: true,
      opacity: 0.85,
    });
    const ringMatLavender = new THREE.MeshBasicMaterial({
      color: "#c4b5fd",
      transparent: true,
      opacity: 0.78,
    });
    const ringMatRose = new THREE.MeshBasicMaterial({
      color: "#f9a8d4",
      transparent: true,
      opacity: 0.85,
    });
    const coreMat = new THREE.MeshBasicMaterial({
      color: "#fde68a",
      wireframe: true,
      transparent: true,
      opacity: 0.9,
    });

    const outerRing = new THREE.Mesh(outerRingGeo, ringMatCyan);
    const midRing = new THREE.Mesh(midRingGeo, ringMatLavender);
    const innerRing = new THREE.Mesh(innerRingGeo, ringMatRose);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);

    // Three floating holographic data nodes
    const nodeGeo = new THREE.SphereGeometry(0.055, 10, 10);
    const nodeMat = new THREE.MeshBasicMaterial({ color: "#bae6fd" });
    const nodeOrbiters: THREE.Mesh[] = [0, 1, 2].map(() => {
      const m = new THREE.Mesh(nodeGeo, nodeMat);
      hudGroup.add(m);
      return m;
    });

    hudGroup.add(outerRing, midRing, innerRing, coreMesh);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    window.addEventListener("resize", handleResize);

    const startMs = performance.now();

    const animate = (now: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(animate);

      const t = (now - startMs) / 1000;
      const spd = boostRef.current;

      const palette =
        freqRef.current === "aurora"
          ? { a: "#6ee7b7", b: "#7dd3fc", c: "#fde68a" }
          : freqRef.current === "harmonic"
          ? { a: "#f9a8d4", b: "#c4b5fd", c: "#fda4af" }
          : { a: "#7dd3fc", b: "#c4b5fd", c: "#f9a8d4" };

      ringMatCyan.color.set(palette.a);
      ringMatLavender.color.set(palette.b);
      ringMatRose.color.set(palette.c);

      outerRing.rotation.z = t * 0.45 * spd;
      outerRing.rotation.x = 0.45 + Math.sin(t * 0.5) * 0.18;

      midRing.rotation.y = t * 0.72 * spd;
      midRing.rotation.x = -0.35;

      innerRing.rotation.z = -t * 0.9 * spd;
      innerRing.rotation.y = Math.cos(t * 0.65) * 0.45;

      coreMesh.rotation.y = t * 0.85 * spd;
      coreMesh.rotation.x = t * 0.42 * spd;

      nodeOrbiters.forEach((m, idx) => {
        const a = t * (0.9 + idx * 0.25) * spd + idx * ((Math.PI * 2) / 3);
        m.position.set(Math.cos(a) * 1.38, Math.sin(a) * 0.92, Math.sin(a * 2) * 0.45);
      });

      hudGroup.rotation.y += (pointerRef.current.x * 0.42 - hudGroup.rotation.y) * 0.08;
      hudGroup.rotation.x += (pointerRef.current.y * 0.28 - hudGroup.rotation.x) * 0.08;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
      outerRingGeo.dispose();
      midRingGeo.dispose();
      innerRingGeo.dispose();
      coreGeo.dispose();
      nodeGeo.dispose();
      ringMatCyan.dispose();
      ringMatLavender.dispose();
      ringMatRose.dispose();
      coreMat.dispose();
      nodeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglOk]);

  // Live Harmonic Telemetry Waveform Canvas
  useEffect(() => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const startMs = performance.now();

    const draw = (now: number) => {
      rafId = window.requestAnimationFrame(draw);
      const t = (now - startMs) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const amp = 10 + Math.abs(pointerRef.current.x) * 8;
      const freqShift = freqRef.current === "aurora" ? 1.5 : freqRef.current === "harmonic" ? 1.2 : 1;

      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        ctx.strokeStyle =
          layer === 0
            ? "rgba(125, 211, 252, 0.85)"
            : layer === 1
            ? "rgba(249, 168, 212, 0.72)"
            : "rgba(253, 230, 138, 0.65)";
        ctx.lineWidth = 1.6;

        for (let x = 0; x <= w; x += 4) {
          const n = x / w;
          const y =
            h / 2 +
            Math.sin(n * 10 * freqShift + t * (2.2 + layer * 0.7) * boostRef.current + layer) *
              amp *
              Math.sin(n * Math.PI);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const activePhoto = galleryFrames[selectedFrame] || galleryFrames[0];

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      className="rounded-3xl bg-[#040611] border border-sky-300/30 shadow-[0_24px_80px_rgba(56,189,248,0.16)] overflow-hidden text-zinc-100 font-mono relative"
    >
      {/* Subtle HUD Grid Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(56,189,248,0.12),transparent_45%),radial-gradient(circle_at_75%_75%,rgba(244,114,182,0.12),transparent_45%)]"
      />

      {/* Top HUD Telemetry Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-950/90 border-b border-sky-300/20">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-sky-300" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-100">
            {beyondRealityConfig.hologram.codename}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["starlight", "harmonic", "aurora"] as CoreFrequency[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFrequency(mode)}
              className={`rounded-md px-2.5 py-1 text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                frequency === mode
                  ? "bg-sky-300 text-slate-950 font-bold"
                  : "bg-slate-900 text-sky-200 border border-sky-300/25"
              }`}
            >
              {mode}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setOrbitBoost((b) => (b === 1 ? 2.2 : 1))}
            className="inline-flex items-center gap-1 rounded-md bg-slate-900 hover:bg-slate-800 border border-amber-200/40 px-2.5 py-1 text-[10px] text-amber-200 uppercase cursor-pointer"
          >
            <Activity className="w-3 h-3" />
            <span>{orbitBoost > 1 ? "Overdrive" : "Cruise"}</span>
          </button>
        </div>
      </div>

      {/* Main Holographic Console */}
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6">
        {/* Left: Circular 3D Hologram Projector + Name & Waveform */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-950/70 border border-sky-300/25 p-4 flex flex-col justify-between space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between text-[10px] text-sky-300 tracking-widest uppercase">
            <span>IDENTITY // {beyondRealityConfig.recipientDisplayName}</span>
            <span>SYNC 100%</span>
          </div>

          <div className="relative h-64 sm:h-72 w-full flex items-center justify-center">
            {webglOk ? (
              <div ref={coreMountRef} className="w-full h-full" />
            ) : (
              <div className="w-40 h-40 rounded-full border-2 border-dashed border-sky-300/60 flex items-center justify-center text-xs text-sky-200">
                HOLOGRAM CORE
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="rounded-full bg-slate-950/60 border border-amber-200/35 px-3 py-1 text-[10px] tracking-[0.2em] text-amber-100 uppercase">
                {beyondRealityConfig.recipientDisplayName}
              </div>
            </div>
          </div>

          {/* Live Data Waveform */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] text-zinc-400">
              <span>HARMONIC SIGNAL</span>
              <span className="text-sky-300">{beyondRealityConfig.hologram.telemetryLabel}</span>
            </div>
            <canvas ref={waveCanvasRef} width={380} height={54} className="w-full h-12 rounded-lg bg-black/50 border border-sky-300/15" />
          </div>
        </div>

        {/* Right: Floating Birthday Readout + Interactive Hologram Gallery */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          {/* Holographic Message Panel */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-slate-950/70 border border-pink-300/25 p-5 backdrop-blur-md space-y-2"
          >
            <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-amber-200">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Birthday Transmission</span>
            </div>
            <p className="font-sans text-sm sm:text-base text-zinc-100 leading-relaxed">
              {beyondRealityConfig.hologram.birthdayMessage}
            </p>
          </motion.div>

          {/* Interactive Holographic Photo Panel */}
          {activePhoto && (
            <div className="rounded-2xl bg-slate-950/70 border border-sky-300/25 p-4 backdrop-blur-md space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.18em] text-sky-200">
                  Hologram Archive · Frame 0{selectedFrame + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous hologram photo"
                    onClick={() =>
                      setSelectedFrame((i) => (i - 1 + galleryFrames.length) % galleryFrames.length)
                    }
                    className="rounded-full bg-white/10 hover:bg-white/20 p-1.5 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next hologram photo"
                    onClick={() => setSelectedFrame((i) => (i + 1) % galleryFrames.length)}
                    className="rounded-full bg-white/10 hover:bg-white/20 p-1.5 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-6 relative aspect-[4/4] rounded-xl overflow-hidden border border-sky-300/35 shadow-[0_0_30px_rgba(56,189,248,0.2)]">
                  <Image
                    src={activePhoto.imageUrl}
                    alt={activePhoto.alt}
                    fill
                    sizes="(max-width: 640px) 85vw, 280px"
                    className="object-cover object-top"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(56,189,248,0.06)_50%)] bg-[length:100%_4px]"
                  />
                </div>

                <div className="sm:col-span-6 space-y-3">
                  <p className="font-serif text-lg text-white">
                    {activePhoto.caption || `Keepsake Frame 0${selectedFrame + 1}`}
                  </p>
                  <p className="text-xs text-zinc-300 font-sans">
                    {activePhoto.note || "Captured frame indexed in the birthday archive."}
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {galleryFrames.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedFrame(idx)}
                        className={`relative aspect-square rounded-lg overflow-hidden border cursor-pointer transition-all ${
                          idx === selectedFrame
                            ? "border-sky-300 ring-2 ring-sky-300/40"
                            : "border-white/15 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={item.imageUrl}
                          alt={item.alt}
                          fill
                          sizes="96px"
                          className="object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showNextButton && onNextPhase && (
        <div className="relative z-10 px-4 py-3 bg-black border-t border-zinc-900 flex justify-end">
          <button
            type="button"
            onClick={onNextPhase}
            className="rounded-full bg-sky-300 text-slate-950 hover:bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Discover Six Memory Stones →
          </button>
        </div>
      )}
    </div>
  );
}
