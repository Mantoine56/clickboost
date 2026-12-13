import { articles, articleTopics } from "@/lib/blog-data";
import { origin } from "@/lib/site";

export const dynamic = "force-static";

function escape(value: string) {
  return value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
}

export function GET() {
  const items = articles.map(post => {
    const url = origin + "/blog/" + post.slug;
    return `<item>
    <title>${escape(post.title)}</title>
    <link>${url}</link>
    <guid>${url}</guid>
    <category>${escape(articleTopics[post.topic])}</category>
    <description>${escape(post.excerpt)}</description>
    <pubDate>${new Date(post.publishDate).toUTCString()}</pubDate>
  </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>ClickBoost Studio Journal</title>
  <link>${origin}/blog</link>
  <description>Practical guidance on websites, search, software and AI from Ottawa.</description>
  <language>en-CA</language>
  <atom:link href="${origin}/blog/feed.xml" rel="self" type="application/rss+xml"/>
  ${items.join("\n  ")}
</channel>
</rss>`, { headers: { "Content-Type":"application/rss+xml; charset=utf-8" } });
}
