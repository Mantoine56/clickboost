"use client";

import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import {
  Camera, Check, ChevronLeft, ChevronRight, Hand, Link2, Maximize, Minimize,
  Minus, Moon, Pause, Play, Plus, RotateCcw, Sun,
} from "lucide-react";
import { views, type View, type Wheels } from "./camera";
import { paintNames, readSettings, viewUrl, type Paint, type Settings } from "./share";
import { useQuery } from "../use-query";
import type { Viewer } from "./viewer";
import s from "./showroom.module.css";

type Mode = "loading" | "ready" | "offline" | "failed";
const choices = [
  { id: "summer", label: "21″ Summer", finish: "Black & machined silver" },
  { id: "winter", label: "20″ Winter", finish: "Gold" },
] as const;

function still(wheels: Wheels, view: View, dusk: boolean) {
  const name = wheels === "summer" && view === "overview" && !dusk
    ? "cover" : wheels + "-" + view + (dusk ? "-dusk" : "");
  return "/lab/taycan/" + name + ".webp";
}

async function stillPhoto(image: HTMLImageElement | null) {
  if (!image) return null;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(image, 0, 0);
  return new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
}

export default function TaycanShowroom() {
  const search = useQuery();
  return <Showroom key={search ?? ""} initial={readSettings(search ?? "")} mounted={search !== null} />;
}

function Showroom({ initial, mounted }: { initial: Settings; mounted: boolean }) {
  const stage = useRef<HTMLElement>(null);
  const expandButton = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const help = useId();
  const [mode, setMode] = useState<Mode>("loading");
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<View | null>(initial.view);
  const [wheels, setWheels] = useState<Wheels>(initial.wheels);
  const [paint, setPaint] = useState<Paint>(initial.paint ?? "silver");
  const [spinning, setSpinning] = useState(false);
  const [dusk, setDusk] = useState(initial.dusk);
  const [bounds, setBounds] = useState({ min: false, max: false });
  const [nativeScreen, setNativeScreen] = useState(false);
  const [windowHeight, setWindowHeight] = useState(0);
  const returnY = useRef<number | undefined>(undefined);
  const inWindow = windowHeight > 0;
  const expanded = inWindow || nativeScreen;
  const [notice, setNotice] = useState("");
  const [missing, setMissing] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const feedback = useRef<number | undefined>(undefined);
  const settings = useRef<Settings>(initial);
  const [shareable, setShareable] = useState(false);
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const ready = mode === "ready";
  const fallback = mode === "offline" || mode === "failed";
  const selected = choices.find((item) => item.id === wheels)!;
  const shot = still(wheels, view ?? "overview", dusk);
  const opening = shot === "/lab/taycan/cover.webp" && !expanded && !fallback;

  useEffect(() => {
    if (!mounted) return;
    const node = canvas.current!;
    const abort = new AbortController();
    let live = true;
    function fallback(next: Mode) {
      if (!live) return;
      live = false;
      window.clearTimeout(timeout);
      abort.abort();
      viewer.current?.dispose();
      viewer.current = null;
      setMode(next);
      setSpinning(false);
      const nearWheel = (settings.current.pose?.detail ?? 0) >= 0.5;
      setView((v) => v ?? (nearWheel ? "wheel" : "overview"));
      setSaving(false);
    }
    function lost(event: Event) {
      event.preventDefault();
      fallback("failed");
    }
    node.addEventListener("webglcontextlost", lost);
    const timeout = window.setTimeout(() => fallback("failed"), 24_000);
    async function boot() {
      // Leave the still visible while loading, and skip the Three.js chunk
      // entirely on browsers without a usable WebGL 2 context.
      await Promise.resolve();
      if (!live) return;
      setShareable(/^https?:$/.test(location.protocol) && location.pathname === "/lab/taycan");
      if (typeof WebGL2RenderingContext === "undefined") return fallback("offline");
      const { start } = await import("./viewer");
      if (!live) return;
      const next = await start(node, settings.current, {
        changeView: setView,
        changeSpin: setSpinning,
        bounds: (min, max) => setBounds({ min, max }),
        failed: () => fallback("failed"),
        ready: () => {
          if (live) setMode("ready");
          window.clearTimeout(timeout);
        },
      }, abort.signal);
      if (!next) return fallback("offline");
      if (!live) { next.dispose(); return; }
      viewer.current = next;
    }
    boot().catch(() => fallback("failed"));
    return () => {
      live = false;
      window.clearTimeout(timeout);
      abort.abort();
      node.removeEventListener("webglcontextlost", lost);
      window.clearTimeout(feedback.current);
      window.clearTimeout(copyTimer.current);
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [attempt, mounted]);

  useEffect(() => {
    if (manual) field.current?.select();
  }, [manual]);

  useEffect(() => {
    function change() { setNativeScreen(document.fullscreenElement === stage.current); }
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);

  // iPhone browsers may only enable the Fullscreen API for video. Expand
  // the existing canvas in place so the current pose and GL context survive.
  useLayoutEffect(() => {
    const node = stage.current;
    if (!node) return;
    if (!inWindow) {
      if (returnY.current !== undefined) {
        window.scrollTo({ top: returnY.current, behavior: "instant" });
        returnY.current = undefined;
      }
      return;
    }
    const button = expandButton.current;
    const outside: HTMLElement[] = [];
    for (let el = node; el.parentElement; el = el.parentElement) {
      for (const sibling of el.parentElement.children) {
        if (sibling instanceof HTMLElement && sibling !== el && !sibling.inert) {
          sibling.setAttribute("inert", "");
          outside.push(sibling);
        }
      }
      if (el.parentElement === document.body) break;
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        button?.focus({ preventScroll: true });
        setWindowHeight(0);
      }
    }
    document.addEventListener("keydown", escape);
    button?.focus({ preventScroll: true });
    return () => {
      outside.forEach(el => el.removeAttribute("inert"));
      document.removeEventListener("keydown", escape);
    };
  }, [inWindow]);

  function retry() {
    settings.current = { wheels, view: view ?? "overview", dusk, paint };
    setBounds({ min: false, max: false });
    setMissing("");
    setNotice("");
    setSaving(false);
    setCopied(false);
    setManual("");
    setSaved(false);
    setMode("loading");
    setAttempt((a) => a + 1);
  }
  async function save() {
    const session = viewer.current;
    if (saving || (!session && !fallback)) return;
    window.clearTimeout(feedback.current);
    setSaving(true);
    setSaved(false);
    setNotice("");
    try {
      const picture = await (session ? session.photo() : stillPhoto(poster.current));
      if (!stage.current || session !== viewer.current) return;
      if (!picture || !picture.size) throw new Error();
      const link = document.createElement("a");
      link.download = "taycan-4s-" + wheels + (dusk ? "-dusk" : "-studio") + ".png";
      const href = URL.createObjectURL(picture);
      link.href = href;
      window.setTimeout(() => URL.revokeObjectURL(href), 60_000);
      link.click();
      setSaved(true);
      feedback.current = window.setTimeout(() => setSaved(false), 3_000);
    } catch {
      if (session === viewer.current) setNotice("This browser couldn’t save a photo. Try a screenshot instead.");
    } finally {
      if (session === viewer.current) setSaving(false);
    }
  }
  async function copy() {
    const session = viewer.current;
    if (!session && !fallback) return;
    window.clearTimeout(copyTimer.current);
    const url = viewUrl(location.origin, { wheels, view, dusk, paint: fallback ? "silver" : paint, pose: session?.position() });
    setManual("");
    setCopied(false);
    try {
      await navigator.clipboard.writeText(url);
      if (!stage.current || session !== viewer.current) return;
      setCopied(true);
      copyTimer.current = window.setTimeout(() => setCopied(false), 3_000);
    } catch {
      if (session === viewer.current) setManual(url);
    }
  }
  async function expand() {
    setNotice("");
    if (inWindow) {
      expandButton.current?.focus({ preventScroll: true });
      return setWindowHeight(0);
    }
    const node = stage.current;
    if (!node) return;
    if (document.fullscreenElement === node) {
      try { await document.exitFullscreen(); }
      catch { setNotice("Use your browser’s controls to exit full screen."); }
      return;
    }
    if (document.fullscreenEnabled && node.requestFullscreen) {
      try { await node.requestFullscreen(); return; }
      catch { /* A browser policy can deny an otherwise supported request. */ }
    }
    if (node.isConnected) {
      returnY.current = window.scrollY;
      setWindowHeight(node.offsetHeight);
    }
  }
  function select(next: View) {
    setView(next);
    viewer.current?.select(next);
  }
  function light(next: boolean) {
    setDusk(next);
    viewer.current?.setDusk(next);
  }

  return (
    <div style={inWindow ? { height: windowHeight } : undefined}>
    <section ref={stage} className={s.showroom} aria-label="2020 Porsche Taycan 4S showroom"
      role={inWindow ? "dialog" : undefined} aria-modal={inWindow || undefined} data-window={inWindow || undefined}>
      <div className={s.body}>
        <div className={s.stage} data-state={mode} aria-busy={mode === "loading"}>
          <canvas role="img"
            key={attempt} ref={canvas} className={s.canvas}
            aria-hidden={!ready} tabIndex={ready ? 0 : -1}
            aria-label={`Interactive 3D view of a ${paintNames[paint]} Taycan 4S with ${selected.label} wheels`}
            aria-describedby={help}
            aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown Plus - Home Space"
          />
          {!ready && (missing === shot ? (
            <div className={s.missing}>The studio image couldn’t be loaded.</div>
          ) : (
            <picture className={s.poster} data-opening={opening || undefined}
              style={opening ? undefined : { backgroundImage: 'url("' + shot + '")' }}>
              {opening && <>
                <source media="(max-width: 700px)" srcSet="/lab/taycan/opening-narrow.webp" />
                <source media="(min-width: 1150px)" srcSet="/lab/taycan/opening-wide.webp" />
              </>}
              <Image src={shot} ref={poster} fill unoptimized loading="eager" fetchPriority="high" draggable={false}
                onError={() => setMissing(shot)}
                alt={`Dolomite Silver Taycan 4S with ${selected.label} wheels. ${views[view ?? "overview"].label} in ${dusk ? "dusk" : "studio"} lighting.`} />
            </picture>
          ))}
          <div className={s.top}>
            <div className={s.actions}>
              {(ready || fallback) && (
                <div className={s.pod} role="group" aria-label="Lighting">
                  <button type="button" aria-label="Studio lighting" title="Studio lighting"
                    aria-pressed={!dusk} onClick={() => light(false)}><Sun /></button>
                  <button type="button" aria-label="Dusk lighting" title="Dusk lighting"
                    aria-pressed={dusk} onClick={() => light(true)}><Moon /></button>
                </div>
              )}
              {(ready || (fallback && missing !== shot)) && (
                <button type="button" className={s.photo} onClick={save} aria-disabled={saving}
                  title="Save photo as PNG" aria-label="Save photo">
                  {saved ? <Check /> : <Camera />}
                  <span>{saving ? "Saving…" : saved ? "Saved" : "Save photo"}</span>
                </button>
              )}
              {shareable && (ready || fallback) && (
                <button type="button" className={s.copy} onClick={copy}
                  title="Copy a link to this view" aria-label="Copy view link">
                  {copied ? <Check /> : <Link2 />}
                  <span>{copied ? "Copied" : "Copy view"}</span>
                </button>
              )}
              {mounted && (
                <button ref={expandButton} type="button" className={s.expand} onClick={expand}
                  aria-label={expanded ? "Exit full screen" : "Full screen"}
                  title={expanded ? "Exit full screen" : "Full screen"}>
                  {expanded ? <Minimize /> : <Maximize />}
                </button>
              )}
            </div>
          </div>
          {ready ? (
            <div key="controls" className={s.bottom}>
              <div className={s.pod} role="group" aria-label="Rotation">
                <button type="button" aria-label="Turn left" title="Turn left"
                  onClick={() => viewer.current?.orbit(-Math.PI / 6)}><ChevronLeft /></button>
                <button type="button" className={s.spin} aria-pressed={spinning}
                  onClick={() => viewer.current?.spin(!spinning)}>
                  {spinning ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
                  <span>{spinning ? "Pause" : "Spin"}</span>
                </button>
                <button type="button" aria-label="Turn right" title="Turn right"
                  onClick={() => viewer.current?.orbit(Math.PI / 6)}><ChevronRight /></button>
              </div>
              <span className={s.hint} aria-hidden="true"><Hand />Drag to orbit</span>
              <div className={s.pod} role="group" aria-label="Zoom and reset">
                <button type="button" aria-disabled={bounds.min} aria-label="Zoom out" title="Zoom out"
                  onClick={() => { if (!bounds.min) viewer.current?.zoom(1 / 1.25); }}><Minus /></button>
                <button type="button" aria-disabled={bounds.max} aria-label="Zoom in" title="Zoom in"
                  onClick={() => { if (!bounds.max) viewer.current?.zoom(1.25); }}><Plus /></button>
                <button type="button" aria-label="Reset view" title="Reset view"
                  onClick={() => select("overview")}><RotateCcw /></button>
              </div>
            </div>
          ) : mode === "loading" && (
            <div key="loading" className={s.loading} role="status"><span />Loading 3D…</div>
          )}
        </div>

        <div className={s.status} role="status">
          {fallback && (
            <>
              <span>{mode === "offline" ? "3D is unavailable here." : "The 3D view couldn’t load."} Studio stills show Dolomite Silver only.</span>
              <button type="button" onClick={retry}>Retry 3D</button>
            </>
          )}
          {notice}
        </div>
        {manual && (ready || fallback) && (
          <div className={s.manual}>
            <label htmlFor={help + "-link"}>Copy this view link</label>
            <input id={help + "-link"} ref={field} type="text" readOnly value={manual} onFocus={event => event.target.select()} />
            <button type="button" onClick={() => {
              setManual("");
              stage.current?.querySelector<HTMLButtonElement>('[aria-label="Copy view link"]')?.focus();
            }}>Done</button>
          </div>
        )}
        <span className={s.srOnly} role="status">{copied ? "View link copied." : ""}</span>
        <span className={s.srOnly} role="status">{saving ? "Preparing a photo." : saved ? "Photo ready as a PNG." : ""}</span>
        <p id={help} className={s.srOnly}>
          Drag or use the arrow keys to orbit. Click the car before scrolling to zoom, or pinch or use plus and minus.
          When zoomed in, pan with two fingers, Shift-drag or Shift and the arrow keys.
          Space toggles spin. Home resets the view.
        </p>
        <div className={s.controls}>
          {!fallback && (
            <div className={s.paint} role="group" aria-label="Paint colour">
              <div className={s.swatches}>
                {(Object.keys(paintNames) as Paint[]).map(id => (
                  <button type="button" key={id} data-paint={id} aria-pressed={paint === id}
                    aria-label={paintNames[id]} title={paintNames[id]} disabled={!ready}
                    onClick={() => {
                      setPaint(id);
                      viewer.current?.setPaint(id);
                      setManual("");
                      setCopied(false);
                    }} />
                ))}
              </div>
              <span aria-live="polite">{paintNames[paint]}</span>
            </div>
          )}
          <div className={s.wheels} role="group" aria-label="Wheel set">
            {choices.map(({ id, label, finish }) => (
              <button type="button" key={id} aria-pressed={wheels === id} disabled={mode === "loading"}
                onClick={() => { setWheels(id); viewer.current?.setWheels(id); }}>
                <Image src={`/lab/taycan/${id}.webp`} alt="" width={54} height={54} unoptimized draggable={false} />
                <span><strong>{label}</strong><small>{finish}</small></span>
                {wheels === id && <Check className={s.check} aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div className={s.views} role="group" aria-label="Camera views">
            {(Object.keys(views) as View[]).map((id) => (
              <button type="button" key={id} aria-pressed={view === id} disabled={mode === "loading"}
                onClick={() => select(id)}>{views[id].label}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
    </div>
  );
}
