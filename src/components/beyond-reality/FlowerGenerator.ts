import * as THREE from "three";

export interface TropicalFlowerRig {
  group: THREE.Group;
  petals: THREE.Mesh[];
  stamenGroup: THREE.Group;
  update: (time: number, bloomProgress: number, hoverBoost: number) => void;
  dispose: () => void;
}

/**
 * Generates a curved 3D petal BufferGeometry with glowing luminous edge gradients
 * inspired by exotic lilies and sunlit tropical blossoms.
 */
function createCurvedPetalGeometry(length = 0.65, width = 0.24): THREE.BufferGeometry {
  const segX = 10;
  const segY = 18;
  const geo = new THREE.PlaneGeometry(width, length, segX, segY);
  geo.translate(0, length / 2, 0);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  const baseColor = new THREE.Color("#9f1239"); // rich rose-crimson base
  const midColor = new THREE.Color("#fb7185"); // warm coral-pink body
  const tipColor = new THREE.Color("#fde68a"); // soft golden luminous edge/tip
  const rimHighlight = new THREE.Color("#f9a8d4");
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, y / length));
    const edgeFactor = Math.abs(x) / Math.max(0.001, width * 0.5);

    const taper = Math.sin(Math.pow(t, 0.72) * Math.PI) * 1.15;
    const scaledX = x * Math.max(0.12, taper);

    const cup = scaledX * scaledX * 2.5;
    const arch = Math.pow(t, 1.8) * 0.28 - Math.sin(t * Math.PI) * 0.08;
    const z = cup - arch;

    pos.setXYZ(i, scaledX, y, z);

    if (t < 0.58) {
      temp.lerpColors(baseColor, midColor, t / 0.58);
    } else {
      temp.lerpColors(midColor, tipColor, (t - 0.58) / 0.42);
    }

    // Subtle luminous outline along petal rims
    temp.lerp(rimHighlight, Math.pow(edgeFactor, 2.2) * 0.45);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Procedural 3D luminous tropical flower with translucent petals, glowing edge rim shell,
 * and golden stamen crown. Reacts smoothly to `hoverBoost` (`0..1`).
 */
export function createTropicalFlower(scaleFactor = 1): TropicalFlowerRig {
  const group = new THREE.Group();
  const petals: THREE.Mesh[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const outerGeo = createCurvedPetalGeometry(0.68 * scaleFactor, 0.27 * scaleFactor);
  const innerGeo = createCurvedPetalGeometry(0.52 * scaleFactor, 0.21 * scaleFactor);
  geometries.push(outerGeo, innerGeo);

  const petalMat = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.94,
    roughness: 0.3,
    metalness: 0.04,
    transmission: 0.24,
    emissive: new THREE.Color("#881337"),
    emissiveIntensity: 0.42,
  });

  // Delicate luminous rim wireframe overlay for glowing petal outlines
  const outlineMat = new THREE.MeshBasicMaterial({
    color: "#fda4af",
    transparent: true,
    opacity: 0.24,
    wireframe: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  materials.push(petalMat, outlineMat);

  const outerCount = 5;
  for (let i = 0; i < outerCount; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / outerCount) * Math.PI * 2;
    const mesh = new THREE.Mesh(outerGeo, petalMat);
    const rimMesh = new THREE.Mesh(outerGeo, outlineMat);
    rimMesh.scale.setScalar(1.015);
    mesh.add(rimMesh);
    mesh.userData = { baseAngle: 0.32, openAngle: 1.2, phase: i * 0.7 };
    pivot.add(mesh);
    group.add(pivot);
    petals.push(mesh);
  }

  const innerCount = 4;
  for (let i = 0; i < innerCount; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / innerCount) * Math.PI * 2 + 0.42;
    const mesh = new THREE.Mesh(innerGeo, petalMat);
    const rimMesh = new THREE.Mesh(innerGeo, outlineMat);
    rimMesh.scale.setScalar(1.015);
    mesh.add(rimMesh);
    mesh.userData = { baseAngle: 0.16, openAngle: 0.88, phase: i * 0.9 + 1.2 };
    pivot.add(mesh);
    group.add(pivot);
    petals.push(mesh);
  }

  // Golden luminous stamen center
  const stamenGroup = new THREE.Group();
  const filamentGeo = new THREE.CylinderGeometry(
    0.008 * scaleFactor,
    0.012 * scaleFactor,
    0.3 * scaleFactor,
    6
  );
  filamentGeo.translate(0, 0.15 * scaleFactor, 0);
  const antherGeo = new THREE.SphereGeometry(0.025 * scaleFactor, 8, 8);
  const stamenMat = new THREE.MeshStandardMaterial({
    color: "#fef08a",
    emissive: "#fbbf24",
    emissiveIntensity: 1.25,
  });
  geometries.push(filamentGeo, antherGeo);
  materials.push(stamenMat);

  for (let i = 0; i < 6; i++) {
    const fPivot = new THREE.Group();
    fPivot.rotation.y = (i / 6) * Math.PI * 2;
    fPivot.rotation.z = 0.25;
    const fil = new THREE.Mesh(filamentGeo, stamenMat);
    const tip = new THREE.Mesh(antherGeo, stamenMat);
    tip.position.y = 0.3 * scaleFactor;
    fPivot.add(fil, tip);
    stamenGroup.add(fPivot);
  }
  group.add(stamenGroup);

  const update = (time: number, bloomProgress: number, hoverBoost: number) => {
    const clamped = Math.max(0.05, Math.min(1.2, bloomProgress));
    const sway = Math.sin(time * 2.0) * 0.05;
    const pulse = 0.5 + 0.5 * Math.sin(time * 2.6);

    for (const petal of petals) {
      const { baseAngle, openAngle, phase } = petal.userData as {
        baseAngle: number;
        openAngle: number;
        phase: number;
      };
      const breathe = Math.sin(time * 1.85 + phase) * 0.045;
      petal.rotation.x =
        THREE.MathUtils.lerp(baseAngle, openAngle + hoverBoost * 0.16, clamped) + breathe;
    }

    stamenGroup.scale.setScalar(0.35 + clamped * 0.75 + hoverBoost * 0.15);
    group.rotation.z = sway;

    // Gentle luminous pulse + stronger HDR glow when approached by cursor or twin hands
    petalMat.emissiveIntensity = 0.38 + pulse * 0.14 + hoverBoost * 0.72;
    outlineMat.opacity = 0.2 + pulse * 0.1 + hoverBoost * 0.45;
    stamenMat.emissiveIntensity = 1.1 + hoverBoost * 0.9;
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return { group, petals, stamenGroup, update, dispose };
}
