import { clamp, preset, views, type Pose, type View, type Wheels } from "./camera";
import { openScene } from "../graphics/surface";
import type { Frame } from "./painter";
import { maxZoom, minZoom, panLimit, type Paint, type Settings } from "./share";

type Events = {
  changeView: (view: View | null) => void;
  changeSpin: (spin: boolean) => void;
  bounds: (min: boolean, max: boolean) => void;
  failed: () => void;
  ready: () => void;
};

export type Viewer = {
  select: (view: View) => void;
  setWheels: (wheels: Wheels) => void;
  setPaint: (paint: Paint) => void;
  setDusk: (dusk: boolean) => void;
  zoom: (factor: number) => void;
  orbit: (horizontal: number, vertical?: number) => void;
  spin: (value: boolean) => void;
  position: () => Pose;
  photo: () => Promise<Blob | null>;
  dispose: () => void;
};

const fields: (keyof Pose)[] = ["yaw", "pitch", "detail", "zoom", "panX", "panY", "dusk"];
const twoPi = Math.PI * 2;
type Position = { x: number; y: number };

function gesture(points: Map<number, Position>) {
  const [a, b] = points.values();
  return b ? {
    x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
    distance: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)),
  } : { ...a, distance: 0 };
}

export async function start(
  canvas: HTMLCanvasElement,
  options: Settings, events: Events, signal: AbortSignal,
): Promise<Viewer | null> {
  const current = options.pose ? { ...options.pose } : preset(options.view ?? "overview", +options.dusk);
  const goal = { ...current };
  let wheels = options.wheels;
  let finish = options.paint ?? "silver";
  let repaint: { from: Paint; start: number } | undefined;
  let width = 0, height = 0;
  let quality: Frame["quality"] = "full";
  let slowFrames = 0, quickFrames = 0, pauseUpgrade = 0;
  function snapshot(active: boolean): Frame {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    // Supersample stills. Use a smaller buffer in motion, particularly
    // on large high-density displays.
    const mode = active ? quality : "still";
    const pixels = mode === "still" ? 2_700_000 : mode === "full" ? 900_000 : mode === "light" ? 650_000 : 238_000;
    const ceiling = mode === "still" ? 2.15 : mode === "full" ? 1.65 : mode === "light" ? 1.35 : 1.15;
    const ratio = Math.min(ceiling, Math.max(1.6, devicePixelRatio),
      Math.sqrt(pixels / (width * height)));
    return { width, height, ratio, pose: current, wheels, paint: finish, quality: mode };
  }
  let first = true;
  const surface = await openScene({
    canvas, signal, asset: location.origin,
    context: { alpha: true, antialias: true },
    worker: () => new Worker(new URL("./paint.worker.ts", import.meta.url)),
    local: async () => (await import("./painter")).painter,
    onPaint: (elapsed, frame: Frame) => {
      if (first) {
        first = false;
        // The first frame includes shader compilation. Start conservatively
        // after a slow load, then measure uninterrupted motion itself.
        quality = elapsed > 120 ? "fast" : elapsed > 54 ? "light" : "full";
        events.ready();
      }
      if (frame.quality !== quality) return;
      slowFrames = elapsed > 37 ? slowFrames + 1 : 0;
      quickFrames = elapsed < 19 ? quickFrames + 1 : 0;
      if (pauseUpgrade) pauseUpgrade--;
      if (quality !== "fast" && (slowFrames >= 2 || elapsed > 85)) {
        quality = quality === "light" || elapsed > 85 ? "fast" : "light";
        slowFrames = quickFrames = 0;
        pauseUpgrade = 180;
      } else if (quality !== "full" && !pauseUpgrade && quickFrames >= 5) {
        quality = quality === "fast" ? "light" : "full";
        quickFrames = 0;
      }
    },
    onFailure: events.failed,
  });
  if (!surface) return null;
  if (signal.aborted) {
    surface.dispose();
    return null;
  }
  const { draw: paint, dispose: release, query } = surface;
  function position() {
    spin(false);
    return { ...goal };
  }
  async function photo() {
    if (disposed || !query) return null;
    // Always export the selected finish, even halfway through a paint change.
    return query({ ...snapshot(false), pose: position() });
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const points = new Map<number, Position>();
  const controls = new AbortController();
  const listen = { signal: controls.signal };
  let disposed = false, visible = true, spinning = false, dirty = false;
  let previous = 0, frame = 0, duration = 0;
  let moving = false;
  let transitionStart = 0;
  let transitionFrom = { ...current };
  function ease(milliseconds: number) {
    duration = milliseconds;
    transitionStart = performance.now();
    transitionFrom = { ...current };
  }
  let min = false, max = false;
  const resize = new ResizeObserver(() => {
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) invalidate();
  });
  const intersection = new IntersectionObserver(([entry]) => {
    const resumed = !visible && entry.isIntersecting;
    visible = entry.isIntersecting;
    if (resumed) invalidate();
    else if (!visible) previous = 0;
  });

  function request() {
    if (!disposed && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function invalidate() {
    dirty = true;
    request();
  }
  function draw(now: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const dt = previous ? clamp(now - previous, 1, 165) : 16;
    previous = now;
    if (spinning) goal.yaw += dt * 0.00023;
    // Use a finite transition so the last frame restores full detail
    // promptly. Rebase on the current pose when another input arrives.
    // Coalesced pointer events can have timestamps newer than this frame.
    // Advance by at least one frame so continuous drags still track a finger.
    const elapsed = Math.max(Math.min(dt, 16), now - transitionStart);
    const t = motion.matches || !duration ? 1 : Math.min(1, elapsed / duration);
    const pending = t < 1;
    const blend = 1 - (1 - t) ** 3;
    for (const field of fields) {
      current[field] = pending
        ? transitionFrom[field] + (goal[field] - transitionFrom[field]) * blend
        : goal[field];
    }
    const progress = repaint && !motion.matches ? clamp((now - repaint.start) / 240, 0, 1) : 1;
    if (progress === 1) repaint = undefined;
    const active = pending || spinning || points.size > 0 || !!repaint;
    try {
      if (dirty || active || moving) {
        const frame = snapshot(active);
        if (repaint) frame.transition = { from: repaint.from, progress };
        paint(frame);
      }
      moving = active;
    } catch {
      dispose();
      events.failed();
      return;
    }
    dirty = false;
    if (pending || spinning || repaint) request();
    else previous = 0;
  }
  function setWheels(value: Wheels) {
    wheels = value;
    invalidate();
  }
  function setPaint(value: Paint) {
    if (value === finish) return;
    repaint = { from: finish, start: performance.now() };
    finish = value;
    invalidate();
  }
  function setDusk(dusk: boolean) {
    if (goal.dusk === +dusk) return;
    ease(310);
    goal.dusk = +dusk;
    invalidate();
  }
  function spin(value: boolean) {
    if (spinning === value) return;
    spinning = value;
    events.changeSpin(value);
    ease(value ? 275 : 0);
    if (value) {
      goal.detail = 0;
      goal.zoom = 1;
      goal.panX = goal.panY = 0;
      events.changeView(null);
      updateBounds();
    } else goal.yaw = current.yaw;
    invalidate();
  }
  function select(view: View) {
    spin(false);
    const target = preset(view, goal.dusk);
    // Take the shortest path, even after several uninterrupted revolutions.
    target.yaw += Math.round((current.yaw - target.yaw) / twoPi) * twoPi;
    Object.assign(goal, target);
    ease(fields.some(key => Math.abs(current[key] - goal[key]) > 0.00001) ? 405 : 0);
    updateBounds();
    events.changeView(view);
    invalidate();
  }
  function updateBounds() {
    const atMin = goal.zoom <= minZoom, atMax = goal.zoom >= maxZoom;
    if (atMin !== min || atMax !== max) events.bounds(atMin, atMax);
    min = atMin;
    max = atMax;
  }
  function pan(dx: number, dy: number) {
    const limit = panLimit(goal.zoom);
    goal.panX = clamp(goal.panX + dx, -limit, limit);
    goal.panY = clamp(goal.panY + dy, -limit, limit);
  }
  function zoom(factor: number, x = 0, y = 0) {
    spin(false);
    let requested = goal.zoom * factor;
    if (requested < 1 && goal.detail > 0) {
      // Widen the framing around the wheel before pulling the entire
      // car further away. Keep the free camera shareable mid-transition.
      const release = Math.min(goal.detail, -Math.log(requested) / 1.05);
      goal.detail -= release;
      requested *= Math.exp(release * 1.05);
      events.changeView(null);
    }
    const next = clamp(requested, minZoom, maxZoom);
    const scale = next / goal.zoom;
    goal.zoom = next;
    ease(points.size ? 78 : 195);
    pan((x - goal.panX) * (1 - scale), (y - goal.panY) * (1 - scale));
    updateBounds();
    invalidate();
  }
  function orbit(horizontal: number, vertical = 0) {
    spin(false);
    goal.yaw += horizontal;
    goal.pitch = clamp(goal.pitch + vertical, 0.012, 1.545);
    if (goal.detail) {
      // Stay on the hub during a short drag. Open the frame smoothly
      // as the wheel passes behind the car, including after a pinch.
      const angle = Math.acos(Math.cos(goal.yaw - views.wheel.yaw));
      const travel = Math.max(angle, Math.abs(goal.pitch - views.wheel.pitch) * 1.4);
      const amount = clamp((travel - 0.24) / 0.92, 0, 1);
      goal.detail = Math.min(goal.detail, 1 - amount * amount * (3 - 2 * amount));
    }
    ease(points.size ? 89 : 258);
    events.changeView(null);
    invalidate();
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0 || points.size >= 2) return;
    spin(false);
    canvas.setPointerCapture(event.pointerId);
    points.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }
  function onPointerMove(event: PointerEvent) {
    if (!points.has(event.pointerId)) return;
    const start = gesture(points);
    points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const end = gesture(points);
    const dx = (end.x - start.x) / width, dy = (end.y - start.y) / height;
    if (points.size === 2) {
      const rect = canvas.getBoundingClientRect();
      zoom(end.distance / start.distance,
        (start.x - rect.left) / width - 0.5, 0.5 - (start.y - rect.top) / height);
      pan(dx, -dy);
    } else if (event.shiftKey && goal.zoom > 1) {
      ease(72);
      pan(dx, -dy);
      invalidate();
    } else if (dx || dy) {
      orbit(-dx * 4.7, dy * 1.55);
    }
  }
  function releasePointer(event: PointerEvent) {
    if (!points.delete(event.pointerId)) return;
    invalidate();
  }
  const showroom = canvas.closest("section");
  function onWheel(event: WheelEvent) {
    // Scrolling past a large canvas should still move the page. Wheel
    // zoom starts after focus, a drag, or entering the expanded viewer.
    // Trackpad pinch gestures arrive as Ctrl-wheel in most browsers.
    if (!event.ctrlKey && !showroom?.matches(":focus-within, :fullscreen, [data-window]")) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1;
    const delta = clamp(event.deltaY * unit, -240, 240);
    if (!delta || (max && delta < 0) || (min && delta > 0)) return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    zoom(Math.exp(-delta * (event.ctrlKey ? 0.009 : 0.0018)),
      (event.clientX - rect.left) / width - 0.5, 0.5 - (event.clientY - rect.top) / height);
  }
  function onKey(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.shiftKey && goal.zoom > 1 && event.key.startsWith("Arrow")) {
      const step = 0.06;
      const x = event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0;
      const y = event.key === "ArrowUp" ? step : event.key === "ArrowDown" ? -step : 0;
      pan(x, y);
      ease(146);
      invalidate();
      event.preventDefault();
      return;
    }
    switch (event.key) {
      case "ArrowLeft": orbit(-Math.PI / 10); break;
      case "ArrowRight": orbit(Math.PI / 10); break;
      case "ArrowUp": orbit(0, 0.14); break;
      case "ArrowDown": orbit(0, -0.14); break;
      case "+":
      case "=": zoom(1.22); break;
      case "-": zoom(1 / 1.22); break;
      case "Home": select("overview"); break;
      case " ": if (!event.repeat) spin(!spinning); break;
      default: return;
    }
    event.preventDefault();
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    controls.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersection.disconnect();
    release();
  }
  canvas.addEventListener("pointerdown", onPointerDown, listen);
  canvas.addEventListener("pointermove", onPointerMove, listen);
  canvas.addEventListener("pointerup", releasePointer, listen);
  canvas.addEventListener("pointercancel", releasePointer, listen);
  canvas.addEventListener("lostpointercapture", releasePointer, listen);
  canvas.addEventListener("wheel", onWheel, { ...listen, passive: false });
  canvas.addEventListener("keydown", onKey, listen);
  motion.addEventListener("change", () => {
    if (motion.matches) spin(false);
    invalidate();
  }, listen);
  document.addEventListener("visibilitychange", () => {
    previous = 0;
    if (document.hidden) points.clear();
    else invalidate();
  }, listen);
  resize.observe(canvas);
  intersection.observe(canvas);
  updateBounds();
  paint(snapshot(false));
  return { select, orbit, spin, zoom, setWheels, setPaint, setDusk, position, photo, dispose };
}
