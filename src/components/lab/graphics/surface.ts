import type { Command, Factory, Response, Scene } from "./scene";

type Options<I, F, M, Q, A> = {
  canvas: HTMLCanvasElement;
  signal: AbortSignal;
  asset: I;
  context: WebGLContextAttributes;
  worker: () => Worker;
  local: () => Promise<Factory<I, F, M, Q, A>>;
  onPaint: (elapsedMs: number, frame: F) => void;
  onFailure: () => void;
};

function background<I, F, M, Q, A>(
  options: Options<I, F, M, Q, A>,
): Promise<Scene<F, M, Q, A> | null> {
  const { canvas, signal, asset, context, onPaint, onFailure } = options;
  let worker: Worker;
  try { worker = options.worker(); } catch { return Promise.resolve(null); }
  return new Promise((resolve, reject) => {
    const send = (message: Command<I, F, Q>) => worker.postMessage(message);
    let display: ImageBitmapRenderingContext | null = null;
    let sentAt = 0, closed = false, id = 0;
    let latest: F | undefined, painting: F | undefined;
    const pending = new Map<number, { resolve: (value: A) => void; reject: (reason: Error) => void }>();
    function dispose() {
      if (closed) return;
      closed = true;
      delete canvas.dataset.rendering;
      signal.removeEventListener("abort", cancel);
      worker.terminate();
      for (const request of pending.values()) request.reject(new Error("Player closed"));
      pending.clear();
    }
    function cancel() {
      dispose();
      reject(signal.reason);
    }
    function stop(failed: boolean) {
      if (closed) return;
      dispose();
      if (display) onFailure();
      else if (failed) reject(new Error("Scene unavailable"));
      else resolve(null);
    }
    // Backpressure matters on phones. Present the latest pose once the
    // previous frame is visible, dropping intermediate pointer positions.
    function draw(frame: F) {
      if (closed) return;
      if (painting !== undefined) { latest = frame; return; }
      painting = frame;
      sentAt = performance.now();
      if (!canvas.dataset.rendering) canvas.dataset.rendering = "true";
      send({ type: "draw", frame });
    }
    function query(question: Q) {
      return new Promise<A>((resolve, reject) => {
        if (closed) return reject(new Error("Player closed"));
        pending.set(++id, { resolve, reject });
        send({ type: "query", id, question });
      });
    }
    worker.onmessage = (event: MessageEvent<Response<M, A>>) => {
      const message = event.data;
      if (closed) {
        if (message.type === "paint") message.image.close();
        return;
      }
      switch (message.type) {
        case "open":
          display = canvas.getContext("bitmaprenderer");
          if (!display) return stop(false);
          canvas.dataset.renderer = "worker";
          resolve({ info: message.info, draw, query, dispose });
          break;
        case "paint":
          try { display!.transferFromImageBitmap(message.image); }
          catch { message.image.close(); return stop(true); }
          onPaint(performance.now() - sentAt, painting!);
          painting = undefined;
          if (latest !== undefined) { draw(latest); latest = undefined; }
          else delete canvas.dataset.rendering;
          break;
        case "answer":
          pending.get(message.id)?.resolve(message.answer);
          pending.delete(message.id);
          break;
        default:
          stop(message.type === "failed");
      }
    };
    worker.onerror = (e) => { e.preventDefault(); stop(false); };
    signal.addEventListener("abort", cancel, { once: true });
    send({ type: "start", asset, options: context });
  });
}

// Keep the existing WebGL path for browsers without worker rendering.
// If both contexts are unavailable, the player retains its still or SVG.
export async function openScene<I, F, M, Q, A>(
  options: Options<I, F, M, Q, A>,
): Promise<Scene<F, M, Q, A> | null> {
  const { canvas, signal, asset, context, onFailure, onPaint } = options;
  signal.throwIfAborted();
  if (typeof WebGL2RenderingContext === "undefined") return null;
  if (typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" &&
      typeof ImageBitmapRenderingContext !== "undefined" && "transferToImageBitmap" in OffscreenCanvas.prototype) {
    const scene = await background(options);
    if (scene) return scene;
  }
  signal.throwIfAborted();
  const gl = canvas.getContext("webgl2", context);
  if (!gl) return null;
  const create = await options.local();
  signal.throwIfAborted();
  const scene = await create(canvas, gl, asset, signal);
  if (signal.aborted) {
    scene.dispose();
    return null;
  }
  canvas.dataset.renderer = "main";
  canvas.addEventListener("webglcontextlost", onFailure, { signal });
  return { ...scene, draw(frame) {
    const start = performance.now();
    try { scene.draw(frame); onPaint(performance.now() - start, frame); } catch { onFailure(); }
  } };
}
