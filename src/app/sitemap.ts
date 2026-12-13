import type { MetadataRoute } from "next";
import { articles } from "@/lib/blog-data";
import { origin } from "@/lib/site";
import { publicPaths } from "@/lib/paths";
import { siteUpdated } from "@/lib/structured-data";

const articleDates = new Map(articles.map(a => ["/blog/" + a.slug, a.publishDate]));

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.map(path => ({
    url: new URL(path, origin).href,
    lastModified: new Date(articleDates.get(path) ?? siteUpdated),
  }));
}
