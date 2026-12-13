"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./lab/product-viewer.module.css";

const films = {
  card: ["ht-vip-card-a", "Card tilt", "The card tilts until its gold lettering catches the light."],
  sweep: ["ht-vip-card-b", "Light sweep", "A highlight travels across the textured black surface."],
  jar: ["ht-flower-jar-a", "Lid reveal", "The gold lid lifts away from the green glass."],
  orbit: ["ht-flower-jar-b", "Studio orbit", "The jar turns slowly enough to read the label."],
  welcome: ["ht-banner-welcome-16x9", "Welcome banner", "Light passes over a sealed envelope."],
  menu: ["ht-tv-frieze-16x9", "In-store menu", "Gold lines frame the space for a menu."],
  hero: ["ht-social-hero-9x16", "Product spotlight", "Light traces an arch behind two bottles."],
  seasonal: ["ht-social-bfcm-9x16", "Seasonal offer", "A glint draws the eye to a campaign frame."],
} as const;

const collections = [
  ["Membership card", "1 / 1", ["card", "sweep"]],
  ["Glass jar", "1 / 1", ["jar", "orbit"]],
  ["Widescreen", "16 / 9", ["welcome", "menu"]],
  ["Portrait", "9 / 16", ["hero", "seasonal"]],
] as const;

type Film = keyof typeof films;

function Pair({ clips, ratio, compact }: { clips: readonly Film[]; ratio: string; compact: boolean }) {
  const strip = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const toggle = useRef<(() => void) | null>(null);

  useEffect(() => {
    const element = strip.current!;
    const players = Array.from(element.querySelectorAll("video"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let manual: boolean | null = null;
    let visible = false;
    let attempt = 0;
    function pause() {
      attempt++;
      players.forEach(player => player.pause());
      setPlaying(false);
    }
    function sync() {
      if (!visible || document.hidden || !(manual ?? !reduced.matches)) return pause();
      const id = ++attempt;
      setError(false);
      Promise.all(players.map(player => player.play())).then(() => {
        if (id === attempt) setPlaying(true);
      }).catch(() => {
        if (id !== attempt) return;
        pause();
        setError(true);
      });
    }
    toggle.current = () => {
      manual = players.every(player => player.paused);
      sync();
    };
    function preferenceChanged() {
      if (reduced.matches) manual = null;
      sync();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", preferenceChanged);
    return () => {
      attempt++;
      players.forEach(player => player.pause());
      toggle.current = null;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", preferenceChanged);
    };
  }, []);

  return (
    <div className={compact ? styles.strip : styles.reel} ref={strip}>
      <div className={styles.reelIntro}>
        {compact && <h2>High Ties in motion</h2>}
        <p>{compact ? "A tilt brings out the gold lettering. A lifted lid reveals the shape of the jar."
          : "One 3D library powers interactive product inspection, still photography and campaign video."}</p>
        <button type="button" className={styles.play} onClick={() => toggle.current?.()}>
          {playing ? <Pause size={17} aria-hidden="true"/> : <Play size={17} aria-hidden="true"/>}
          {playing ? "Pause" : "Play"} loops
        </button>
        {error && <p role="status">Playback stopped. Try Play loops again.</p>}
      </div>
      <div className={styles.films} data-ratio={ratio}>
        {clips.map(key => {
          const [file, name, description] = films[key];
          const path = "/lab/motion/" + file;
          return (
            <figure key={file}>
              <video muted playsInline loop preload="none" poster={path + ".webp"} src={path + ".mp4"}
                style={{ aspectRatio: ratio }} aria-label={name + " (silent). " + description}>
                <a href={path + ".mp4"}>Watch {name}</a>
              </video>
              {!compact && <figcaption><strong>{name}</strong> {description}</figcaption>}
            </figure>
          );
        })}
      </div>
    </div>
  );
}

export function HighTiesReel({ compact = false }: { compact?: boolean }) {
  const [index, setIndex] = useState(0);
  const [name, ratio, clips] = collections[index];
  if (compact) return <Pair clips={["card", "jar"]} ratio="1 / 1" compact/>;
  return (
    <>
      <div className={styles.collections} role="group" aria-label="Choose a film pair">
        {collections.map(([label], i) => <button key={label} type="button" aria-pressed={index === i}
          onClick={() => setIndex(i)}>{label}</button>)}
      </div>
      <Pair key={name} clips={clips} ratio={ratio} compact={false}/>
    </>
  );
}
