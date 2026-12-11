"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import Image from "next/image";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { Gem, Sparkles, RotateCcw } from "lucide-react";
import { beyondRealityConfig, MemoryStoneConfig } from "@/config/beyondRealityConfig";
import { isWebGLAvailable } from "@/lib/webgl";
import { BloomPipeline, createBloomPipeline } from "./BloomComposer";
import { BloomParticleSystem } from "./ParticleSystem";

interface MemoryStonesProps {
  onNextPhase?: () => void;
  showNextButton?: boolean;
}

interface StoneMeshSlot {
  config: MemoryStoneConfig;
  group: THREE.Group;
  gem: THREE.Mesh;
  halo: THREE.Mesh;
  basePos: THREE.Vector3;
  hoverAmount: number;
}

export function MemoryStones({
  onNextPhase,
  showNextButton = false,
}: MemoryStonesProps) {
  const stones = beyondRealityConfig.memoryStones;
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ ndcX: 0, ndcY: 0, active: false });

  const [webglOk] = useState(() => isWebGLAvailable());
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [selectedStoneId, setSelectedStoneId] = useState<string>(stones[0].id);
  const [hoveredStoneId, setHoveredStoneId] = useState<string | null>(null);
  const [magicPulse, setMagicPulse] = useState(0);
  const [convergencePlayed, setConvergencePlayed] = useState(false);

  const unlockedRef = useRef<string[]>(unlockedIds);
  const hoveredRef = useRef<string | null>(hoveredStoneId);
  const burstQueueRef = useRef<string | null>(null);

  useEffect(() => {
    unlockedRef.current = unlockedIds;
  }, [unlockedIds]);

  useEffect(() => {
    hoveredRef.current = hoveredStoneId;
  }, [hoveredStoneId]);

  const allActivated = unlockedIds.length === stones.length;

  const activateStone = (stone: MemoryStoneConfig) => {
    setSelectedStoneId(stone.id);
    burstQueueRef.current = stone.id;

    if (!unlockedIds.includes(stone.id)) {
      const next = [...unlockedIds, stone.id];
      setUnlockedIds(next);

      if (next.length === stones.length) {
        setConvergencePlayed(true);
        confetti({
          particleCount: 95,
          spread: 80,
          origin: { y: 0.62 },
          colors: ["#fb7185", "#fbbf24", "#a78bfa", "#38bdf8", "#34d399", "#f472b6"],
        });
      }
    }
  };

  useEffect(() => {
    if (!webglOk) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 360;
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

    renderer.setClearColor(0x04030c, 1);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(2, 3, 4);
    scene.add(ambient, keyLight);

    const pipeline: BloomPipeline = createBloomPipeline(renderer, scene, camera, width, height, dpr, {
      enabled: true,
      strength: 0.72,
      radius: 0.52,
      threshold: 0.65,
      exposure: 1.05,
    });

    const particleSystem = new BloomParticleSystem();
    scene.add(particleSystem.points);

    const gemGeo = new THREE.OctahedronGeometry(0.38, 0);
    const haloGeo = new THREE.TorusGeometry(0.5, 0.012, 8, 48);

    const slots: StoneMeshSlot[] = stones.map((cfg, idx) => {
      const group = new THREE.Group();
      const angle = (idx / stones.length) * Math.PI * 2 - Math.PI / 2;
      const basePos = new THREE.Vector3(
        Math.cos(angle) * 2.15,
        Math.sin(angle) * 0.95,
        0
      );
      group.position.copy(basePos);

      const mat = new THREE.MeshStandardMaterial({
        color: cfg.colorHex,
        emissive: cfg.glowHex,
        emissiveIntensity: 0.5,
        roughness: 0.18,
        metalness: 0.35,
        flatShading: true,
      });
      const gem = new THREE.Mesh(gemGeo, mat);
      gem.userData = { stoneId: cfg.id };

      const haloMat = new THREE.MeshBasicMaterial({
        color: cfg.glowHex,
        transparent: true,
        opacity: 0.45,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = 1.1;

      group.add(gem, halo);
      scene.add(group);

      return { config: cfg, group, gem, halo, basePos, hoverAmount: 0 };
    });

    const raycaster = new THREE.Raycaster();
    const ndcVec = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndcVec.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndcVec, camera);
      const hits = raycaster.intersectObjects(slots.map((s) => s.gem));
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.stoneId as string;
        const found = stones.find((s) => s.id === hitId);
        if (found) activateStone(found);
      }
    };

    renderer.domElement.addEventListener("click", handleClick);

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 360;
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

      // Raycast hover over 3D gems
      let rayHovered: string | null = null;
      if (pointerRef.current.active) {
        ndcVec.set(pointerRef.current.ndcX, pointerRef.current.ndcY);
        raycaster.setFromCamera(ndcVec, camera);
        const hits = raycaster.intersectObjects(slots.map((s) => s.gem));
        if (hits.length > 0) {
          rayHovered = hits[0].object.userData.stoneId as string;
        }
      }

      const activeHover = rayHovered || hoveredRef.current;
      const converged = unlockedRef.current.length === stones.length;

      slots.forEach((slot, idx) => {
        const unlocked = unlockedRef.current.includes(slot.config.id);
        const isHov = activeHover === slot.config.id;
        slot.hoverAmount += ((isHov ? 1 : 0) - slot.hoverAmount) * 0.14;

        // Float or orbit gently when all 6 stones converge
        if (converged) {
          const orbitAngle = t * 0.65 + (idx / stones.length) * Math.PI * 2;
          slot.group.position.set(
            Math.cos(orbitAngle) * 1.45,
            Math.sin(orbitAngle) * 0.72 + Math.sin(t * 2 + idx) * 0.08,
            Math.sin(orbitAngle * 2) * 0.25
          );
        } else {
          slot.group.position.set(
            slot.basePos.x,
            slot.basePos.y + Math.sin(t * 1.6 + idx) * 0.11,
            slot.basePos.z + slot.hoverAmount * 0.35
          );
        }

        slot.gem.rotation.y = t * (0.9 + slot.hoverAmount * 1.6) + idx;
        slot.gem.rotation.x = Math.sin(t * 0.8 + idx) * 0.3;
        slot.halo.rotation.z = t * (unlocked ? 1.4 : 0.45);

        const scale = 1 + (unlocked ? 0.16 : 0) + slot.hoverAmount * 0.24;
        slot.group.scale.setScalar(scale);

        const mat = slot.gem.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = unlocked ? 1.15 : 0.38 + slot.hoverAmount * 0.75;

        const hMat = slot.halo.material as THREE.MeshBasicMaterial;
        hMat.opacity = unlocked ? 0.88 : 0.3 + slot.hoverAmount * 0.45;

        if (burstQueueRef.current === slot.config.id) {
          particleSystem.emit(slot.group.position, 18, true);
          burstQueueRef.current = null;
        } else if ((unlocked || isHov) && Math.random() < 0.09) {
          particleSystem.emit(slot.group.position, 1, unlocked);
        }
      });

      particleSystem.update(dt);
      pipeline.render(dt);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("click", handleClick);
      gemGeo.dispose();
      haloGeo.dispose();
      slots.forEach((s) => {
        (s.gem.material as THREE.Material).dispose();
        (s.halo.material as THREE.Material).dispose();
      });
      particleSystem.dispose();
      pipeline.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglOk]);

  const activeStone = stones.find((s) => s.id === selectedStoneId) || stones[0];

  return (
    <div className="rounded-3xl bg-[#04030c] border border-amber-200/25 shadow-[0_24px_80px_rgba(253,224,148,0.14)] overflow-hidden text-zinc-100 font-mono">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-zinc-950 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Gem className="w-4 h-4 text-amber-200" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            Six Memory Stones
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-amber-200/15 border border-amber-200/40 px-3 py-1 text-[11px] text-amber-200 tabular-nums">
            Activated: {unlockedIds.length} / {stones.length}
          </span>
          <button
            type="button"
            onClick={() => {
              setUnlockedIds([]);
              setConvergencePlayed(false);
            }}
            className="inline-flex items-center gap-1 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-3 py-1 text-[11px] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Stones</span>
          </button>
        </div>
      </div>

      {/* 3D Interactive Floating Gemstone Constellation */}
      {webglOk && (
        <div className="relative w-full h-[300px] sm:h-[360px]">
          <div
            ref={mountRef}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current = {
                ndcX: ((e.clientX - rect.left) / rect.width) * 2 - 1,
                ndcY: -((e.clientY - rect.top) / rect.height) * 2 + 1,
                active: true,
              };
            }}
            onPointerLeave={() => {
              pointerRef.current.active = false;
            }}
            className="w-full h-full cursor-pointer touch-none"
          />
          <div className="pointer-events-none absolute bottom-2 left-3 rounded-full bg-black/70 border border-white/15 px-3 py-1 text-[10px] text-zinc-300">
            Click any 3D stone or stone card below to awaken its story
          </div>
        </div>
      )}

      {/* Tactile Six Stone Dock (Accessible & Mobile-Friendly) */}
      <div className="px-4 py-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 bg-zinc-950/90 border-t border-b border-zinc-800/80">
        {stones.map((stone) => {
          const isUnlocked = unlockedIds.includes(stone.id);
          const isSelected = selectedStoneId === stone.id;
          return (
            <button
              key={stone.id}
              type="button"
              onMouseEnter={() => setHoveredStoneId(stone.id)}
              onMouseLeave={() => setHoveredStoneId(null)}
              onClick={() => activateStone(stone)}
              className={`rounded-xl p-3 text-left border transition-all cursor-pointer ${
                isSelected
                  ? "bg-white/10 border-amber-200 shadow-lg"
                  : isUnlocked
                  ? "bg-zinc-900/90 border-white/25"
                  : "bg-zinc-950 border-zinc-800 hover:border-white/30"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{
                    backgroundColor: stone.colorHex,
                    boxShadow: isUnlocked ? `0 0 12px ${stone.glowHex}` : "none",
                  }}
                />
                <span className="text-[10px] text-zinc-400">
                  {isUnlocked ? "AWAKENED" : "TAP"}
                </span>
              </div>
              <p className="text-xs font-bold text-white">{stone.name}</p>
              <p className="text-[10px] text-zinc-400 truncate">{stone.aspect}</p>
            </button>
          );
        })}
      </div>

      {/* Selected Stone Reveal Panel */}
      <div className="p-5 sm:p-8 bg-[#060512]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStone.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35 }}
            className="max-w-3xl mx-auto rounded-2xl border border-white/15 bg-zinc-950/85 p-5 sm:p-6 space-y-4"
            style={{ boxShadow: `0 0 40px ${activeStone.colorHex}22` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                style={{
                  backgroundColor: `${activeStone.colorHex}25`,
                  color: activeStone.glowHex,
                  border: `1px solid ${activeStone.colorHex}66`,
                }}
              >
                <Gem className="w-3 h-3" />
                <span>{activeStone.name} Stone · {activeStone.aspect}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {activeStone.photoUrl && (
                <div className="md:col-span-5 relative aspect-[4/4.2] rounded-xl overflow-hidden border border-white/20">
                  <Image
                    src={activeStone.photoUrl}
                    alt={activeStone.headline}
                    fill
                    sizes="(max-width: 768px) 85vw, 280px"
                    className="object-cover object-top"
                  />
                </div>
              )}

              <div className={`${activeStone.photoUrl ? "md:col-span-7" : "md:col-span-12"} space-y-3`}>
                <h3 className="font-serif text-2xl font-bold text-white">
                  {activeStone.headline}
                </h3>
                <p className="font-sans text-sm sm:text-base text-zinc-200 leading-relaxed">
                  {activeStone.message}
                </p>

                {activeStone.id === "magic" && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMagicPulse((p) => p + 1);
                        burstQueueRef.current = "magic";
                        confetti({
                          particleCount: 45,
                          spread: 60,
                          origin: { y: 0.7 },
                          colors: ["#34d399", "#6ee7b7", "#fde68a", "#f9a8d4"],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-300/20 hover:bg-emerald-300/30 border border-emerald-300/50 text-emerald-200 px-4 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Release Magic Sparkles {magicPulse > 0 ? `(${magicPulse})` : ""}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Grand 6/6 Convergence Sequence */}
        {allActivated && convergencePlayed && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-3xl mx-auto mt-6 rounded-2xl bg-gradient-to-r from-rose-500/20 via-violet-500/20 to-amber-300/20 border border-amber-200/50 p-6 text-center space-y-3"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-200 text-slate-950 px-4 py-1 text-[11px] font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>All Six Memory Stones Converged</span>
            </div>
            <p className="font-serif text-lg sm:text-xl text-amber-50 leading-relaxed">
              {beyondRealityConfig.stonesConvergenceMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                confetti({
                  particleCount: 90,
                  spread: 85,
                  origin: { y: 0.6 },
                });
              }}
              className="rounded-full bg-amber-200 text-slate-950 hover:bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Replay Convergence Sparkle
            </button>
          </motion.div>
        )}
      </div>

      {showNextButton && onNextPhase && (
        <div className="px-4 py-3 bg-black border-t border-zinc-900 flex justify-end">
          <button
            type="button"
            onClick={onNextPhase}
            className="rounded-full bg-amber-300 text-slate-950 hover:bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
          >
            Enter Avengers AR Studio →
          </button>
        </div>
      )}
    </div>
  );
}
