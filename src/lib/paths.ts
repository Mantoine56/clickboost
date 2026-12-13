import { industryLinks, serviceLinks } from "./site";
import { articles } from "./blog-data";
import { cities } from "./cities-data";
import { comparisons } from "./comparisons-data";
import { experiments } from "./lab";
import { projects } from "./portfolio-data";

// Share the exact same public path allow-list for indexing and attribution.
// Only the strings, never the page content, are passed to the client.
export const publicPaths = [
  "/", "/about", "/contact", "/privacy", "/terms", "/search-review", "/search-review/sample",
  "/portfolio", ...projects.map(p => "/portfolio/" + p.slug),
  "/services", ...serviceLinks.map(s => "/services/" + s.slug),
  "/industries", ...industryLinks.map(i => "/industries/" + i.slug),
  "/lab", ...experiments.map(e => "/lab/" + e.slug),
  "/compare", ...comparisons.map(c => "/compare/" + c.slug),
  "/blog", ...articles.map(a => "/blog/" + a.slug),
  "/locations", ...cities.flatMap(c => [
    "/" + c.slug, ...serviceLinks.map(s => "/" + c.slug + "/" + s.slug),
  ]),
];

export function publicSource(input: unknown) {
  return typeof input === "string" && publicPaths.includes(input) ? input : undefined;
}

export function briefReference(input: unknown) {
  if (typeof input !== "string") return;
  const demo = experiments.find(e => "lab-" + e.slug === input);
  if (demo) return { id: input, label: "Lab · " + demo.title, path: "/lab/" + demo.slug };
  const work = projects.find(p => "work-" + p.slug === input);
  if (work) return { id: input, label: "Project · " + work.title, path: "/portfolio/" + work.slug };
}
