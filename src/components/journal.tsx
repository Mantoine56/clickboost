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

export function RecentArticles({ current }: { current?: Article }) {
  const related = articles.filter(post => current !== post);
  const sorted = current
    ? [...related.filter(p => p.topic === current.topic), ...related.filter(p => p.topic !== current.topic)]
    : [articles[0], articles[1], articles[5]];
  return (
    <section className="wrap section recent-articles">
      <SectionHead link="All articles" href="/blog">
        {current ? <>Keep <em>reading.</em></> : <>Studio <em>journal.</em></>}
      </SectionHead>
      <JournalRows posts={sorted.slice(0,current ? 2 : 3)}/>
    </section>
  );
}
