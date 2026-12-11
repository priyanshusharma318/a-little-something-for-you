import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface GauntletOverlayRig {
  group: THREE.Group;
  repulsorGroup: THREE.Group;
  stoneMaterials: THREE.MeshStandardMaterial[];
  setArmorVisible: (visible: boolean) => void;
  setRepulsorSide: (isPalmSide: boolean) => void;
  update: (
    time: number,
    stoneSurge: number,
    repulsorIntensity: number,
    reducedMotion: boolean
  ) => void;
  dispose: () => void;
}

const INFINITY_STONE_SPECS = [
  { name: "MindStone", color: "#fde047", emissive: "#eab308", scale: 0.075, pos: [0, 0.02, 0.14] },
  { name: "PowerStone", color: "#c084fc", emissive: "#9333ea", scale: 0.048, pos: [-0.18, 0.24, 0.13] },
  { name: "SpaceStone", color: "#60a5fa", emissive: "#2563eb", scale: 0.048, pos: [-0.06, 0.27, 0.14] },
  { name: "RealityStone", color: "#f87171", emissive: "#dc2626", scale: 0.048, pos: [0.06, 0.27, 0.14] },
  { name: "SoulStone", color: "#fb923c", emissive: "#ea580c", scale: 0.048, pos: [0.18, 0.24, 0.13] },
  { name: "TimeStone", color: "#4ade80", emissive: "#16a34a", scale: 0.052, pos: [-0.26, -0.02, 0.12] },
] as const;

function attachRepulsorEmitter(parent: THREE.Group) {
  const repulsorGroup = new THREE.Group();
  repulsorGroup.position.set(0, 0.03, 0.22);
  repulsorGroup.visible = false;
  parent.add(repulsorGroup);

  const coreGeo = new THREE.SphereGeometry(0.14, 18, 18);
  const ring1Geo = new THREE.TorusGeometry(0.24, 0.018, 10, 42);
  const ring2Geo = new THREE.TorusGeometry(0.36, 0.012, 10, 48);

  const coreMat = new THREE.MeshBasicMaterial({
    color: "#e0f2fe",
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ring1Mat = new THREE.MeshBasicMaterial({
    color: "#38bdf8",
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const ring2Mat = new THREE.MeshBasicMaterial({
    color: "#bae6fd",
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  const repRing1 = new THREE.Mesh(ring1Geo, ring1Mat);
  const repRing2 = new THREE.Mesh(ring2Geo, ring2Mat);
  repulsorGroup.add(coreMesh, repRing1, repRing2);

  return { repulsorGroup, coreMat, ring1Mat, ring2Mat, repRing1, repRing2 };
}

function finalizeGauntletRig(
  root: THREE.Group,
  armorRoot: THREE.Object3D,
  stoneMaterials: THREE.MeshStandardMaterial[]
): GauntletOverlayRig {
  const { repulsorGroup, coreMat, ring1Mat, ring2Mat, repRing1, repRing2 } =
    attachRepulsorEmitter(root);

  const setArmorVisible = (visible: boolean) => {
    armorRoot.visible = visible;
  };

  const setRepulsorSide = (isPalmSide: boolean) => {
    repulsorGroup.position.z = isPalmSide ? -0.18 : 0.22;
  };

  const update = (
    time: number,
    stoneSurge: number,
    repulsorIntensity: number,
    reducedMotion: boolean
  ) => {
    const pulse = 0.85 + 0.15 * Math.sin(time * 3.4);
    stoneMaterials.forEach((mat, i) => {
      const harmonic = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(time * 3 + i * 0.9);
      mat.emissiveIntensity = (0.95 + stoneSurge * 2.3) * harmonic;
    });

    if (repulsorIntensity > 0.04) {
      repulsorGroup.visible = true;
      const blastScale = 0.85 + repulsorIntensity * 0.55;
      repulsorGroup.scale.setScalar(blastScale * pulse);
      coreMat.opacity = Math.min(1, repulsorIntensity);

      if (!reducedMotion) {
        const wave = (time * 1.8) % 1;
        repRing1.scale.setScalar(0.6 + wave * 1.45);
        ring1Mat.opacity = (1 - wave) * repulsorIntensity;

        const wave2 = (time * 1.8 + 0.5) % 1;
        repRing2.scale.setScalar(0.6 + wave2 * 1.75);
        ring2Mat.opacity = (1 - wave2) * 0.82 * repulsorIntensity;
      } else {
        ring1Mat.opacity = repulsorIntensity * 0.8;
        ring2Mat.opacity = repulsorIntensity * 0.5;
      }
    } else {
      repulsorGroup.visible = false;
    }
  };

  const dispose = () => {
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m?.dispose());
      }
    });
  };

  return {
    group: root,
    repulsorGroup,
    stoneMaterials,
    setArmorVisible,
    setRepulsorSide,
    update,
    dispose,
  };
}

/**
 * Loads the golden Infinity Gauntlet GLB (`/models/infinity-gauntlet.glb`),
 * mirrors thumb alignment per handedness, and attaches an interactive Repulsor emitter.
 */
export async function loadGauntletOverlayRig(
  handedness: "Left" | "Right",
  modelUrl = "/models/infinity-gauntlet.glb"
): Promise<{ rig: GauntletOverlayRig; source: "glb" | "fallback" }> {
  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(modelUrl);
    const root = new THREE.Group();
    const armorGroup = gltf.scene;

    // Mirror X on Right/Left asymmetry (double-sided keeps front faces outward)
    if (handedness === "Left") {
      armorGroup.scale.x = -1;
      armorGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.material && !Array.isArray(obj.material)) {
          obj.material = obj.material.clone();
          obj.material.side = THREE.DoubleSide;
        }
      });
    }

    const stoneMaterials: THREE.MeshStandardMaterial[] = [];
    INFINITY_STONE_SPECS.forEach((spec) => {
      const stoneMesh = armorGroup.getObjectByName(spec.name);
      if (stoneMesh instanceof THREE.Mesh && stoneMesh.material instanceof THREE.MeshStandardMaterial) {
        stoneMesh.material = stoneMesh.material.clone();
        stoneMaterials.push(stoneMesh.material);
      }
    });

    root.add(armorGroup);
    return {
      rig: finalizeGauntletRig(root, armorGroup, stoneMaterials),
      source: "glb",
    };
  } catch {
    return {
      rig: createGauntletOverlayRig(handedness),
      source: "fallback",
    };
  }
}

/**
 * Procedural fallback matching `infinity-gauntlet.glb`.
 */
export function createGauntletOverlayRig(handedness: "Left" | "Right"): GauntletOverlayRig {
  const root = new THREE.Group();
  const armorGroup = new THREE.Group();
  root.add(armorGroup);

  const stoneMaterials: THREE.MeshStandardMaterial[] = [];
  const mirrorSign = handedness === "Right" ? 1 : -1;

  const goldMat = new THREE.MeshStandardMaterial({
    color: "#eab308",
    emissive: "#451a03",
    emissiveIntensity: 0.28,
    metalness: 0.9,
    roughness: 0.24,
  });

  const bronzeTrimMat = new THREE.MeshStandardMaterial({
    color: "#92400e",
    metalness: 0.82,
    roughness: 0.34,
  });

  const bezelMat = new THREE.MeshStandardMaterial({
    color: "#27272a",
    metalness: 0.8,
    roughness: 0.4,
  });

  const cuffMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.29, 0.56, 14), goldMat);
  cuffMesh.scale.set(1.05, 1.0, 0.58);
  cuffMesh.position.set(0, -0.44, 0);

  const cuffTrim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 8, 22), bronzeTrimMat);
  cuffTrim.rotation.x = Math.PI / 2;
  cuffTrim.scale.set(1.05, 0.62, 1.0);
  cuffTrim.position.set(0, -0.18, 0);

  const palmPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.16), goldMat);
  palmPlate.position.set(0, 0.02, 0.02);
  const knuckleRidge = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.19), bronzeTrimMat);
  knuckleRidge.position.set(0, 0.23, 0.03);
  armorGroup.add(cuffMesh, cuffTrim, palmPlate, knuckleRidge);

  const fingerGeo = new THREE.BoxGeometry(0.085, 0.24, 0.1);
  [-0.17, -0.06, 0.06, 0.17].forEach((fx, idx) => {
    const fMesh = new THREE.Mesh(fingerGeo, goldMat);
    fMesh.scale.set(1, idx === 1 || idx === 2 ? 1.12 : 0.94, 1);
    fMesh.position.set(fx, 0.39, 0.02);
    fMesh.rotation.x = 0.1;
    armorGroup.add(fMesh);
  });

  const thumbMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.11), goldMat);
  thumbMesh.position.set(-0.27 * mirrorSign, 0.0, 0.04);
  thumbMesh.rotation.z = 0.55 * mirrorSign;
  armorGroup.add(thumbMesh);

  const stoneGeo = new THREE.OctahedronGeometry(1, 0);
  const socketGeo = new THREE.TorusGeometry(1.15, 0.22, 8, 16);

  INFINITY_STONE_SPECS.forEach((st) => {
    const sMat = new THREE.MeshStandardMaterial({
      color: st.color,
      emissive: st.emissive,
      emissiveIntensity: 0.95,
      roughness: 0.12,
      metalness: 0.15,
      flatShading: true,
    });
    stoneMaterials.push(sMat);

    const gem = new THREE.Mesh(stoneGeo, sMat);
    gem.scale.setScalar(st.scale);
    gem.position.set(st.pos[0] * mirrorSign, st.pos[1], st.pos[2]);

    const bezel = new THREE.Mesh(socketGeo, bezelMat);
    bezel.scale.setScalar(st.scale);
    bezel.position.set(st.pos[0] * mirrorSign, st.pos[1], st.pos[2] - 0.015);

    armorGroup.add(bezel, gem);
  });

  return finalizeGauntletRig(root, armorGroup, stoneMaterials);
}
