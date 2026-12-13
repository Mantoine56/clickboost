import { PerspectiveCamera } from "three";

export type CameraState = {
  width: number; height: number; ratio: number;
  position: [number, number, number];
  rotation: [number, number, number, number];
};

export function cameraState(camera: PerspectiveCamera, width: number, height: number): CameraState {
  return {
    width, height, ratio: Math.min(devicePixelRatio || 1, 2),
    position: camera.position.toArray(),
    rotation: camera.quaternion.toArray(),
  };
}

export function applyCamera(camera: PerspectiveCamera, state: CameraState) {
  camera.position.fromArray(state.position);
  camera.quaternion.fromArray(state.rotation);
  if (camera.aspect !== state.width / state.height) {
    camera.aspect = state.width / state.height;
    camera.updateProjectionMatrix();
  }
}
