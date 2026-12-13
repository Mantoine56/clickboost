import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { compose, type Pose, type Wheels } from "./camera";
import { dress } from "./finish";
import type { Paint } from "./share";
import { createStage } from "./stage";

export type Frame = {
  width: number; height: number; ratio: number;
  pose: Pose; wheels: Wheels;
  paint: Paint;
  transition?: { from: Paint; progress: number };
  quality: "still" | "full" | "light" | "fast";
};

function release(model: THREE.Object3D) {
  const geometry = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  model.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      geometry.add(node.geometry);
      for (const m of Array.isArray(node.material) ? node.material : [node.material]) materials.add(m);
    }
  });
  geometry.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}

async function load(path: string, signal: AbortSignal) {
  async function asset(file: string) {
    const response = await fetch(path + file, { signal });
    if (!response.ok) throw new Error("Unavailable asset");
    return response;
  }
  const [model, shadow, relief] = await Promise.all([
    asset("taycan.glb").then((r) => r.arrayBuffer()),
    asset("contact.webp").then((r) => r.blob()),
    asset("rubber.webp").then((r) => r.blob()),
  ]);
  signal.throwIfAborted();
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const { scenes } = await loader.parseAsync(model, path);
  const group = new THREE.Group();
  group.add(...scenes);
  async function texture(data: Blob) {
    signal.throwIfAborted();
    const bitmap = await createImageBitmap(data, { imageOrientation: "flipY" });
    const map = new THREE.Texture(bitmap);
    map.flipY = false;
    map.needsUpdate = true;
    map.addEventListener("dispose", () => bitmap.close());
    return map;
  }
  let contact: THREE.Texture | undefined;
  try {
    contact = await texture(shadow);
    const sidewall = await texture(relief);
    return { model: group, moving: scenes[1], reflection: scenes[2], contact, sidewall };
  } catch (error) {
    contact?.dispose();
    release(group);
    throw error;
  }
}

// Both paths use the same camera, material library and reflection pass.
export async function painter(
  canvas: HTMLCanvasElement | OffscreenCanvas, gl: WebGL2RenderingContext,
  origin: string, signal: AbortSignal,
) {
  const { model, moving, reflection, contact, sidewall } = await load(origin + "/lab/taycan/", signal);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(22, 1, 0.15, 32);
  const twilight = { value: 0 };
  const parts = model.children.flatMap(s => s.children);
  const fittings = parts.filter(o => /summer|winter|brakes/.test(o.name)).map(o => ({
    object: o,
    wheels: o.name.includes("summer") ? "summer" : o.name.includes("winter") ? "winter" : null,
    side: o.name.includes("Tyre") ? 0 : (o.position.z < 0 ? -1 : 1),
  }));
  let renderer: THREE.WebGLRenderer | undefined;
  let stage: ReturnType<typeof createStage> | undefined;
  let applyPaint: ReturnType<typeof dress>;
  let badShader = false;
  function dispose() {
    stage?.dispose();
    contact.dispose();
    sidewall.dispose();
    release(model);
    renderer?.dispose();
  }
  try {
    signal.throwIfAborted();
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
    renderer.debug.onShaderError = () => { badShader = true; };
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    applyPaint = dress(model, twilight, sidewall);
    // Both lighter scenes reuse the body, paint and wheel positions.
    // Select a surface per camera without mutating visibility mid-render.
    moving?.traverse(node => node.layers.set(1));
    reflection?.traverse(node => node.layers.set(2));
    scene.add(model);
    stage = createStage(scene, camera, renderer, contact, twilight);
  } catch (error) {
    dispose();
    throw error;
  }
  let w = 0, h = 0, cameraSide = 0, selected: Wheels | undefined;
  function draw({ width, height, ratio, wheels, paint, transition, pose, quality }: Frame) {
    const targetW = Math.round(width * ratio), targetH = Math.round(height * ratio);
    if (w !== targetW || h !== targetH) {
      w = targetW;
      h = targetH;
      renderer!.setSize(w, h, false);
    }
    const quick = quality === "fast" || quality === "light";
    camera.layers.set(moving && quick ? 1 : 0);
    compose(camera, pose, width / height);
    // During an orbit the far rims and brakes are hidden by the body.
    // Keep the far tyres and restore both assemblies near either end.
    const side = quick && Math.abs(camera.position.z) > 1.5 ? Math.sign(camera.position.z) : 0;
    if (selected !== wheels || cameraSide !== side) {
      for (const part of fittings) {
        const hidden = part.side !== 0 && part.side === -side;
        part.object.visible = !hidden && (!part.wheels || part.wheels === wheels);
      }
      selected = wheels;
      cameraSide = side;
    }
    twilight.value = pose.dusk;
    applyPaint(paint, transition?.from, transition?.progress);
    stage!.draw(quick && reflection ? 2 : moving ? 1 : 0);
    if (badShader || gl.isContextLost()) throw new Error("WebGL unavailable");
  }
  async function photo(frame: Frame): Promise<Blob | null> {
    // Keep exactly the current framing. Cap the still on small GPUs and
    // restore the live buffer before the next animation frame can run.
    const edge = Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), 2560);
    const ratio = Math.min(edge / Math.max(frame.width, frame.height),
      Math.sqrt(3_750_000 / (frame.width * frame.height)));
    try {
      draw({ ...frame, ratio });
      if ("convertToBlob" in canvas) return canvas.convertToBlob().catch(() => null);
      return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
    } catch {
      return null;
    } finally {
      draw(frame);
    }
  }
  return { info: undefined, draw, dispose, query: photo };
}
