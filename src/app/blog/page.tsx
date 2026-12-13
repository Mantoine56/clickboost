import { randomUUID } from "node:crypto";
import Link from "next/link";
import { articles, articleTopics } from "@/lib/blog-data";
import { Breadcrumbs, Intro, NextStep, Action } from "@/components/shared";
import { JournalRows } from "@/components/journal";
import { InquiryForm } from "@/components/inquiry-form";
import { JsonLd } from "@/components/json-ld";
import { origin, pageMeta } from "@/lib/site";
import { isPreview } from "@/lib/deployment";

export const metadata = {
  ...pageMeta("/blog", "Studio journal — web design, SEO & AI", "Practical advice from the ClickBoost team in Ottawa on choosing an agency, building a website, improving local SEO and using AI responsibly."),
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/feed.xml" } },
};

type Props = { searchParams: Promise<{ topic?: string; status?: string }> };

export default async function Journal({ searchParams }: Props) {
  const { topic, status } = await searchParams;
  const active = typeof topic === "string" && Object.hasOwn(articleTopics, topic) ? topic as keyof typeof articleTopics : null;
  const posts = active ? articles.filter(p => p.topic === active) : articles;
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Blog", name: "ClickBoost Studio Journal", url: origin + "/blog",
        blogPost: posts.map(p => ({ "@type":"BlogPosting", headline:p.title, url:origin + "/blog/" + p.slug, datePublished:p.publishDate })),
      }}/>
      <Breadcrumbs items={[["Journal","/blog"]]}/>
      <Intro label="Ideas & guides" title={<>Studio <em>journal.</em></>}>
        <p>Field notes for people making decisions about websites, search and software. Start with a question you’re facing.</p>
      </Intro>
      <section className="wrap journal-index">
        <nav aria-label="Filter articles" className="filters">
          <Link href="/blog" scroll={false} aria-current={!active ? "page" : undefined}>All articles</Link>
          {Object.entries(articleTopics).map(([key, label]) => (
            <Link href={"/blog?topic=" + key} key={key} scroll={false} aria-current={active === key ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <h2 className="sr-only" aria-live="polite">{posts.length} {active && articleTopics[active]} {posts.length === 1 ? "article" : "articles"}</h2>
        <JournalRows posts={posts}/>
        <div className="journal-extra">
          <Action href="/compare" kind="link">Browse comparison guides</Action>
          <a className="text-link" href="/blog/feed.xml">RSS feed</a>
        </div>
      </section>
      <section id="updates" className="updates">
        <div className="wrap split section">
          <div>
            <h2>Journal <em>updates.</em></h2>
            <p>Ask the studio to email you about new articles. We’ll confirm your address before adding you. You can opt out by email. <Link href="/privacy" className="text-link">Privacy policy</Link></p>
          </div>
          <InquiryForm initialService="journal" failed={status === "failed"} requestId={randomUUID()} preview={isPreview()}/>
        </div>
      </section>
      <NextStep/>
    </>
  );
}
