import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, articleBySlug, articleTopics, minutesToRead } from "@/lib/blog-data";
import { legacyHeadings } from "@/lib/legacy-headings";
import { formatDate, origin, pageMeta } from "@/lib/site";
import { postSchema } from "@/lib/structured-data";
import { JsonLd } from "@/components/json-ld";
import { Action, Breadcrumbs, Label, NextStep } from "@/components/shared";
import { RecentArticles } from "@/components/journal";
import { CopyArticle } from "@/components/copy-article";

type Props = { params: Promise<{slug:string}> };

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map(({slug}) => ({slug}));
}

export async function generateMetadata({params}: Props) {
  const post = articleBySlug((await params).slug);
  return post && pageMeta("/blog/" + post.slug,post.title,post.excerpt,post.publishDate);
}

export default async function JournalPost({ params }: Props) {
  const {slug} = await params;
  const post = articleBySlug(slug);
  if(!post) notFound();
  const path = "/blog/" + slug;
  const updated = post.publishDate > "2026-12-12" ? post.publishDate : "2026-12-12";
  const contents = <ol>{post.sections.map(s => <li key={s.id}><a href={"#"+s.id}>{s.heading}</a></li>)}</ol>;
  return (
    <>
      <JsonLd data={postSchema(post)}/>
      <Breadcrumbs items={[["Journal","/blog"], [post.title,path]]}/>
      <article className="wrap story-page">
        <header className="story-title">
          <div>
            <Label><Link href="/blog">Journal</Link> / <Link href={"/blog?topic="+post.topic}>{articleTopics[post.topic]}</Link></Label>
            <h1>{post.title}</h1>
            <p className="journal-info">
              <span>By ClickBoost</span>
              <time dateTime={post.publishDate}>{formatDate(post.publishDate)}</time>
              <span>{minutesToRead(post)} min read</span>
            </p>
          </div>
          <div className={"journal-art art-" + post.art}>
            <Image src={"/studio/" + post.art + ".webp"} alt="" fill loading="eager" sizes="(max-width:740px) 33vw, 26vw"/>
          </div>
        </header>
        <div className="story-layout">
          <div className="story-nav">
            <nav aria-label="In this article">
              <h2>In this article</h2>
              {contents}
              <details><summary>In this article</summary>{contents}</details>
            </nav>
            <CopyArticle url={origin + path}/>
          </div>
          <div className="prose">
            <p className="lead-paragraph">{post.opening}</p>
            {post.sections.map(s => (
              <section key={s.id} id={s.id}>
                <h2 id={legacyHeadings[slug]?.[s.id]}>{s.heading}</h2>
                {s.copy.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {s.list && <ul>{s.list.map(line => <li key={line}>{line}</li>)}</ul>}
              </section>
            ))}
            <div className="story-sources">
              <h2>Further reading</h2>
              {post.links.map(([title,href]) => <Link key={href} href={href} className="text-link">{title}</Link>)}
              <p>Updated <time dateTime={updated}>{formatDate(updated)}</time></p>
            </div>
            <Action kind="blue" href={post.next[1]}>{post.next[0]}</Action>
          </div>
        </div>
      </article>
      <RecentArticles current={post}/>
      <NextStep/>
    </>
  );
}
