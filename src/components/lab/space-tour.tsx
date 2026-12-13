"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { overview, views, type Room, type View } from "./viewpoints";
import { cameraState } from "./graphics/camera";
import { openScene } from "./graphics/surface";
import { Toolbar } from "./controls";

function createScene(canvas: HTMLCanvasElement, room: Room, ready: () => void, fail: () => void) {
  const abort = new AbortController();
  const { signal } = abort;
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = controls.enableZoom = false;
  controls.maxPolarAngle = Math.PI / 2 - .06;
  controls.minAzimuthAngle = -1.16;
  controls.maxAzimuthAngle = 1.45;
  let cloud = false;
  let scene: Awaited<ReturnType<typeof setup>> = null;
  let painted = false;
  const onFailure = () => { if (!signal.aborted) { dispose(); fail(); } };
  const setup = () => openScene({
    canvas, signal, asset: room, context: { alpha: true, antialias: true },
    worker: () => new Worker(new URL("./graphics/room.worker.ts", import.meta.url)),
    local: async () => (await import("./graphics/room")).room,
    onPaint: () => {
      if (!painted) ready();
      painted = true;
    },
    onFailure,
  });
  function draw() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (scene && w && h) scene.draw({ ...cameraState(camera, w, h), cloud });
  }
  const aim = new THREE.Vector3();
  const from = new THREE.Vector3();
  let active: View = overview;
  let frame = 0;
  function stop() { cancelAnimationFrame(frame); }
  function move(view: View, instant = false) {
    stop();
    active = view;
    aim.set(...view.target);
    from.set(...view.eye).sub(aim).multiplyScalar(Math.max(1,1.44/camera.aspect)).add(aim);
    const start = camera.position.clone(), target = controls.target.clone();
    const began = performance.now();
    const duration = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 580;
    function update(now:number) {
      const t = duration ? Math.min(1, (now-began)/duration) : 1;
      const progress = t*t*(3-2*t);
      controls.target.lerpVectors(target,aim,progress);
      camera.position.lerpVectors(start,from,progress);
      if (!controls.update()) draw();
      if(t<1) frame = requestAnimationFrame(update);
    }
    update(began);
  }
  controls.addEventListener("start",stop);
  controls.addEventListener("change",draw);
  const observer = new ResizeObserver(() => {
    const {clientWidth: w,clientHeight: h} = canvas;
    if(!w || !h) return;
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    move(active,true);
  });
  observer.observe(canvas);
  const timeout = window.setTimeout(() => { if (!painted) onFailure(); }, 24_000);
  void setup().then(result => {
    if (signal.aborted) return result?.dispose();
    if (!result) return onFailure();
    scene = result;
    draw();
  }).catch(onFailure);
  function dispose() {
    if (signal.aborted) return;
    abort.abort();
    clearTimeout(timeout);
    stop();
    observer.disconnect();
    controls.removeEventListener("start", stop);
    controls.removeEventListener("change", draw);
    controls.dispose();
    scene?.dispose();
    scene = null;
  }
  return {
    move,
    changeMode(enabled: boolean) { cloud = enabled; draw(); },
    turn(value:number) {
      stop();
      const offset = camera.position.clone().sub(controls.target);
      camera.position.copy(controls.target).add(offset.applyAxisAngle(new THREE.Vector3(0,1,0),value*.35));
      controls.update();
    },
    dispose,
  };
}

function Study({ room }: { room: Room }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<ReturnType<typeof createScene>>(null);
  const [active,setActive] = useState(overview);
  const [cloud,setCloud] = useState(false);
  const [status,setStatus] = useState<"loading" | "ready" | "still">("loading");
  const still = status === "still";

  useEffect(() => {
    let mounted=true;
    function fallback() { if (mounted) setStatus("still"); }
    try {
      control.current = createScene(canvas.current!,room,() => { if (mounted) setStatus("ready"); },fallback);
    } catch { control.current = null; }
    if(!control.current) queueMicrotask(fallback);
    return () => {
      mounted=false;
      control.current?.dispose();
      control.current = null;
    };
  },[room]);

  return (
    <div className="lab-layout room-view" data-player={status}>
      <div className="lab-visual">
        <div className={"stage room-stage " + (cloud && !still ? "cloud" : room)}>
          <canvas ref={canvas} role="img" style={{ visibility: status === "ready" ? "visible" : "hidden" }} aria-label={active.name + " of a conceptual " + (room === "studio" ? "kitchen" : "clinic") + " model"}/>
          {status === "loading" && <span className="player-loading" role="status">Preparing the room…</span>}
          {status !== "ready" && <Image loading="eager" fetchPriority="high" src={"/lab/" + (active === overview ? room : active.name.toLowerCase().replace(" ","-")) + ".webp"} alt={active.name + " of the model " + room} fill unoptimized />}
        </div>
        {still ? <p className="lab-tip" role="status">3D is unavailable here. Use the view menu to explore stills of the room.</p> :
          <Toolbar label="Room display">
            <button aria-pressed={!cloud} onClick={() => {control.current?.changeMode(false);setCloud(false);}}>Solid</button>
            <button aria-pressed={cloud} onClick={() => {control.current?.changeMode(true);setCloud(true);}}>Point cloud</button>
            <button onClick={() => control.current?.turn(-1)}>Turn left</button>
            <button onClick={() => control.current?.turn(1)}>Turn right</button>
          </Toolbar>}
      </div>
      <div className="control-panel room-notes">
        <h2>Choose a view</h2>
        <div>
          {[overview,...views[room]].map((view,index) => <button key={view.name} aria-pressed={active === view}
            onClick={() => {setActive(view);control.current?.move(view);}}>
            <span>0{index}</span>{view.name}
          </button>)}
        </div>
        <p aria-live="polite">{active === overview && still ? "Choose a close-up to see the layout from another angle." : active.detail}</p>
        {active.photo && <figure>
          <Image src={"/work/klas-" + active.photo[0] + ".webp"} alt={active.photo[1]} width={460} height={240}/>
          <figcaption>At Klas Studio</figcaption>
        </figure>}
      </div>
    </div>
  );
}

export default function SpaceTour() {
  const [room,setRoom] = useState<Room>("studio");
  return (
    <div className="space-lab">
      <Toolbar label="Choose a room study">
        <button aria-pressed={room==="studio"} onClick={() => setRoom("studio")}>Klas Studio</button>
        <button aria-pressed={room==="clinic"} onClick={() => setRoom("clinic")}>Elysian Wellness</button>
      </Toolbar>
      <Study key={room} room={room} />
    </div>
  );
}
