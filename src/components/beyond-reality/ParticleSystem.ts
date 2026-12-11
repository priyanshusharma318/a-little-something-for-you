import * as THREE from "three";

interface FloatingParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  color: THREE.Color;
}

/**
 * GPU Points particle system emitting golden sparkles, blush-pink embers,
 * and electric-sky trails around glowing flowers & cursor paths.
 */
export class BloomParticleSystem {
  public readonly points: THREE.Points;
  private readonly maxParticles = 240;
  private readonly geometry: THREE.BufferGeometry;
  private readonly material: THREE.PointsMaterial;
  private readonly positions: Float32Array;
  private readonly colors: Float32Array;
  private readonly pool: FloatingParticle[] = [];

  constructor() {
    this.positions = new Float32Array(this.maxParticles * 3);
    this.colors = new Float32Array(this.maxParticles * 3);

    for (let i = 0; i < this.maxParticles; i++) {
      this.pool.push({
        pos: new THREE.Vector3(0, -99, 0),
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        color: new THREE.Color("#fb7185"),
      });
      this.positions[i * 3 + 1] = -99;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute("color", new THREE.BufferAttribute(this.colors, 3));

    this.material = new THREE.PointsMaterial({
      size: 0.068,
      vertexColors: true,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.points = new THREE.Points(this.geometry, this.material);
  }

  public emit(origin: THREE.Vector3, count = 2, goldenBurst = false) {
    let spawned = 0;
    const palette = goldenBurst
      ? ["#fde68a", "#fbbf24", "#fda4af", "#f472b6"]
      : ["#fb7185", "#f9a8d4", "#fde68a", "#7dd3fc"];

    for (let i = 0; i < this.maxParticles && spawned < count; i++) {
      const p = this.pool[i];
      if (p.life <= 0) {
        p.pos.copy(origin).add(
          new THREE.Vector3(
            (Math.random() - 0.5) * 0.28,
            (Math.random() - 0.5) * 0.28,
            (Math.random() - 0.5) * 0.16
          )
        );
        p.vel.set(
          (Math.random() - 0.5) * 0.022,
          0.008 + Math.random() * 0.02,
          (Math.random() - 0.5) * 0.014
        );
        p.maxLife = 1.3 + Math.random() * 1.4;
        p.life = p.maxLife;
        p.color.set(palette[Math.floor(Math.random() * palette.length)]);
        spawned += 1;
      }
    }
  }

  public update(dt: number) {
    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.pool[i];
      if (p.life > 0) {
        p.life -= dt;
        p.pos.add(p.vel);
        p.vel.x += Math.sin(p.pos.y * 5.2) * 0.0005;

        const fade = Math.max(0, p.life / p.maxLife);
        this.positions[i * 3] = p.pos.x;
        this.positions[i * 3 + 1] = p.pos.y;
        this.positions[i * 3 + 2] = p.pos.z;

        // Slight HDR boost (> 1.0) so UnrealBloomPass softens sparkles naturally
        this.colors[i * 3] = p.color.r * fade * 1.25;
        this.colors[i * 3 + 1] = p.color.g * fade * 1.25;
        this.colors[i * 3 + 2] = p.color.b * fade * 1.25;
      } else {
        this.positions[i * 3 + 1] = -99;
      }
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
  }

  public dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
