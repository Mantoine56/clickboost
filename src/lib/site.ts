import type { Metadata } from "next";

export const origin = "https://clickboost.ca";
export const contact = {
  email: "antoine@clickboost.ca",
  tel: "+16138944632",
  phone: "613 894 4632",
};

export const serviceLinks = [
  { slug: "web-development", name: "Web design & development" },
  { slug: "seo", name: "Search engine optimization" },
  { slug: "app-development", name: "App development" },
  { slug: "ai-implementation", name: "AI implementation" },
  { slug: "wordpress", name: "WordPress" },
  { slug: "shopify", name: "Shopify" },
] as const;

export type ServiceSlug = (typeof serviceLinks)[number]["slug"];

export const industryLinks = [
  { slug: "healthcare", name: "Healthcare & wellness" },
  { slug: "legal", name: "Law firms" },
  { slug: "ecommerce", name: "E-commerce & retail" },
  { slug: "real-estate", name: "Real estate" },
] as const;

export const reviewUrl = "/contact?service=search-review";

export function pageMeta(path: string, title: string, description: string, published?: string): Metadata {
  const fullTitle = title.includes("ClickBoost") ? title : `${title} | ClickBoost`;
  const image = published ? `${path}/opengraph-image` : path === "/" ? "/opengraph-image"
    : "/share/" + path.slice(1).replaceAll("/", "--") + ".jpg";
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: path },
    openGraph: {
      ...(published ? { type: "article", publishedTime: published, authors: ["ClickBoost"] } : { type: "website" }),
      title: fullTitle,
      description,
      url: path,
      siteName: "ClickBoost",
      locale: "en_CA",
      images: [{ url: image, width: 1200, height: 630, alt: path === "/" ? "ClickBoost, Ottawa digital studio" : title }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image] },
  };
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(date));
}
