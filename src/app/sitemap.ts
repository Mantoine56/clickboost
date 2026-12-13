import type { MetadataRoute } from "next";
import { origin } from "@/lib/site";
import { publicPaths } from "@/lib/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map(path => ({ url: new URL(path, origin).href }));
}
