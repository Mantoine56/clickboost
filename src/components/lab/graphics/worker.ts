import type { Command, Factory, Response, Scene } from "./scene";

// A separate worker per mounted player keeps resources local to its route.
// Its lifetime and outstanding network requests end with worker.terminate().
export function serve<I, F, M, Q, A>(create: Factory<I, F, M, Q, A>) {
  let scene: Scene<F, M, Q, A>;
  let canvas: OffscreenCanvas;
  const send = (message: Response<M, A>) => self.postMessage(message,
    { transfer: message.type === "paint" ? [message.image] : [] });

  self.onmessage = async (event: MessageEvent<Command<I, F, Q>>) => {
    const message = event.data;
    try {
      if (message.type === "start") {
        canvas = new OffscreenCanvas(1, 1);
        const gl = canvas.getContext("webgl2", message.options);
        if (!gl) return send({ type: "unavailable" });
        canvas.addEventListener("webglcontextlost", () => send({ type: "failed" }));
        scene = await create(canvas, gl, message.asset, new AbortController().signal);
        send({ type: "open", info: scene.info });
      } else if (message.type === "draw") {
        scene.draw(message.frame);
        send({ type: "paint", image: canvas.transferToImageBitmap() });
      } else if (scene.query) {
        const answer = await scene.query(message.question);
        send({ type: "answer", id: message.id, answer });
      }
    } catch {
      send({ type: "failed" });
    }
  };
}
