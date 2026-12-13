"use client";

import { useRef, useState } from "react";
import { Toolbar } from "./controls";

const cuts = [
  {
    name: "Glass jar", format: "1:1", note: "Watch the lid. One cut leads with a reveal, the other lets you read the label as the jar turns.",
    videos: [
      ["ht-flower-jar-a", "Lid reveal", "A gold lid lifts above a translucent green jar."],
      ["ht-flower-jar-b", "Studio orbit", "A closed jar rotates against a dark green background."],
    ],
  },
  {
    name: "Loyalty card", format: "1:1", note: "The angle of a light changes how long the small gold type stays legible.",
    videos: [
      ["ht-vip-card-a", "Card tilt", "A black membership card tilts to show its gold lettering."],
      ["ht-vip-card-b", "Light sweep", "A wide highlight travels across the textured surface of the card."],
    ],
  },
  {
    name: "Portrait", format: "9:16", note: "One composition leaves the top open for a campaign headline. The other frames a message in the centre.",
    videos: [
      ["ht-social-hero-9x16", "Spotlight", "A spotlight moves over an arch behind two product bottles."],
      ["ht-social-bfcm-9x16", "Seasonal frame", "A glint moves along a black and gold decorative border."],
    ],
  },
  {
    name: "Widescreen", format: "16:9", note: "See how the artwork makes space for a welcome message or a full menu on a wide display.",
    videos: [
      ["ht-banner-welcome-16x9", "Welcome", "Light passes over a sealed envelope on a cream desk."],
      ["ht-tv-frieze-16x9", "Menu border", "Gold lines glimmer around an empty green field."],
    ],
  },
] as const;

export default function Motion() {
  const [pair, setPair] = useState(cuts[0] as (typeof cuts)[number]);
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  function players() {
    return Array.from(container.current?.querySelectorAll("video") ?? []);
  }
  function playBoth() {
    setError("");
    for (const player of players()) {
      player.currentTime = 0;
      player.play().catch((reason) => {
        if (reason.name !== "AbortError") setError("Try playing one clip at a time with its own controls.");
      });
    }
  }
  function pause() {
    players().forEach(player => player.pause());
  }
  return (
    <div className="motion-lab" ref={container}>
      <Toolbar label="Choose a film pair">
        {cuts.map(cut => <button key={cut.name} aria-pressed={cut === pair} onClick={() => {
          pause();
          setPair(cut);
          setError("");
        }}>{cut.name}</button>)}
      </Toolbar>
      <div className="motion-notes">
        <p aria-live="polite"><strong>{pair.format}</strong> &nbsp;{pair.note}</p>
        <Toolbar label="Playback">
          <button onClick={playBoth}>Play both from start</button>
          <button onClick={pause}>Pause both</button>
        </Toolbar>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="motion-pair" data-ratio={pair.format} key={pair.name}>
        {pair.videos.map(([file, name, description], index) => (
          <figure key={file}>
            <video aria-label={name + " (silent)"} aria-describedby={file} controls muted playsInline
              preload="none" poster={"/lab/motion/" + file + ".webp"}
              ref={video => {
                // WebKit may request even a hidden, preload="none" video.
                // Attach the source only once the controls are interactive.
                if (video && !video.hasAttribute("src")) video.src = "/lab/motion/" + file + ".mp4";
              }}
              style={{ aspectRatio: pair.format.replace(":", "/") }}>
              <a href={"/lab/motion/" + file + ".mp4"}>Watch {name}</a>
            </video>
            <figcaption id={file}><strong>{index ? "B" : "A"} / {name}</strong>{description}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
