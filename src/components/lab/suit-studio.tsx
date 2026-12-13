"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeftRight, ChevronDown, Download, Link2, Pin, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { compareBaseline, labelForLook, parseLook, parts, presets, summarizeLook, swapLooks } from "@/lib/suit-studio/palette";
import type { Mode } from "@/lib/suit-studio/renderer";
import { SuitPortrait, type PortraitHandle } from "./suit-portrait";
import { Toolbar } from "./controls";
import { useQuery } from "./use-query";
import styles from "./suit-studio.module.css";

export default function SuitStudio() {
  const query = useQuery();
  const code = parseLook(new URLSearchParams(query ?? "").get("look"));
  return <Styling key={code} initial={code}/>;
}

function swatchPosition(column: number, row: number) {
  return { backgroundPosition: column * 20 + "% " + row * 50 + "%" };
}

function Styling({ initial }: { initial: string }) {
  const [look, setLook] = useState(initial);
  const [mode, setMode] = useState<Mode | "error">();
  const [zoom, setZoom] = useState(false);
  const [reference, setReference] = useState<string>();
  const referenceLabel = reference && labelForLook(reference);
  const [split, setSplit] = useState(50);
  const [requestOpen, setRequestOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [manualLink, setManualLink] = useState("");
  const portrait = useRef<PortraitHandle>(null);
  const ready = mode === "relief" || mode === "still";
  const ZoomIcon = zoom ? ZoomOut : ZoomIn;

  function select(code: string, message = "") {
    setLook(code);
    setManualLink("");
    setFeedback(message);
  }
  function reset() {
    setZoom(false);
    setReference(undefined);
    setRequestOpen(false);
    select(presets[0].code, "Reset to Signature.");
  }
  function compare() {
    setSplit(50);
    setReference(reference ? undefined : compareBaseline(look));
    setFeedback("");
  }
  function pin() {
    setReference(look);
    setSplit(50);
    setFeedback("Look pinned on the left. Choose a swatch to change the right.");
  }
  function swap() {
    if (!reference) return;
    const next = swapLooks(reference, look);
    setReference(next.reference);
    select(next.active, "Looks swapped.");
  }
  function inspect(event: KeyboardEvent<HTMLButtonElement>) {
    if (!zoom) return;
    const x = event.key === "ArrowLeft" ? -10 : event.key === "ArrowRight" ? 10 : 0;
    const y = event.key === "ArrowUp" ? -10 : event.key === "ArrowDown" ? 10 : 0;
    if (!x && !y) return;
    event.preventDefault();
    portrait.current?.panBy(x, y);
  }
  async function copy() {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("look", look);
    try {
      await navigator.clipboard.writeText(url.href);
      setManualLink("");
      setFeedback("Look link copied.");
    } catch {
      setManualLink(url.href);
      setFeedback("Select the link to copy it.");
    }
  }
  function save() {
    try {
      const image = portrait.current!.export(1620);
      const link = document.createElement("a");
      link.download = "mario-uomo-suit-look.png";
      link.href = image.toDataURL("image/png");
      link.click();
      setFeedback("Look saved as a PNG.");
    } catch {
      setFeedback("This browser couldn’t save the image. Try a screenshot.");
    }
  }

  return (
    <div className="lab-layout suit-lab">
      <div className="lab-visual">
        <div className="suit-sticky">
          <SuitPortrait ref={portrait} look={look} zoom={zoom} before={reference} split={split} onMode={setMode}/>
        </div>
        <div className="suit-tools">
          <Toolbar label="Suit Studio">
            <button aria-pressed={!!reference} onClick={compare} disabled={!ready}>Compare</button>
            <button aria-pressed={zoom} onClick={() => setZoom(!zoom)} disabled={!ready}
              onKeyDown={inspect} aria-describedby={zoom ? "inspect-cloth" : undefined}>
              <ZoomIcon size={17} aria-hidden="true"/>{zoom ? "Zoom out" : "Zoom in"}
            </button>
            <button onClick={reset}><RotateCcw size={16} aria-hidden="true"/>Reset</button>
            <button onClick={copy}><Link2 size={17} aria-hidden="true"/>Copy link</button>
            <button className="action-blue" onClick={save} disabled={!ready}><Download size={17} aria-hidden="true"/>Save image</button>
          </Toolbar>
          {reference && <div className={styles.compare}>
            <label className="suit-split">
              <span>{referenceLabel}</span><span>Your look</span>
              <input type="range" value={split} aria-label={`Compare ${referenceLabel} with your look`}
                aria-valuetext={`${split}% ${referenceLabel} on the left, ${100 - split}% your look on the right`}
                onChange={event => setSplit(event.currentTarget.valueAsNumber)}/>
            </label>
            <Toolbar label="Compare looks">
              <button onClick={pin}><Pin size={16} aria-hidden="true"/>Pin current look</button>
              <button onClick={swap}><ArrowLeftRight size={16} aria-hidden="true"/>Swap looks</button>
            </Toolbar>
          </div>}
          {manualLink && <input aria-label="Look link" readOnly value={manualLink} onFocus={event => event.target.select()}/>}
          <p role="status" className="lab-tip">{feedback}</p>
          {zoom && <p id="inspect-cloth" className="lab-tip">Move your pointer, drag or tap the photo, or use the arrow keys on Zoom out.</p>}
          {mode === "still" && <p className="lab-tip">2D preview. You can still compare and save looks.</p>}
          {!zoom && !reference && mode !== "still" && mode !== "error" && <p className="lab-tip">Compare two looks or zoom in to inspect the weave.</p>}
        </div>
      </div>
      <div className="control-panel">
        <div>
          <h2>Style your suit</h2>
          <p className={styles.summary} aria-live="polite" aria-atomic="true">{summarizeLook(look)}</p>
        </div>
        <div className="suit-presets" role="group" aria-label="Presets">
          {presets.map(({ code, name }) => (
            <button key={code} aria-pressed={look === code} onClick={() => select(code, name + " selected.")}>{name}</button>
          ))}
        </div>
        {parts.map(({ label, colours, row }, index) => (
          <fieldset key={label}>
            <legend>{label}</legend>
            <div className="suit-colours">
              {colours.map((name, i) => (
                <button key={name} aria-pressed={Number(look[index]) === i}
                  onClick={() => select(look.slice(0, index) + i + look.slice(index + 1))}>
                  <span aria-hidden="true" style={swatchPosition(i, row)}/>
                  {name}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        <div className={styles.request}>
          <button aria-expanded={requestOpen} aria-controls="fitting-preview" onClick={() => setRequestOpen(!requestOpen)}>
            Request this look <ChevronDown size={18} aria-hidden="true"/>
          </button>
          <div id="fitting-preview" hidden={!requestOpen}>
            <p>Show <strong>look #{look}</strong> at your fitting.</p>
            <dl>
              {parts.map(({ label, colours, row }, index) => {
                const colour = Number(look[index]);
                return <div key={label}>
                  <dt>{label}</dt>
                  <dd><span aria-hidden="true" style={swatchPosition(colour, row)}/>{colours[colour]}</dd>
                </div>;
              })}
            </dl>
            <Link className="text-link" href="/contact?service=shopify&from=lab-suit-studio">Plan a configurator for your store</Link>
          </div>
        </div>
        <p className="lab-tip">648 combinations rendered from a single Mario Uomo photograph. Confirm final cloth and fit in store.</p>
      </div>
    </div>
  );
}
