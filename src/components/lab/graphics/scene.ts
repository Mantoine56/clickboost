// Only data crosses the thread boundary. Camera controls and accessible
// HTML stay on the page. The same scene also works with an ordinary canvas.
export type RenderSurface = HTMLCanvasElement | OffscreenCanvas;
export type Scene<Frame, Info = undefined, Query = never, Answer = never> = {
  info: Info;
  draw: (frame: Frame) => void;
  query?: (question: Query) => Promise<Answer>;
  dispose: () => void;
};
export type Factory<Init, Frame, Info = undefined, Query = never, Answer = never> = (
  canvas: RenderSurface, gl: WebGL2RenderingContext, asset: Init, signal: AbortSignal,
) => Promise<Scene<Frame, Info, Query, Answer>>;

export type Command<I, F, Q> =
  | { type: "start"; asset: I; options: WebGLContextAttributes }
  | { type: "draw"; frame: F }
  | { type: "query"; id: number; question: Q };
export type Response<M, A> =
  | { type: "open"; info: M }
  | { type: "paint"; image: ImageBitmap }
  | { type: "answer"; id: number; answer: A }
  | { type: "unavailable" | "failed" };

