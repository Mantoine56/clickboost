import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import type { Factory } from "./scene";
import { applyCamera, type CameraState } from "./camera";

type Frame = CameraState & {
  angle: number;
  light: { bg: string; key: number; edge: number; intensity: number };
};
type Asset = { model: string; decoder: string };

function disposeModel(group: THREE.Object3D) {
  group.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) value.dispose();
      material.dispose();
    }
  });
}

export const product: Factory<Asset, Frame, { wide: boolean }, Frame, Blob | null> = async (canvas, gl, asset, signal) => {
  const draco = new DRACOLoader().setDecoderPath(asset.decoder).setWorkerLimit(2);
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const { scene: model } = await loader.loadAsync(asset.model).finally(() => draco.dispose());
  if (signal.aborted) {
    disposeModel(model);
    signal.throwIfAborted();
  }
  const box = new THREE.Box3().setFromObject(model);
  const radius = box.getBoundingSphere(new THREE.Sphere()).radius;
  const size = box.getSize(new THREE.Vector3());
  const wide = size.x > size.y * 1.42;
  model.position.sub(box.getCenter(new THREE.Vector3()));
  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .82;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32,1,.05,80);
  const environment = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  const reflection = generator.fromScene(environment,.034);
  environment.dispose();
  generator.dispose();
  scene.environment = reflection.texture;
  const sun = new THREE.DirectionalLight(0xffffff,2.6);
  const rim = new THREE.DirectionalLight(0xffffff,2.1);
  sun.position.set(-3,4,5);
  rim.position.set(4,2,-2);
  const pivot = new THREE.Group();
  scene.add(sun,rim,pivot);
  pivot.add(model);
  pivot.scale.setScalar(1.23 / radius);
  let w = 0, h = 0, scale = 0;
  function draw(state: Frame) {
    const { width, height, ratio, angle, light } = state;
    if (w !== width || h !== height || scale !== ratio) {
      renderer.setDrawingBufferSize(width, height, ratio);
      w = width;
      h = height;
      scale = ratio;
    }
    applyCamera(camera, state);
    pivot.rotation.y = angle;
    sun.color.set(light.key);
    rim.color.set(light.edge);
    scene.environmentIntensity = light.intensity;
    renderer.setClearColor(light.bg, 1);
    renderer.render(scene, camera);
  }
  return {
    info: { wide },
    draw,
    async query(frame) {
      // Render the requested pose again before WebGL clears the drawing
      // buffer or the worker hands off its bitmap to the display canvas.
      draw(frame);
      try {
        if ("convertToBlob" in canvas) return await canvas.convertToBlob({ type: "image/png" });
        return await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      } catch {
        return null;
      }
    },
    dispose() {
      disposeModel(pivot);
      reflection.dispose();
      renderer.dispose();
    },
  };
};
