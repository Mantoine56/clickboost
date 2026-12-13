"use client";

import dynamic from "next/dynamic";
import type { Experiment } from "@/lib/lab";

const players = {
  // Include the selected demo's initial view in HTML. Heavy scenes load
  // separately, once the browser can check graphics support.
  taycan: dynamic(() => import("./taycan")),
  "brief-builder": dynamic(() => import("./brief-builder")),
  "store-pickup": dynamic(() => import("./store-pickup")),
  "page-redesign": dynamic(() => import("./page-redesign")),
  "suit-studio": dynamic(() => import("./suit-studio")),
  "product-viewer": dynamic(() => import("./product-viewer")),
  "space-tour": dynamic(() => import("./space-tour")),
  "motion": dynamic(() => import("./motion")),
  "booking-path": dynamic(() => import("./booking-path")),
};

export function ExperimentPlayer({ slug }: { slug: Experiment }) {
  const Player = players[slug];
  return <Player/>;
}
