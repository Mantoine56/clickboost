import type { PerspectiveCamera } from "three";

export const views = {
  overview: { label: "Overview", yaw: 0.81, pitch: 0.143 },
  front: { label: "Front", yaw: 0, pitch: 0.076 },
  profile: { label: "Profile", yaw: Math.PI / 2, pitch: 0.065 },
  rear: { label: "Rear", yaw: 2.57, pitch: 0.151 },
  roof: { label: "Roof", yaw: Math.PI / 2, pitch: 1.37 },
  wheel: { label: "Wheel detail", yaw: 1.27, pitch: 0.084 },
};

export type View = keyof typeof views;
export type Wheels = "summer" | "winter";
export type Pose = {
  yaw: number;
  pitch: number;
  detail: number;
  zoom: number;
  panX: number;
  panY: number;
  dusk: number;
};

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

export function preset(view: View, dusk: number): Pose {
  const { yaw, pitch } = views[view];
  return { yaw, pitch, zoom: 1, panX: 0, panY: 0, detail: view === "wheel" ? 1 : 0, dusk };
}

// A coarse hull of the actual car in metres. Framing this hull avoids jumps
// between landscape and portrait, and keeps an orbit centred in perspective.
const outline = [
  [-2.452, 0.2, 0.14], [-2.44, 0.49, 0.19], [-2.21, 0.47, 0.73], [-2.05, 0.22, 0.86],
  [-1.92, 0.75, 0.87], [-1.45, 0.02, 0.98], [-1.18, 0.9, 0.79], [-0.55, 1, 1.072],
  [-0.25, 1.31, 0.49], [0.31, 1.38, 0.21], [0.3, 1.29, 0.69], [0.86, 1.33, 0.42],
  [1.43, 1.14, 0.54], [1.45, 0.02, 0.97], [1.76, 0.91, 0.82], [2.07, 0.44, 0.91],
  [2.19, 0.86, 0.75], [2.34, 0.89, 0.39], [2.39, 0.26, 0.6], [2.511, 0.49, 0.1],
].flatMap(([x, y, z]) => [[x, y, z], [x, y, -z]]);

export function compose(camera: PerspectiveCamera, pose: Pose, aspect: number) {
  const { yaw, pitch, zoom, panX, panY, detail } = pose;
  const sx = Math.sin(yaw), cx = Math.cos(yaw), sy = Math.sin(pitch), cy = Math.cos(pitch);
  const dx = -cx * cy, dy = sy, dz = sx * cy;
  const distance = 9.2;
  const center = 0.67;
  camera.position.set(distance * dx, center + distance * dy, distance * dz);
  camera.lookAt(0, center, 0);
  let left = Infinity, right = -Infinity, low = Infinity, high = -Infinity;
  for (const [x, height, z] of outline) {
    const y = height - center;
    const scale = distance / (distance - dx * x - dy * y - dz * z);
    const u = (sx * x + cx * z) * scale;
    const v = (cx * sy * x + cy * y - sx * sy * z) * scale;
    left = Math.min(left, u);
    right = Math.max(right, u);
    low = Math.min(low, v);
    high = Math.max(high, v);
  }
  const wide = clamp((aspect - 1) / 0.84, 0, 1);
  const width = Math.max(right - left, 2.86);
  const height = Math.max(high - low, 1.53);
  const span = Math.max(width / (aspect * (0.9 - 0.105 * wide)), height / (0.53 + 0.107 * wide));
  const wheelDepth = distance - (dx * -1.45 + dy * (0.38 - center) + dz * 0.956);
  const wheelU = (sx * -1.45 + cx * 0.956) * distance / wheelDepth;
  const wheelV = (cx * sy * -1.45 + cy * (0.38 - center) - sx * sy * 0.956) * distance / wheelDepth;
  const wheelSpan = Math.max(1.3, 1.47 / aspect);
  // Keep a constant rate of magnification when moving between the
  // whole car and a close-up. Both endpoints keep their exact framing.
  const h = (detail === 1 ? wheelSpan : span * (wheelSpan / span) ** detail) / zoom;
  camera.aspect = aspect;
  camera.fov = Math.atan(h * 0.5 / distance) * 360 / Math.PI;
  camera.updateProjectionMatrix();
  // Offset the film plane, keeping verticals consistent during a pinch.
  camera.projectionMatrix.elements[8] =
    ((left + right) * (1 - detail) + 2 * wheelU * detail) / (h * aspect) - panX * 2;
  camera.projectionMatrix.elements[9] =
    ((low + high) * (1 - detail) + 2 * wheelV * detail) / h - panY * 2;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
