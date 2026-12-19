import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { articles, articleTopics, minutesToRead, type Article } from "@/lib/blog-data";
import { formatDate } from "@/lib/site";
import { SectionHead } from "./shared";

export function JournalRows({ posts }: { posts: Article[] }) {
  return (
    <ul className="journal-rows">
      {posts.map(article => (
        <li key={article.slug}>
          <Link href={"/blog/" + article.slug}>
            <div className={"journal-art art-" + article.art}>
              <Image src={"/studio/" + article.art + ".webp"} alt="" fill sizes="(max-width:740px) 24vw, 15vw"/>
            </div>
            <div>
              <p className="journal-info">
                <span>{articleTopics[article.topic]}</span>
                <time dateTime={article.publishDate}>{formatDate(article.publishDate)}</time>
                <span>{minutesToRead(article)} min read</span>
              </p>
              <h3>{article.title}</h3>
            </div>
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function featuredArticles(limit: number) {
  const picked: Article[] = [];
  const seen = new Set<Article["topic"]>();
  for (const post of articles) {
    if (picked.length === limit) break;
    if (!seen.has(post.topic)) {
      seen.add(post.topic);
      picked.push(post);
    }
  }
  for (const post of articles) {
    if (picked.length === limit) break;
    if (!picked.includes(post)) picked.push(post);
  }
  return picked;
}

export function RecentArticles({ current }: { current?: Article }) {
  const related = articles.filter(post => current !== post);
  const idx = current ? articles.indexOf(current) : -1;
  const rotated = idx >= 0 ? [...articles.slice(idx + 1), ...articles.slice(0, idx)] : related;
  const sorted = current
    ? [...rotated.filter(p => p.topic === current.topic), ...rotated.filter(p => p.topic !== current.topic)]
    : featuredArticles(3);
  return (
    <section className="wrap section recent-articles">
      <SectionHead link="All articles" href="/blog">
        {current ? <>Keep <em>reading.</em></> : <>Studio <em>journal.</em></>}
      </SectionHead>
      <JournalRows posts={sorted.slice(0,current ? 2 : 3)}/>
    </section>
  );
}
