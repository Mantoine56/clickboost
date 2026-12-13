import { socialCard } from "@/components/social-card";
import { articleBySlug, articleTopics, articles } from "@/lib/blog-data";

export const alt = "ClickBoost Studio Journal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return articles.map(({slug}) => ({slug}));
}

export default async function Image({params}: {params:Promise<{slug:string}>}) {
  const article=articleBySlug((await params).slug);
  if(!article) return new Response(null,{status:404});
  return socialCard({ title:article.title, topic:articleTopics[article.topic] });
}
