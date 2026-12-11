"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { beyondRealityConfig } from "@/config/beyondRealityConfig";
import { isWebGLAvailable } from "@/lib/webgl";
import { TrackedFaceState } from "./FaceTracker";
import { TrackedHandState } from "./HandTracker";
import {
  createHelmetOverlayRig,
  HelmetOverlayRig,
  loadHelmetOverlayRig,
} from "./HelmetOverlay3D";
import {
  createGauntletOverlayRig,
  GauntletOverlayRig,
  loadGauntletOverlayRig,
} from "./GauntletOverlay3D";
import { BloomParticleSystem } from "./ParticleSystem";

export type AvengersStudioMode = "ironman" | "gauntlet" | "full";

interface AvengersARCanvasProps {
  mode: AvengersStudioMode;
  face: TrackedFaceState | null;
  hands: TrackedHandState[];
  active: boolean;
  showHelmet: boolean;
  showGauntlets: boolean;
  videoAspect?: number;
  showDebug?: boolean;
  snapTriggerTimestamp: number;
  repulsorBlastTimestamp: number;
  previewFallbackMode?: boolean;
  onWebGLCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
  onModelSourceChange?: (source: "loading" | "glb" | "fallback") => void;
}

/**
 * Exact inverse of CSS `<video className="object-cover">` + PerspectiveCamera frustum at z = 0.
 * Maps normalized video landmark [0..1] to accurate Three.js world space regardless of
 * container aspect ratio (desktop 16:9 or portrait mobile).
 */
export function objectCoverNormalizedToWorld(
  nx: number,
  ny: number,
  camera: THREE.PerspectiveCamera,
  videoAspect: number
): THREE.Vector3 {
  const containerAspect = camera.aspect || 16 / 9;
  let sx = nx;
  let sy = ny;

  if (videoAspect > containerAspect) {
    sx = 0.5 + (nx - 0.5) * (videoAspect / containerAspect);
  } else if (videoAspect < containerAspect) {
    sy = 0.5 + (ny - 0.5) * (containerAspect / videoAspect);
  }

  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
  const halfW = halfH * containerAspect;

  return new THREE.Vector3((sx - 0.5) * 2 * halfW, (0.5 - sy) * 2 * halfH, 0);
}

/**
 * Computes world-space half-width span seen by the camera for true distance scaling.
 */
function getVisibleVideoWidthWorld(
  camera: THREE.PerspectiveCamera,
  videoAspect: number
): number {
  const containerAspect = camera.aspect || 16 / 9;
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
  const halfW = halfH * containerAspect;
  if (videoAspect > containerAspect) {
    return 2 * halfH * videoAspect;
  }
  return 2 * halfW;
}

const IS_DEV = process.env.NODE_ENV === "development";

/**
 * Real-time Three.js AR overlay loading GLB models for Iron Man Helmet & Infinity Gauntlets,
 * with exact upright landmark transforms, simultaneous face + dual-hand tracking,
 * Repulsor energy blast, Infinity Snap cosmic shockwave, and dev-only 3D debug helpers.
 */
export function AvengersARCanvas({
  mode,
  face,
  hands,
  active,
  showHelmet,
  showGauntlets,
  videoAspect = 16 / 9,
  showDebug = false,
  snapTriggerTimestamp,
  repulsorBlastTimestamp,
  previewFallbackMode = false,
  onWebGLCanvasReady,
  onModelSourceChange,
}: AvengersARCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<AvengersStudioMode>(mode);
  const faceRef = useRef<TrackedFaceState | null>(face);
  const handsRef = useRef<TrackedHandState[]>(hands);
  const activeRef = useRef(active);
  const showHelmetRef = useRef(showHelmet);
  const showGauntletsRef = useRef(showGauntlets);
  const aspectRef = useRef(videoAspect);
  const debugRef = useRef(showDebug && IS_DEV);
  const snapTsRef = useRef(snapTriggerTimestamp);
  const repulseTsRef = useRef(repulsorBlastTimestamp);
  const previewRef = useRef(previewFallbackMode);
  const onCanvasReadyRef = useRef(onWebGLCanvasReady);
  const onModelSourceRef = useRef(onModelSourceChange);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    faceRef.current = face;
  }, [face]);
  useEffect(() => {
    handsRef.current = hands;
  }, [hands]);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  useEffect(() => {
    showHelmetRef.current = showHelmet;
  }, [showHelmet]);
  useEffect(() => {
    showGauntletsRef.current = showGauntlets;
  }, [showGauntlets]);
  useEffect(() => {
    aspectRef.current = videoAspect;
  }, [videoAspect]);
  useEffect(() => {
    debugRef.current = showDebug && IS_DEV;
  }, [showDebug]);
  useEffect(() => {
    snapTsRef.current = snapTriggerTimestamp;
  }, [snapTriggerTimestamp]);
  useEffect(() => {
    repulseTsRef.current = repulsorBlastTimestamp;
  }, [repulsorBlastTimestamp]);
  useEffect(() => {
    previewRef.current = previewFallbackMode;
  }, [previewFallbackMode]);
  useEffect(() => {
    onCanvasReadyRef.current = onWebGLCanvasReady;
  }, [onWebGLCanvasReady]);
  useEffect(() => {
    onModelSourceRef.current = onModelSourceChange;
  }, [onModelSourceChange]);

  useEffect(() => {
    if (!isWebGLAvailable()) return;
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const isMobile = window.innerWidth < 640;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    onCanvasReadyRef.current?.(renderer.domElement);

    const hemiLight = new THREE.HemisphereLight(0xfef3c7, 0x1e1b4b, 1.4);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(2.5, 3.2, 4.0);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.55);
    rimLight.position.set(-3.0, 1.0, 2.0);
    const goldFill = new THREE.PointLight(0xfbbf24, 1.65, 12);
    goldFill.position.set(0, -1.5, 2.8);
    scene.add(hemiLight, keyLight, rimLight, goldFill);

    const particleSystem = new BloomParticleSystem();
    scene.add(particleSystem.points);

    let helmetRig: HelmetOverlayRig = createHelmetOverlayRig();
    helmetRig.group.visible = false;
    helmetRig.group.rotation.order = "YXZ";
    scene.add(helmetRig.group);

    let gauntlets: { Left: GauntletOverlayRig; Right: GauntletOverlayRig } = {
      Left: createGauntletOverlayRig("Left"),
      Right: createGauntletOverlayRig("Right"),
    };
    gauntlets.Left.group.visible = false;
    gauntlets.Right.group.visible = false;
    gauntlets.Left.group.rotation.order = "ZXY";
    gauntlets.Right.group.rotation.order = "ZXY";
    scene.add(gauntlets.Left.group, gauntlets.Right.group);

    // Dev-only 3D anchor axes & bounding boxes
    const helmetAxes = new THREE.AxesHelper(0.75);
    helmetAxes.visible = false;
    helmetRig.group.add(helmetAxes);

    const leftAxes = new THREE.AxesHelper(0.65);
    leftAxes.visible = false;
    gauntlets.Left.group.add(leftAxes);

    const rightAxes = new THREE.AxesHelper(0.65);
    rightAxes.visible = false;
    gauntlets.Right.group.add(rightAxes);

    const helmetBox = new THREE.Box3();
    const leftBox = new THREE.Box3();
    const rightBox = new THREE.Box3();
    const helmetBoxHelper = new THREE.Box3Helper(helmetBox, 0x38bdf8);
    const leftBoxHelper = new THREE.Box3Helper(leftBox, 0xfbbf24);
    const rightBoxHelper = new THREE.Box3Helper(rightBox, 0xf472b6);
    helmetBoxHelper.visible = false;
    leftBoxHelper.visible = false;
    rightBoxHelper.visible = false;
    scene.add(helmetBoxHelper, leftBoxHelper, rightBoxHelper);

    onModelSourceRef.current?.("loading");

    Promise.all([
      loadHelmetOverlayRig(beyondRealityConfig.avengersModels.helmetGlb),
      loadGauntletOverlayRig("Left", beyondRealityConfig.avengersModels.gauntletGlb),
      loadGauntletOverlayRig("Right", beyondRealityConfig.avengersModels.gauntletGlb),
    ]).then(([loadedHelmet, loadedLeft, loadedRight]) => {
      if (disposed) {
        loadedHelmet.rig.dispose();
        loadedLeft.rig.dispose();
        loadedRight.rig.dispose();
        return;
      }

      helmetRig.group.remove(helmetAxes);
      scene.remove(helmetRig.group);
      helmetRig.dispose();
      helmetRig = loadedHelmet.rig;
      helmetRig.group.visible = false;
      helmetRig.group.rotation.order = "YXZ";
      helmetRig.group.add(helmetAxes);
      scene.add(helmetRig.group);

      gauntlets.Left.group.remove(leftAxes);
      gauntlets.Right.group.remove(rightAxes);
      scene.remove(gauntlets.Left.group, gauntlets.Right.group);
      gauntlets.Left.dispose();
      gauntlets.Right.dispose();
      gauntlets = { Left: loadedLeft.rig, Right: loadedRight.rig };
      gauntlets.Left.group.visible = false;
      gauntlets.Right.group.visible = false;
      gauntlets.Left.group.rotation.order = "ZXY";
      gauntlets.Right.group.rotation.order = "ZXY";
      gauntlets.Left.group.add(leftAxes);
      gauntlets.Right.group.add(rightAxes);
      scene.add(gauntlets.Left.group, gauntlets.Right.group);

      const allGlb =
        loadedHelmet.source === "glb" &&
        loadedLeft.source === "glb" &&
        loadedRight.source === "glb";
      onModelSourceRef.current?.(allGlb ? "glb" : "fallback");
    });

    let helmetActivatedAt = -1;
    let helmetWasTracked = false;
    const smoothHelmetPos = new THREE.Vector3(0, 0.2, 0);
    let smoothHelmetScale = 1;
    let smoothHelmetPitch = 0;
    let smoothHelmetYaw = 0;
    let smoothHelmetRoll = 0;

    const handSmooth = {
      Left: { active: false, pos: new THREE.Vector3(), scale: 1, rollZ: 0, yawY: 0, repulsor: 0 },
      Right: { active: false, pos: new THREE.Vector3(), scale: 1, rollZ: 0, yawY: 0, repulsor: 0 },
    };

    const shockGeo = new THREE.TorusGeometry(0.85, 0.045, 14, 72);
    const shockMat = new THREE.MeshBasicMaterial({
      color: "#c084fc",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockMesh = new THREE.Mesh(shockGeo, shockMat);
    shockMesh.visible = false;
    scene.add(shockMesh);

    let lastHandledSnapTs = 0;
    let lastHandledRepulseTs = 0;

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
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
      const elapsed = (now - startMs) / 1000;

      const snapElapsed = (now - snapTsRef.current) / 1000;
      let stoneSurge = 0;
      if (snapTsRef.current > 0 && snapElapsed >= 0 && snapElapsed < 1.8) {
        const k = snapElapsed / 1.8;
        stoneSurge = Math.sin(k * Math.PI);
        shockMesh.visible = true;
        shockMesh.scale.setScalar(0.35 + Math.pow(k, 0.68) * 5.8);
        shockMat.opacity = (1 - k) * 0.92;

        if (snapTsRef.current !== lastHandledSnapTs) {
          lastHandledSnapTs = snapTsRef.current;
          for (let i = 0; i < 3; i++) {
            particleSystem.emit(new THREE.Vector3(0, 0, 0.2), 20, true);
          }
        }
      } else {
        shockMesh.visible = false;
      }

      if (repulseTsRef.current > 0 && repulseTsRef.current !== lastHandledRepulseTs) {
        lastHandledRepulseTs = repulseTsRef.current;
        particleSystem.emit(new THREE.Vector3(0, 0, 0.2), 16, false);
      }

      const curMode = modeRef.current;
      const helmetAllowed = showHelmetRef.current && curMode !== "gauntlet";
      const gauntletAllowed = showGauntletsRef.current && curMode !== "ironman";
      const repulsorAllowed = curMode !== "gauntlet";
      const debugOn = debugRef.current;

      // 3D Sandbox Fallback Preview
      if (previewRef.current) {
        helmetRig.group.visible = helmetAllowed;
        helmetRig.group.position.set(0, 0.24, 0.2);
        helmetRig.group.rotation.set(
          pointerRef.current.y * 0.25,
          Math.sin(elapsed * 0.6) * 0.35 + pointerRef.current.x * 0.45,
          0
        );
        helmetRig.group.scale.setScalar(1.05);
        helmetRig.update(elapsed, 1, reducedMotion);

        const showHandSlots = gauntletAllowed || curMode === "ironman";
        gauntlets.Left.group.visible = showHandSlots;
        gauntlets.Right.group.visible = showHandSlots;
        gauntlets.Left.setArmorVisible(gauntletAllowed);
        gauntlets.Right.setArmorVisible(gauntletAllowed);
        gauntlets.Left.setRepulsorSide(false);
        gauntlets.Right.setRepulsorSide(false);

        gauntlets.Left.group.position.set(-1.35, -0.3, 0.15);
        gauntlets.Left.group.rotation.set(0.15, Math.sin(elapsed * 0.8) * 0.25, 0.1);
        gauntlets.Left.group.scale.setScalar(0.88);
        gauntlets.Left.update(elapsed, stoneSurge, repulsorAllowed ? 0.85 : 0, reducedMotion);

        gauntlets.Right.group.position.set(1.35, -0.3, 0.15);
        gauntlets.Right.group.rotation.set(0.15, -Math.sin(elapsed * 0.8) * 0.25, -0.1);
        gauntlets.Right.group.scale.setScalar(0.88);
        gauntlets.Right.update(elapsed, stoneSurge, repulsorAllowed ? 0.85 : 0, reducedMotion);

        helmetAxes.visible = debugOn && helmetAllowed;
        leftAxes.visible = debugOn && showHandSlots;
        rightAxes.visible = debugOn && showHandSlots;
        helmetBoxHelper.visible = debugOn && helmetAllowed;
        leftBoxHelper.visible = debugOn && showHandSlots;
        rightBoxHelper.visible = debugOn && showHandSlots;
        if (debugOn) {
          helmetBox.setFromObject(helmetRig.group);
          leftBox.setFromObject(gauntlets.Left.group);
          rightBox.setFromObject(gauntlets.Right.group);
        }

        particleSystem.update(dt);
        renderer.render(scene, camera);
        return;
      }

      // Live Camera AR Mode
      const isLive = activeRef.current;
      const vidAspect = aspectRef.current || 16 / 9;
      const worldVidW = getVisibleVideoWidthWorld(camera, vidAspect);
      const curFace = isLive && helmetAllowed ? faceRef.current : null;

      if (curFace) {
        if (!helmetWasTracked) {
          helmetWasTracked = true;
          helmetActivatedAt = now;
        }
        const targetPos = objectCoverNormalizedToWorld(
          curFace.centerX,
          curFace.centerY,
          camera,
          vidAspect
        );
        // Scale proportionally to face width inside actual camera frustum
        const targetScale = Math.max(0.45, Math.min(2.1, curFace.faceScale * worldVidW * 0.92));

        if (!helmetRig.group.visible) {
          smoothHelmetPos.copy(targetPos);
          smoothHelmetScale = targetScale;
          smoothHelmetPitch = curFace.pitchAngle;
          smoothHelmetYaw = curFace.yawAngle;
          smoothHelmetRoll = curFace.rollAngle;
        } else {
          smoothHelmetPos.lerp(targetPos, 0.28);
          smoothHelmetScale = THREE.MathUtils.lerp(smoothHelmetScale, targetScale, 0.26);
          smoothHelmetPitch = THREE.MathUtils.lerp(smoothHelmetPitch, curFace.pitchAngle, 0.25);
          smoothHelmetYaw = THREE.MathUtils.lerp(smoothHelmetYaw, curFace.yawAngle, 0.25);
          smoothHelmetRoll = THREE.MathUtils.lerp(smoothHelmetRoll, curFace.rollAngle, 0.25);
        }

        const actProg =
          helmetActivatedAt > 0 ? Math.min(1, (now - helmetActivatedAt) / 850) : 1;

        helmetRig.group.visible = true;
        helmetRig.group.position.copy(smoothHelmetPos);
        helmetRig.group.rotation.set(smoothHelmetPitch, smoothHelmetYaw, smoothHelmetRoll);
        helmetRig.group.scale.setScalar(smoothHelmetScale);
        helmetRig.update(elapsed, actProg, reducedMotion);
      } else {
        helmetWasTracked = false;
        helmetRig.group.visible = false;
      }

      // Hand Tracking (Gauntlets & Open-Palm Repulsor)
      const trackHandsNeeded = isLive && (gauntletAllowed || curMode === "ironman");
      const curHands = trackHandsNeeded ? handsRef.current : [];
      const seen = { Left: false, Right: false };

      for (const h of curHands) {
        const key: "Left" | "Right" = h.handedness;
        if (seen[key]) continue;
        seen[key] = true;

        const rig = gauntlets[key];
        const st = handSmooth[key];

        // Anchor directly to palm center in exact object-cover frustum space
        const targetPos = objectCoverNormalizedToWorld(h.palmX, h.palmY, camera, vidAspect);
        const targetScale = Math.max(0.45, Math.min(2.1, h.palmScale * worldVidW * 0.85));
        const targetRollZ = h.tiltAngle;
        const targetYawY = h.isPalmFacingCamera ? Math.PI : 0;

        if (!st.active) {
          st.active = true;
          st.pos.copy(targetPos);
          st.scale = targetScale;
          st.rollZ = targetRollZ;
          st.yawY = targetYawY;
        } else {
          st.pos.lerp(targetPos, 0.3);
          st.scale = THREE.MathUtils.lerp(st.scale, targetScale, 0.28);
          // Shortest angular delta interpolation for Z roll
          let dRoll = targetRollZ - st.rollZ;
          while (dRoll > Math.PI) dRoll -= Math.PI * 2;
          while (dRoll < -Math.PI) dRoll += Math.PI * 2;
          st.rollZ += dRoll * 0.3;
          st.yawY = THREE.MathUtils.lerp(st.yawY, targetYawY, 0.26);
        }

        const targetRep = repulsorAllowed && h.isPalmForward ? 1 : 0;
        st.repulsor = THREE.MathUtils.lerp(st.repulsor, targetRep, 0.22);

        rig.group.visible = true;
        rig.setArmorVisible(gauntletAllowed);
        rig.setRepulsorSide(h.isPalmFacingCamera);
        rig.group.position.copy(st.pos);
        // ZXY order: align fingers along tiltAngle first, then spin around own Y for palm vs back!
        rig.group.rotation.set(0.08, st.yawY, st.rollZ);
        rig.group.scale.setScalar(st.scale);
        rig.update(elapsed, stoneSurge, st.repulsor, reducedMotion);

        if (repulsorAllowed && h.isPalmForward && Math.random() < 0.45) {
          particleSystem.emit(st.pos, 2, false);
        } else if (stoneSurge > 0.25 && Math.random() < 0.65) {
          particleSystem.emit(st.pos, 3, true);
        }
      }

      (["Left", "Right"] as const).forEach((side) => {
        if (!seen[side]) {
          handSmooth[side].active = false;
          handSmooth[side].repulsor = 0;
          gauntlets[side].group.visible = false;
        }
      });

      // Developer Debug Axes & Bounding Boxes
      helmetAxes.visible = debugOn && helmetRig.group.visible;
      leftAxes.visible = debugOn && gauntlets.Left.group.visible;
      rightAxes.visible = debugOn && gauntlets.Right.group.visible;
      helmetBoxHelper.visible = debugOn && helmetRig.group.visible;
      leftBoxHelper.visible = debugOn && gauntlets.Left.group.visible;
      rightBoxHelper.visible = debugOn && gauntlets.Right.group.visible;
      if (debugOn) {
        if (helmetRig.group.visible) helmetBox.setFromObject(helmetRig.group);
        if (gauntlets.Left.group.visible) leftBox.setFromObject(gauntlets.Left.group);
        if (gauntlets.Right.group.visible) rightBox.setFromObject(gauntlets.Right.group);
      }

      particleSystem.update(dt);
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
      onCanvasReadyRef.current?.(null);
      helmetRig.dispose();
      gauntlets.Left.dispose();
      gauntlets.Right.dispose();
      shockGeo.dispose();
      shockMat.dispose();
      helmetAxes.dispose();
      leftAxes.dispose();
      rightAxes.dispose();
      helmetBoxHelper.dispose();
      leftBoxHelper.dispose();
      rightBoxHelper.dispose();
      particleSystem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
      className={`absolute inset-0 w-full h-full z-10 ${
        previewFallbackMode ? "pointer-events-auto cursor-grab" : "pointer-events-none"
      }`}
    />
  );
}
