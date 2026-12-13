"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { CornerLeftUp } from "lucide-react";

const notes = ["Click me!", "Hi, I’m Boost!", "Wheee!", "Again?"];

export function Boost() {
  const scene = useRef<HTMLButtonElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const node = scene.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    function follow(event: PointerEvent) {
      if (reduced.matches || event.pointerType === "touch" || !node) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > innerHeight) return;
        const x = event.clientX - rect.left - rect.width * .45;
        const y = event.clientY - rect.top - rect.height * .51;
        const distance = Math.max(Math.hypot(x, y), rect.width / 4);
        node.style.setProperty("--eye-x", (x / distance * 12 + 8) + "%");
        node.style.setProperty("--eye-y", (y / distance * 19) + "%");
      });
    }

    function reset() {
      node?.style.removeProperty("--eye-x");
      node?.style.removeProperty("--eye-y");
      cancelAnimationFrame(frame);
    }

    window.addEventListener("pointermove", follow, { passive: true });
    document.addEventListener("pointerleave", reset);
    reduced.addEventListener("change", reset);
    return () => {
      window.removeEventListener("pointermove", follow);
      document.removeEventListener("pointerleave", reset);
      reduced.removeEventListener("change", reset);
      cancelAnimationFrame(frame);
    };
  }, []);

  function jump() {
    setCount(n => n + 1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const sprite = figure.current;
    if (!sprite) return;
    sprite.getAnimations().forEach(animation => animation.cancel());
    const degrees = count % 2 === 0 ? 360 : -360;
    sprite.animate([
      { transform: "translateY(0) scale(1) rotate(0deg)", offset: 0 },
      { transform: "translateY(5%) scale(1.08,.89) rotate(-6deg)", offset: .16 },
      { transform: `translateY(-9%) scale(.95,1.02) rotate(${degrees * .45}deg)`, offset: .48 },
      { transform: `translateY(2%) scale(1.035,.975) rotate(${degrees + 8}deg)`, offset: .8 },
      { transform: `translateY(0) scale(1) rotate(${degrees}deg)`, offset: 1 },
    ], { duration: 850, easing: "ease-in-out" });
  }

  return (
    <button className="boost" onClick={jump} ref={scene} type="button" aria-label={notes[count % notes.length] + " Give Boost, our blue studio mascot, a spin"}>
      <span ref={figure} className="boost-body">
        <picture>
          <source type="image/avif" media="(max-width: 740px)"
            srcSet="/studio/boost-632.avif 632w, /studio/boost-800.avif 800w"
            sizes="(max-width: 495px) 75vw, 370px" />
          <source type="image/avif"
            srcSet="/studio/boost-632.avif 632w, /studio/boost-800.avif 800w, /studio/boost-1140.avif 1140w"
            sizes="(max-width: 1060px) 40vw, (max-width: 1575px) 38.3vw, 604px" />
          <source media="(max-width: 740px)" srcSet="/studio/boost-small.webp" />
          <Image src="/studio/boost.webp" alt="" width={1320} height={1320} fetchPriority="high" loading="eager" unoptimized />
        </picture>
        <span className="pupil left"><Image src="/studio/pupil.webp" alt="" width={224} height={224} loading="eager" unoptimized /></span>
        <span className="pupil right"><Image src="/studio/pupil.webp" alt="" width={224} height={224} loading="eager" unoptimized /></span>
      </span>
      <span className="boost-note"><CornerLeftUp aria-hidden="true" /> <span aria-live="polite">{notes[count % notes.length]}</span></span>
    </button>
  );
}
