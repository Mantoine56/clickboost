import { clamp, preset, views, type View, type Wheels, type Pose } from "./camera";

export const minZoom = 0.78;
export const maxZoom = 3.65;
export const panLimit = (zoom: number) => Math.max(0, zoom - 1) * 0.47;
export const paintNames = {
  silver: "Dolomite Silver",
  blue: "Gentian Blue",
  chalk: "Chalk",
  red: "Carmine Red",
} as const;
export type Paint = keyof typeof paintNames;
export type Settings = { wheels: Wheels; view: View | null; dusk: boolean; pose?: Pose; paint?: Paint };

const degrees = 180 / Math.PI;
export function readSettings(search: string): Settings {
  const params = new URLSearchParams(search);
  const requested = params.get("paint");
  const paint = (Object.keys(paintNames) as Paint[]).find(key => key === requested) ?? "silver";
  const wheels = params.get("wheels") === "winter" ? "winter" : "summer";
  const dusk = params.get("light") === "dusk";
  const view = (Object.keys(views) as View[]).find(key => key === params.get("view")) ?? "overview";
  const pose = preset(view, +dusk);
  function number(key: string, min: number, max: number) {
    const raw = params.get(key);
    if (!raw || !/^-?\d{1,3}(\.\d{1,5})?$/.test(raw)) return;
    const n = Number(raw);
    return n >= min && n <= max ? n : undefined;
  }
  const yaw = number("yaw", 0, 360), pitch = number("pitch", 0, 90);
  const custom = yaw !== undefined && pitch !== undefined;
  if (custom) {
    pose.yaw = yaw / degrees;
    pose.pitch = clamp(pitch / degrees, 0.012, 1.545);
    pose.detail = number("detail", 0, 1) ?? 0;
  }
  pose.zoom = number("zoom", minZoom, maxZoom) ?? 1;
  const limit = pose.zoom > 1 ? panLimit(pose.zoom) + 0.00001 : 0;
  pose.panX = number("x", -limit, limit) ?? 0;
  pose.panY = number("y", -limit, limit) ?? 0;
  return { wheels, dusk, view: custom ? null : view, pose, ...(requested !== null && { paint }) };
}

// Build a fresh, same-origin link. The incoming URL might carry a referral
// or private fragment. Only recognized showroom settings belong in a copy.
export function viewUrl(origin: string, { wheels, view, dusk, pose, paint }: Settings) {
  const url = new URL("/lab/taycan", origin);
  const params = url.searchParams;
  if (wheels === "winter") params.set("wheels", wheels);
  if (dusk) params.set("light", "dusk");
  if (view && view !== "overview") params.set("view", view);
  if (paint && paint !== "silver") params.set("paint", paint);
  const value = (n: number) => Number(n.toFixed(5)).toString();
  if (pose) {
    if (!view) {
      const bearing = value(((pose.yaw * degrees) % 360 + 360) % 360);
      params.set("yaw", bearing === "360" ? "0" : bearing);
      params.set("pitch", value(pose.pitch * degrees));
      const detail = value(pose.detail);
      if (detail !== "0") params.set("detail", detail);
    }
    // A pinch can finish a fraction of a pixel from the default framing.
    // Omit rounded defaults so re-copying a link produces the same URL.
    const zoom = value(pose.zoom), x = value(pose.panX), y = value(pose.panY);
    if (zoom !== "1") {
      params.set("zoom", zoom);
      if (x !== "0") params.set("x", x);
      if (y !== "0") params.set("y", y);
    }
  }
  return url.href;
}
