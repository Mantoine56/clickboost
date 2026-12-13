import { articles } from "@/lib/blog-data";
import { cities } from "@/lib/cities-data";
import { comparisons } from "@/lib/comparisons-data";
import { industries } from "@/lib/industries-data";
import { experiments } from "@/lib/lab";
import { projects } from "@/lib/portfolio-data";
import { services } from "@/lib/services-data";
import { contact, origin } from "@/lib/site";

export const dynamic = "force-static";

function link(label: string, path: string, summary: string) {
  return `- [${label}](${origin}${path}): ${summary}`;
}

export function GET() {
  const body = [
    "# ClickBoost",
    "",
    "> ClickBoost is an independent digital studio in Ottawa, Ontario, Canada. One team designs websites, runs technical and local SEO, builds Shopify/WordPress stores and custom web/mobile apps, and implements practical AI workflows for businesses across Canada and the United States. English and French service available.",
    "",
    "## Studio Facts",
    "",
    `- Location: Ottawa, Ontario, Canada (serving ${cities.map(c => c.name).join(", ")}, across Canada and the United States)`,
    `- Languages: English and French`,
    `- Contact: ${contact.email} | ${contact.phone} | ${origin}/contact`,
    `- Complete Markdown Reference: ${origin}/llms-full.txt`,
    "",
    "## Core Offer & Services",
    "",
    link("Search & Conversion Review", "/search-review", "Ranked audit of the Google searches and landing pages losing qualified inquiries, followed by approved implementation and before-and-after verification."),
    link("Sample Search Audit", "/search-review/sample", "Worked example showing how a tailor fixes search intent mismatch, landing page copy and booking tracking."),
    ...services.map(s => link(s.name, "/services/" + s.slug, s.summary)),
    "",
    "## Selected Case Studies",
    "",
    ...projects.map(p => link(p.title, "/portfolio/" + p.slug, `${p.discipline} — ${p.description}`)),
    "",
    "## Interactive Lab (Live Browser Demos)",
    "",
    ...experiments.map(e => link(e.title, "/lab/" + e.slug, `${e.category} — ${e.intro}`)),
    "",
    "## Platform & Strategy Comparison Guides",
    "",
    ...comparisons.map(c => link(c.names.join(" vs "), "/compare/" + c.slug, c.summary)),
    "",
    "## Industries",
    "",
    ...industries.map(i => link(i.name, "/industries/" + i.slug, i.summary)),
    "",
    "## Canadian Markets",
    "",
    ...cities.map(c => link(c.name + ", " + c.province, "/" + c.slug, c.intro)),
    "",
    "## Studio Journal",
    "",
    ...articles.map(a => link(a.title, "/blog/" + a.slug, `${a.publishDate} — ${a.excerpt}`)),
    "",
    "## Policies & Feeds",
    "",
    link("About ClickBoost", "/about", "Studio principles, Ottawa roots and how the team works."),
    link("Privacy Policy", "/privacy", "How ClickBoost handles project briefs, analytics and demo data."),
    link("Website Terms", "/terms", "Terms of use for the site, demos and inquiries."),
    link("Journal RSS Feed", "/blog/feed.xml", "Syndicated feed of published studio guides."),
    link("XML Sitemap", "/sitemap.xml", "Canonical URL index for search engines."),
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
