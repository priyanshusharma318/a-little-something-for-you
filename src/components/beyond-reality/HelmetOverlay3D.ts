import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface HelmetOverlayRig {
  group: THREE.Group;
  update: (time: number, activationProgress: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => m?.dispose());
    }
  });
}

function bindHelmetRig(
  root: THREE.Group,
  faceplateGroup: THREE.Object3D | null,
  earLeft: THREE.Object3D | null,
  earRight: THREE.Object3D | null,
  eyeMats: THREE.Material[]
): HelmetOverlayRig {
  const update = (time: number, activationProgress: number, reducedMotion: boolean) => {
    const p = Math.max(0, Math.min(1, activationProgress));
    const eased = 1 - Math.pow(1 - p, 3);

    if (!reducedMotion) {
      if (faceplateGroup) {
        faceplateGroup.position.y = (1 - eased) * 0.42;
        faceplateGroup.rotation.x = -(1 - eased) * 0.55;
      }
      if (earLeft) earLeft.position.x = -0.56 - (1 - eased) * 0.12;
      if (earRight) earRight.position.x = 0.56 + (1 - eased) * 0.12;
    } else if (faceplateGroup) {
      faceplateGroup.position.y = 0;
      faceplateGroup.rotation.x = 0;
    }

    const pulse = 0.85 + 0.15 * Math.sin(time * 4.5);
    eyeMats.forEach((m) => {
      if ("emissiveIntensity" in m) {
        (m as THREE.MeshStandardMaterial).emissiveIntensity = 2.4 * p * pulse;
      }
      if ("opacity" in m) {
        m.opacity = p * pulse;
      }
    });
  };

  return {
    group: root,
    update,
    dispose: () => disposeObjectTree(root),
  };
}

/**
 * Loads the sculpted red-and-gold Iron Man-inspired Helmet from GLB (`/models/iron-helmet.glb`),
 * falling back transparently to procedural PBR geometry only if GLB fetch fails.
 */
export async function loadHelmetOverlayRig(
  modelUrl = "/models/iron-helmet.glb"
): Promise<{ rig: HelmetOverlayRig; source: "glb" | "fallback" }> {
  try {
    const loader = new GLTFLoader();
    const gltf = await loader.loadAsync(modelUrl);
    const root = new THREE.Group();
    root.add(gltf.scene);

    const faceplate = gltf.scene.getObjectByName("Faceplate") ?? null;
    const earLeft = gltf.scene.getObjectByName("EarLeft") ?? null;
    const earRight = gltf.scene.getObjectByName("EarRight") ?? null;

    const eyeMats: THREE.Material[] = [];
    ["LeftEyeGlow", "RightEyeGlow"].forEach((name) => {
      const obj = gltf.scene.getObjectByName(name);
      if (obj instanceof THREE.Mesh && obj.material && !Array.isArray(obj.material)) {
        eyeMats.push(obj.material);
      }
    });

    return {
      rig: bindHelmetRig(root, faceplate, earLeft, earRight, eyeMats),
      source: "glb",
    };
  } catch {
    return {
      rig: createHelmetOverlayRig(),
      source: "fallback",
    };
  }
}

/**
 * Procedural PBR fallback matching the exact hierarchy of `iron-helmet.glb`.
 */
export function createHelmetOverlayRig(): HelmetOverlayRig {
  const group = new THREE.Group();

  const redArmorMat = new THREE.MeshStandardMaterial({
    color: "#991b1b",
    emissive: "#2f0505",
    emissiveIntensity: 0.35,
    metalness: 0.86,
    roughness: 0.22,
  });

  const goldArmorMat = new THREE.MeshStandardMaterial({
    color: "#eab308",
    emissive: "#422006",
    emissiveIntensity: 0.25,
    metalness: 0.9,
    roughness: 0.2,
  });

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: "#1e293b",
    metalness: 0.8,
    roughness: 0.35,
  });

  const eyeGlowMat = new THREE.MeshStandardMaterial({
    color: "#bae6fd",
    emissive: "#38bdf8",
    emissiveIntensity: 2.2,
    transparent: true,
    opacity: 0.95,
  });

  const craniumMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.58, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.72),
    redArmorMat
  );
  craniumMesh.scale.set(0.92, 1.06, 0.88);
  craniumMesh.position.set(0, 0.1, -0.12);
  group.add(craniumMesh);

  const crestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.72), redArmorMat);
  crestMesh.position.set(0, 0.57, -0.02);
  const browTrim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, 0.24), redArmorMat);
  browTrim.position.set(0, 0.34, 0.28);
  group.add(crestMesh, browTrim);

  const jawWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.35, 0.48, 20, 1, true, -Math.PI * 0.65, Math.PI * 1.3),
    redArmorMat
  );
  jawWrap.position.set(0, -0.24, -0.02);
  group.add(jawWrap);

  const earGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.14, 18);
  earGeo.rotateZ(Math.PI / 2);
  const earRingGeo = new THREE.TorusGeometry(0.12, 0.022, 8, 20);
  earRingGeo.rotateY(Math.PI / 2);

  const earLeft = new THREE.Group();
  const earRight = new THREE.Group();
  [earLeft, earRight].forEach((pod, idx) => {
    const body = new THREE.Mesh(earGeo, goldArmorMat);
    const cap = new THREE.Mesh(earRingGeo, titaniumMat);
    cap.position.x = idx === 0 ? -0.06 : 0.06;
    pod.add(body, cap);
    pod.position.set(idx === 0 ? -0.56 : 0.56, -0.02, 0.06);
    group.add(pod);
  });

  const faceplateGroup = new THREE.Group();
  group.add(faceplateGroup);

  const foreheadPlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.16), goldArmorMat);
  foreheadPlate.position.set(0, 0.28, 0.44);
  foreheadPlate.rotation.x = -0.18;

  const leftCheek = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.18), goldArmorMat);
  leftCheek.position.set(-0.26, -0.06, 0.41);
  leftCheek.rotation.set(0, -0.34, 0.08);

  const rightCheek = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.18), goldArmorMat);
  rightCheek.position.set(0.26, -0.06, 0.41);
  rightCheek.rotation.set(0, 0.34, -0.08);

  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.2), goldArmorMat);
  noseBridge.position.set(0, 0.04, 0.49);
  noseBridge.rotation.x = 0.08;

  const chinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.18), goldArmorMat);
  chinPlate.position.set(0, -0.34, 0.43);
  chinPlate.rotation.x = 0.2;

  const ventGeo = new THREE.BoxGeometry(0.26, 0.03, 0.04);
  const vent1 = new THREE.Mesh(ventGeo, titaniumMat);
  vent1.position.set(0, -0.25, 0.51);
  const vent2 = new THREE.Mesh(ventGeo, titaniumMat);
  vent2.position.set(0, -0.31, 0.51);

  const socketGeo = new THREE.BoxGeometry(0.24, 0.09, 0.08);
  const eyeSlitGeo = new THREE.BoxGeometry(0.19, 0.046, 0.05);

  const leftSocket = new THREE.Mesh(socketGeo, titaniumMat);
  leftSocket.position.set(-0.18, 0.09, 0.48);
  leftSocket.rotation.set(0, -0.18, -0.14);

  const rightSocket = new THREE.Mesh(socketGeo, titaniumMat);
  rightSocket.position.set(0.18, 0.09, 0.48);
  rightSocket.rotation.set(0, 0.18, 0.14);

  const leftEyeGlow = new THREE.Mesh(eyeSlitGeo, eyeGlowMat);
  leftEyeGlow.position.set(-0.18, 0.09, 0.525);
  leftEyeGlow.rotation.set(0, -0.18, -0.14);

  const rightEyeGlow = new THREE.Mesh(eyeSlitGeo, eyeGlowMat);
  rightEyeGlow.position.set(0.18, 0.09, 0.525);
  rightEyeGlow.rotation.set(0, 0.18, 0.14);

  faceplateGroup.add(
    foreheadPlate,
    leftCheek,
    rightCheek,
    noseBridge,
    chinPlate,
    vent1,
    vent2,
    leftSocket,
    rightSocket,
    leftEyeGlow,
    rightEyeGlow
  );

  return bindHelmetRig(group, faceplateGroup, earLeft, earRight, [eyeGlowMat]);
}
