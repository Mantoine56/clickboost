"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from "react";
import { describeLook } from "@/lib/suit-studio/palette";
import type { Mode, Studio } from "@/lib/suit-studio/renderer";

export type PortraitHandle = Pick<Studio, "export"> & { panBy: (x: number, y: number) => void };
type Props = {
  look: string;
  ref?: Ref<PortraitHandle>;
  zoom?: boolean;
  before?: string;
  split?: number;
  onMode?: (mode: Mode | "error") => void;
};

function focus(node: HTMLElement) {
  return {
    left: parseFloat(node.style.getPropertyValue("--focus-x") || "56"),
    top: parseFloat(node.style.getPropertyValue("--focus-y") || "47"),
  };
}

function pan(node: HTMLElement, x: number, y: number) {
  node.style.setProperty("--focus-x", Math.max(0, Math.min(100, x)) + "%");
  node.style.setProperty("--focus-y", Math.max(0, Math.min(100, y)) + "%");
}

export function SuitPortrait({ look, ref, zoom, before, split = 50, onMode }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const proof = useRef<HTMLDivElement>(null);
  const renderer = useRef<Studio | null>(null);
  const [mode, setMode] = useState<Mode | "loading" | "error">("loading");
  const ready = mode === "relief" || mode === "still";
  const currentLook = useEffectEvent(() => look);
  const report = useEffectEvent((next: Mode | "error") => {
    setMode(next);
    onMode?.(next);
  });

  useEffect(() => {
    const node = host.current!;
    let active = true;
    async function prepare() {
      const { loadPlate, mount } = await import("@/lib/suit-studio/renderer");
      if (!active) return;
      const plate = await loadPlate();
      if (active) renderer.current = mount(node, plate, currentLook(), report);
    }
    prepare().catch(() => { if (active) report("error"); });
    return () => {
      active = false;
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, []);

  useImperativeHandle(ref, () => ({
    export: width => renderer.current!.export(width),
    panBy(x, y) {
      const node = frame.current!;
      const { left, top } = focus(node);
      pan(node, left + x, top + y);
    },
  }), []);
  useEffect(() => { renderer.current?.change(look); }, [look]);
  useEffect(() => {
    const layer = proof.current;
    if (!ready || !layer || !before) return;
    layer.replaceChildren(renderer.current!.export(1248, before));
    return () => layer.replaceChildren();
  }, [before, ready]);
  useEffect(() => {
    if (zoom || before) renderer.current?.camera(0, 0);
  }, [zoom, before]);

  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  useEffect(() => {
    if (!zoom) {
      frame.current?.style.removeProperty("--focus-x");
      frame.current?.style.removeProperty("--focus-y");
      drag.current = null;
    }
  }, [zoom]);

  function start(event: PointerEvent<HTMLDivElement>) {
    if (!zoom || event.pointerType === "mouse" || !event.isPrimary) return;
    const { currentTarget: node, clientX: x, clientY: y } = event;
    drag.current = { x, y, ...focus(node) };
    node.setPointerCapture(event.pointerId);
  }
  function tap(event: PointerEvent<HTMLDivElement>) {
    const origin = drag.current;
    if (!origin || !event.isPrimary || Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 5) return;
    const box = event.currentTarget.getBoundingClientRect();
    pan(event.currentTarget, (event.clientX - box.left) * 100 / box.width, (event.clientY - box.top) * 100 / box.height);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    const box = node.getBoundingClientRect();
    const origin = drag.current;
    if (zoom && origin && event.isPrimary) {
      pan(node, origin.left - (event.clientX - origin.x) * 100 / box.width,
        origin.top - (event.clientY - origin.y) * 100 / box.height);
    } else if (event.pointerType === "mouse") {
      const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
      if (zoom) pan(node, x * 100, y * 100);
      else if (!before) renderer.current?.camera(x * 2 - 1, y * 2 - 1);
    }
  }

  const description = before ? `On the left, ${describeLook(before)}. On the right, ${describeLook(look)}.` : describeLook(look);
  return (
    <div ref={frame} className="suit-portrait" data-renderer={mode} data-zoom={!!zoom} role="img"
      aria-label={ready ? description : "Midnight navy jacket with a claret tie and pocket square"}
      onPointerDown={start} onPointerMove={move} onPointerUp={tap} onLostPointerCapture={() => { drag.current = null; }}
      onPointerLeave={() => renderer.current?.camera(0, 0)}>
      <Image src="/lab/suit-studio/studio-default.webp" fill unoptimized alt=""
        loading={onMode ? "eager" : "lazy"} fetchPriority={onMode ? "high" : "auto"}/>
      <div ref={host} className="suit-live"/>
      {before && <div ref={proof} className="suit-before" style={{ clipPath: "inset(0 " + (100 - split) + "% 0 0)" }}/>}
      {before && <span className="suit-divider" style={{ left: split + "%" }}/>}
      {mode === "error" && <span className="player-loading">Photo preview only. Reload to try again.</span>}
    </div>
  );
}
