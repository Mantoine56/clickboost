import { notFound } from "next/navigation";
import Link from "next/link";
import { Action, Breadcrumbs, Intro, Label, NextStep, Rows } from "@/components/shared";
import { JsonLd } from "@/components/json-ld";
import { SelectedWork } from "@/components/projects";
import { StudioArt } from "@/components/search-feature";
import { industries } from "@/lib/industries-data";
import { pageMeta } from "@/lib/site";
import { serviceSchema } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return industries.map(({slug}) => ({slug}));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const industry = industries.find(i => i.slug === slug);
  return industry && pageMeta("/industries/" + slug, "Websites, SEO & apps for " + industry.name.toLowerCase(), industry.summary);
}

export default async function IndustryPage({ params }: Props) {
  const { slug } = await params;
  const industry = industries.find(i => i.slug === slug);
  if (!industry) notFound();
  const { title, art, name, summary, example, needs, next, relevant } = industry;
  return <>
    <Breadcrumbs items={[["Industries","/industries"],[name,"/industries/" + slug]]}/>
    <JsonLd data={serviceSchema("Websites, SEO & apps for " + name, summary, "/industries/" + slug, undefined, name)} />
    <Intro className="service-hero" label={<><Link href="/industries">Industries</Link> / {name}</>}
      title={<>{title[0]} <em>{title[1]}</em></>} art={<StudioArt name={art}/>}
      actions={<Action href="/contact" kind="blue">Plan your project</Action>}>
      <p>{summary}</p>
    </Intro>
    <section className="regional-note">
      <div className="wrap section split">
        <div><Label>How we build it</Label><h2>{example[0]}</h2></div>
        <div><p className="lede">{example[1]}</p><Action kind="link" href={next[1]}>{next[0]}</Action></div>
      </div>
    </section>
    <section className="wrap section split">
      <h2>Where we <em>help.</em></h2>
      <Rows items={needs.map(([heading, body, service]) => [heading, "/services/" + service, body])} />
    </section>
    {relevant && <SelectedWork slugs={relevant} title="Related work"/>}
    <NextStep />
  </>;
}
