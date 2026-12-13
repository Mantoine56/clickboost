"use client";

import Image from "next/image";
import { useRef } from "react";

// An optional light tilt follows a mouse or pen. No loops, scroll listeners
// or touch capture. A keyboard user gets the same still as a reduced-motion user.
export function Miniature({ name, hero, alt = "" }: { name: string; hero: boolean; alt?: string }) {
  const frame = useRef(0);
  function follow(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch" || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    const el = event.currentTarget;
    const { clientX, clientY } = event;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - .5;
      const y = (clientY - rect.top) / rect.height - .5;
      el.style.setProperty("--tilt-x", -y * 11 + "deg");
      el.style.setProperty("--tilt-y", x * 14 + "deg");
      el.style.setProperty("--roll", x * 6 + "deg");
    });
  }
  function reset(event: React.PointerEvent<HTMLDivElement>) {
    cancelAnimationFrame(frame.current);
    for (const name of ["--tilt-x", "--tilt-y", "--roll"]) event.currentTarget.style.removeProperty(name);
  }
  const city = name === "ottawa";
  return (
    <div className={"studio-art" + (city ? " ottawa-art" : "")} onPointerMove={follow} onPointerLeave={reset} onPointerCancel={reset}>
      <Image src={"/studio/" + name + ".webp"} alt={alt} width={city ? 1200 : 1120} height={city ? 1080 : 941}
        loading={hero ? "eager" : "lazy"} fetchPriority={hero ? "high" : "auto"} unoptimized />
    </div>
  );
}
