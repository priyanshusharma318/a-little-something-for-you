import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export interface BloomSettings {
  enabled: boolean;
  strength: number;
  radius: number;
  threshold: number;
  exposure: number;
}

export interface BloomPipeline {
  composer: EffectComposer;
  bloomPass: UnrealBloomPass;
  render: (dt?: number) => void;
  resize: (width: number, height: number, dpr?: number) => void;
  updateParams: (params: Partial<BloomSettings>) => void;
  dispose: () => void;
}

/**
 * Configures an HDR EffectComposer -> RenderPass -> UnrealBloomPass -> OutputPass
 * pipeline with ACESFilmicToneMapping and sRGB output color space so bloom highlights
 * glow cleanly without washing out or dark-clipping the scene.
 */
export function createBloomPipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  width: number,
  height: number,
  dpr: number,
  initial: BloomSettings
): BloomPipeline {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = initial.exposure;

  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  const safeDpr = Math.max(1, Math.min(2, dpr));

  const renderTarget = new THREE.WebGLRenderTarget(
    Math.round(safeW * safeDpr),
    Math.round(safeH * safeDpr),
    {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      samples: 0,
    }
  );

  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(safeDpr);
  composer.setSize(safeW, safeH);

  const renderPass = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(safeW * safeDpr, safeH * safeDpr),
    initial.strength,
    initial.radius,
    initial.threshold
  );
  bloomPass.enabled = initial.enabled;

  const outputPass = new OutputPass();

  composer.addPass(renderPass);
  composer.addPass(bloomPass);
  composer.addPass(outputPass);

  const resize = (newW: number, newH: number, newDpr = safeDpr) => {
    const w = Math.max(1, Math.round(newW));
    const h = Math.max(1, Math.round(newH));
    const nextDpr = Math.max(1, Math.min(2, newDpr));
    renderer.setPixelRatio(nextDpr);
    renderer.setSize(w, h);
    composer.setPixelRatio(nextDpr);
    composer.setSize(w, h);
    bloomPass.resolution.set(w * nextDpr, h * nextDpr);
  };

  const updateParams = (params: Partial<BloomSettings>) => {
    if (typeof params.enabled === "boolean") bloomPass.enabled = params.enabled;
    if (typeof params.strength === "number") bloomPass.strength = params.strength;
    if (typeof params.radius === "number") bloomPass.radius = params.radius;
    if (typeof params.threshold === "number") bloomPass.threshold = params.threshold;
    if (typeof params.exposure === "number") renderer.toneMappingExposure = params.exposure;
  };

  const render = (dt?: number) => {
    composer.render(dt);
  };

  const dispose = () => {
    composer.dispose();
    renderTarget.dispose();
  };

  return {
    composer,
    bloomPass,
    render,
    resize,
    updateParams,
    dispose,
  };
}
