import type { MetadataRoute } from "next";
import { origin } from "@/lib/site";

const aiSearchBots = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "PerplexityBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/"] },
      ...aiSearchBots.map(userAgent => ({ userAgent, allow: "/", disallow: ["/api/"] })),
    ],
    sitemap: origin + "/sitemap.xml",
  };
}
