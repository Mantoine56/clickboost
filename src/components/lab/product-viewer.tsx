"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Box, ChevronLeft, ChevronRight, Download, Film, Minus, Pause, Play, Plus, RotateCcw } from "lucide-react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { cameraState } from "./graphics/camera";
import { openScene } from "./graphics/surface";
import { updateQuery, useQuery } from "./use-query";
import { HighTiesReel } from "../high-ties-reel";
import styles from "./product-viewer.module.css";

const models = [
  ["04", "my-ties-vip-card", "Membership card", "Look for the raised lettering and the fine line running around the edge."],
  ["54", "tier-emerald-vip-medal", "Emerald medal", "Turn the medal to catch the light on the ridged metal border."],
  ["31", "payfirma-terminal", "Payment terminal", "Look at how the card and reader are positioned relative to the keypad."],
  ["01", "flame-mark", "Flame emblem", "The flat mark becomes a solid object with a polished edge."],
  ["11", "flower-jar", "Glass jar", "Compare the reflections on the curved glass and the metal lid."],
  ["160", "craft-sampler-flight", "Sampler tray", "Zoom in on the brass rim around each position in the tray."],
] as const;

const lights = {
  studio: { name:"Daylight", bg:"#e6e4de", key:0xfff5ea, edge:0xeef3ff, intensity:1.45 },
  night: { name:"After dark", bg:"#191b2c", key:0xffdbac, edge:0x6c8afe, intensity:.9 },
  jade: { name:"Emerald", bg:"#084434", key:0xe4ffea, edge:0x53ffc2, intensity:1.26 },
};

type Light = keyof typeof lights;
type Viewer = {
  turn: (radians: number) => void; reset: () => void; zoom: (scale: number) => void; setLight: (light: Light) => void;
  snapshot: () => Promise<Blob | null>; spin: (enabled: boolean) => void; dispose: () => void;
};

function setup(canvas: HTMLCanvasElement, path: string, ready: (ok:boolean) => void): Viewer | null {
  const abort = new AbortController();
  const { signal } = abort;
  let painted = false;
  const timeout = window.setTimeout(fail, 24_000);
  function fail() {
    if (signal.aborted) return;
    dispose();
    ready(false);
  }
  const open = () => openScene({
    canvas, signal, context: { alpha: true, antialias: true },
    asset: { model: location.origin + path, decoder: location.origin + "/lab/draco/" },
    worker: () => new Worker(new URL("./graphics/product.worker.ts", import.meta.url)),
    local: async () => (await import("./graphics/product")).product,
    onPaint: () => {
      if (!painted) { clearTimeout(timeout); ready(true); }
      painted = true;
    },
    onFailure: fail,
  });
  let scene: Awaited<ReturnType<typeof open>> = null;
  let angle = 0;
  let light: Light = "studio";
  const camera = new THREE.PerspectiveCamera(32,1,.05,80);
  const controls = new OrbitControls(camera,canvas);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minPolarAngle = .12;
  controls.maxPolarAngle = Math.PI - .12;
  let playing = false;
  let frame = 0;
  let previous = 0;
  let distance = 6;
  let wide = false;
  function pose() {
    return { ...cameraState(camera, canvas.clientWidth, canvas.clientHeight), angle, light: lights[light] };
  }
  function render() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (scene && width && height) {
      scene.draw(pose());
    }
  }
  function reset() {
    angle = 0;
    camera.aspect = canvas.clientWidth / Math.max(1,canvas.clientHeight) || 1;
    camera.updateProjectionMatrix();
    distance = 4.92 / Math.min(wide ? 1.17 : 1, camera.aspect);
    camera.position.set(-.39,.24,1).normalize().multiplyScalar(distance);
    controls.target.set(0,0,0);
    if (!controls.update()) render();
  }
  const observer = new ResizeObserver(reset);
  observer.observe(canvas);
  controls.addEventListener("change",render);
  void open().then(result => {
    if (signal.aborted) return result?.dispose();
    if (!result) return fail();
    scene = result;
    wide = result.info.wide;
    reset();
  }).catch(fail);

  function dispose() {
    if (signal.aborted) return;
    abort.abort();
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    observer.disconnect();
    controls.removeEventListener("change",render);
    controls.dispose();
    scene?.dispose();
    scene = null;
  }
  function animate(now: number) {
    if (!playing || signal.aborted) return;
    angle += Math.min(80,now-previous)*.00055;
    previous = now;
    render();
    frame = requestAnimationFrame(animate);
  }
  return {
    reset,
    async snapshot() {
      return scene?.query?.(pose()) ?? null;
    },
    turn(delta) { angle += delta; render(); },
    zoom(scale) {
      camera.position.setLength(THREE.MathUtils.clamp(camera.position.length()*scale,2.34,distance*1.6));
      if (!controls.update()) render();
    },
    setLight(id) { if (id !== light) { light = id; render(); } },
    spin(enabled) {
      playing = enabled;
      cancelAnimationFrame(frame);
      if (enabled) { previous = performance.now(); frame = requestAnimationFrame(animate); }
    },
    dispose,
  };
}

function Product({ model, mounted }: { mounted: boolean; model: (typeof models)[number] }) {
  const [id,file,name,description] = model;
  const [status,setStatus] = useState<"loading"|"ready"|"still">("loading");
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [spinning,setSpinning] = useState(false);
  const [light,setLight] = useState<Light>("studio");
  const canvas = useRef<HTMLCanvasElement>(null);
  const viewer = useRef<Viewer | null>(null);

  useEffect(() => {
    if (!mounted) return;
    let active = true;
    try {
      viewer.current = setup(canvas.current!, "/lab/high-ties/models/" + id + "-" + file + ".glb",
        ok => { if (active) setStatus(ok ? "ready" : "still"); });
    } catch { viewer.current = null; }
    if (!viewer.current) queueMicrotask(() => { if (active) setStatus("still"); });
    return () => {
      active = false;
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [id,file,mounted]);

  useEffect(() => {
    viewer.current?.setLight(light);
    viewer.current?.spin(status === "ready" && spinning);
  }, [light,spinning,status]);

  async function save() {
    setFailed(false);
    setSaving(true);
    try {
      const blob = await viewer.current?.snapshot();
      if (!blob) throw new Error("No image");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "high-ties-" + file + "-" + light + ".png";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30_000);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="lab-visual">
      <div data-player={status} className={"stage product-stage " + styles.surface} style={{ backgroundColor:lights[light].bg }}>
        <canvas ref={canvas} role="img" aria-label={name + " in 3D"} style={{ visibility: status === "ready" ? "visible" : "hidden" }}/>
        {status !== "ready" && <Image src={"/lab/" + id + ".webp"} alt={name} fill loading="eager" fetchPriority="high" unoptimized />}
        {status === "ready" && <>
          <div role="group" aria-label="Object view" className={styles.dock}>
            <button type="button" title="Turn left" aria-label="Turn left" onClick={() => viewer.current?.turn(-Math.PI/4)}>
              <ChevronLeft aria-hidden="true" size={19}/>
            </button>
            <button type="button" title={spinning ? "Pause spin" : "Spin"} aria-label={spinning ? "Pause spin" : "Spin"}
              aria-pressed={spinning} onClick={() => setSpinning(!spinning)}>
              {spinning ? <Pause aria-hidden="true" size={18}/> : <Play aria-hidden="true" size={18}/>}
            </button>
            <button type="button" title="Turn right" aria-label="Turn right" onClick={() => viewer.current?.turn(Math.PI/4)}>
              <ChevronRight aria-hidden="true" size={19}/>
            </button>
            <button type="button" title="Zoom out" aria-label="Zoom out" onClick={() => viewer.current?.zoom(1.19)}>
              <Minus aria-hidden="true" size={19}/>
            </button>
            <button type="button" title="Zoom in" aria-label="Zoom in" onClick={() => viewer.current?.zoom(.84)}>
              <Plus aria-hidden="true" size={19}/>
            </button>
            <button type="button" title="Reset view" aria-label="Reset view" onClick={() => { setSpinning(false); viewer.current?.reset(); }}>
              <RotateCcw aria-hidden="true" size={18}/>
            </button>
          </div>
          <button type="button" className={styles.save} onClick={save} disabled={saving} aria-label={saving ? "Saving…" : "Save PNG"} title="Save PNG">
            <Download size={18} aria-hidden="true"/><span>{saving ? "Saving…" : "Save PNG"}</span>
          </button>
        </>}
      </div>
      {status !== "still" && <fieldset className={styles.lights} disabled={status !== "ready"}>
        <legend className="sr-only">Lighting</legend>
        {(Object.keys(lights) as Light[]).map(id =>
          <button key={id} type="button" aria-pressed={light === id} onClick={() => setLight(id)}>
            <span style={{ backgroundColor: lights[id].bg }}/>{lights[id].name}
          </button>)}
      </fieldset>}
      <div aria-live="polite" className="lab-tip product-tip">
        {status === "still" ? "3D is unavailable here. Showing a studio still." :
          status === "loading" ? "Loading the model…" : failed ? "Couldn’t save the image. Try Save PNG again." : description}
      </div>
    </div>
  );
}

export default function ProductViewer() {
  const search = useQuery();
  const id = new URLSearchParams(search ?? "").get("model");
  const current = models.find(model => model[0] === id) ?? models[0];
  const [motion, setMotion] = useState(false);
  return (
    <div data-lab="product-viewer">
      <div className={styles.modes} role="group" aria-label="Output mode">
        <button type="button" aria-pressed={!motion} onClick={() => setMotion(false)}>
          <Box size={18} aria-hidden="true"/>Interactive 3D
        </button>
        <button type="button" aria-pressed={motion} onClick={() => setMotion(true)}>
          <Film size={18} aria-hidden="true"/>Motion loops
        </button>
      </div>
      {motion ? <HighTiesReel/> : (
        <div className="lab-layout product-lab">
          <Product key={current[0]} model={current} mounted={search !== null} />
          <fieldset className="control-panel model-grid">
            <legend className="sr-only">Choose a model</legend>
            {models.map(model => (
              <button type="button" key={model[0]} onClick={() => updateQuery("model", model[0])} aria-pressed={model === current}>
                <Image src={"/lab/" + model[0] + ".webp"} alt="" width={220} height={171} unoptimized/>{model[2]}
              </button>
            ))}
          </fieldset>
        </div>
      )}
    </div>
  );
}
