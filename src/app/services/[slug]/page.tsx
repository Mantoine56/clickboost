import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { Action, Breadcrumbs, Intro, NextStep, Questions, Rows } from "@/components/shared";
import { serviceSchema } from "@/lib/structured-data";
import { SelectedWork } from "@/components/projects";
import { SearchFeature, StudioArt } from "@/components/search-feature";
import { services, findService } from "@/lib/services-data";
import { pageMeta } from "@/lib/site";
import { cities } from "@/lib/cities-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map(({slug}) => ({slug}));
}

export async function generateMetadata({ params }: Props) {
  const item = findService((await params).slug);
  if (!item) return {};
  const title = {
    seo: "Technical SEO, search strategy & content",
    "web-development": "Custom web design, development & site migrations",
    "app-development": "Custom web & mobile app development",
    "ai-implementation": "AI implementation & workflow automation",
    wordpress: "WordPress design, development & maintenance",
    shopify: "Shopify development, themes & integrations",
  }[item.slug];
  return pageMeta("/services/" + item.slug, title, item.summary);
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) notFound();
  const { title, name, summary, art, related, questions, proof, scope } = service;
  const demonstration = {
    seo: ["Trace a booking", "/lab/page-redesign?step=booking"],
    "web-development": ["Compare two designs", "/lab/page-redesign"],
    "app-development": ["Run a pickup order", "/lab/store-pickup"],
    "ai-implementation": ["Try inbox triage", "/lab/brief-builder"],
    wordpress: ["Compare two layouts", "/lab/page-redesign"],
    shopify: ["Try store pickup", "/lab/store-pickup"],
  }[service.slug];
  const regionalLabel = {
    seo: "SEO",
    "web-development": "Web development",
    "app-development": "App development",
    "ai-implementation": "AI implementation",
    wordpress: "WordPress",
    shopify: "Shopify",
  }[service.slug];
  const seo = slug === "seo";
  const contact = "/contact?service=" + slug;

  return (
    <>
      <Breadcrumbs items={[["Services", "/services"], [name, "/services/" + slug]]} />
      <JsonLd data={serviceSchema(name,summary,"/services/" + slug)} />
      <Intro label={<><Link href="/services">Services</Link> / {name}</>} className="service-hero"
        title={<>{title[0]} <em>{title[1]}</em></>} art={<StudioArt name={art} />}
        actions={<>
          <Action href={seo ? "/search-review" : contact} kind="blue">{seo ? "Explore the review" : "Start a project"}</Action>
          <Action href={demonstration[1]} kind="link" arrow="right">{demonstration[0]}</Action>
        </>}>
        <p>{summary}</p>
      </Intro>
      <section className="section wrap split service-scope">
        <div>
          <h2>How we <em>work.</em></h2>
          <p><Link className="text-link" href={related[1]}>{related[0]}</Link></p>
          <Action href={seo ? contact : "#work"} kind="link" arrow={seo ? "up" : "down"}>{seo ? "Talk SEO" : "Related work"}</Action>
        </div>
        <ol className="steps">
          {scope.map(([heading, text],i) => <li key={heading}>
            <span aria-hidden="true">0{i+1}</span><div><h3>{heading}</h3><p>{text}</p></div>
          </li>)}
        </ol>
      </section>
      {seo && <SearchFeature />}
      <SelectedWork slugs={proof} title="Related work"/>
      <Questions entries={questions}/>
      <section className="wrap section split regional-links">
        <h2>Where we <em>work.</em></h2>
        <Rows items={cities.map(city => [`${regionalLabel} in ${city.name}`, "/" + city.slug + "/" + slug])} />
      </section>
      <NextStep href={contact} />
    </>
  );
}
