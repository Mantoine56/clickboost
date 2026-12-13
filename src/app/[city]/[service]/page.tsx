import { notFound } from "next/navigation";
import Link from "next/link";
import { Action, Breadcrumbs, Intro, Label, NextStep, Rows } from "@/components/shared";
import { JsonLd } from "@/components/json-ld";
import { StudioArt } from "@/components/search-feature";
import { ProjectCard } from "@/components/projects";
import { cities, getCityBySlug } from "@/lib/cities-data";
import { projectFor } from "@/lib/portfolio-data";
import { findService, services } from "@/lib/services-data";
import { pageMeta } from "@/lib/site";
import { serviceSchema } from "@/lib/structured-data";

type Props = { params: Promise<{ city: string; service: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cities.flatMap(city => services.map(service => ({ city: city.slug, service: service.slug })));
}

async function details(params: Props["params"]) {
  const path = await params;
  const city = getCityBySlug(path.city);
  const service = findService(path.service);
  if (!city || !service) notFound();
  const example = city.examples[service.slug];
  const name = service.slug === "seo" ? "SEO" : service.name;
  const url = "/" + city.slug + "/" + service.slug;
  return { city, service, example, name, url, summary: city.summaries[service.slug] };
}

export async function generateMetadata({ params }: Props) {
  const { city, service, name, url, summary } = await details(params);
  const localTitle = service.slug === "seo" ? "Local SEO in " + city.name + " for service businesses"
    : service.slug === "web-development" ? city.name + " web design & development"
    : name + " for " + city.name + " businesses";
  return pageMeta(url, localTitle, summary);
}

export default async function CityService({ params }: Props) {
  const { city, service, name, example, url, summary } = await details(params);
  const [slug, connection] = city.proof[service.slug];
  const project = projectFor(slug)!;
  const review = service.slug === "seo";
  const action = "/contact?service=" + service.slug;
  return (
    <>
      <Breadcrumbs items={[["Locations","/locations"], [city.name,"/" + city.slug], [name, url]]}/>
      <JsonLd data={serviceSchema(name + " in " + city.name, summary, url,city.name)} />
      <Intro label={<><Link href={"/" + city.slug}>{city.name}</Link> / {city.province}</>}
        title={<>{name} in <em>{city.name}.</em></>} className="city-intro" art={<StudioArt name={service.art}/>}
        actions={<>
          <Action href={review ? "/search-review" : action} kind="blue">{review ? "Explore the review" : "Start a project"}</Action>
          <Action href={"/services/" + service.slug} kind="link">Our approach</Action>
        </>}>
        <p>{summary}</p>
      </Intro>
      <div className="regional-note">
        <section className="wrap section split">
          <div><Label>Local example</Label><h2>{example[0]}</h2></div>
          <div className="prose">
            <p>{example[1]}</p>
            <h3>How we prove it works</h3>
            <p>{example[2]}</p>
          </div>
        </section>
      </div>
      <section className="wrap split section local-project">
        <div><Label>Related studio work</Label><h2>{project.headline}</h2>
          <p className="lede">{connection}</p></div>
        <ProjectCard project={project}/>
      </section>
      <section className="wrap section split regional-links">
        <div><h2>More in <em>{city.name}.</em></h2>
          <p>Our studio is in Ottawa. {city.slug === "ottawa" ? "Explore more of our work in the city." : "We work remotely across Canada and the US."}</p></div>
        <Rows items={services.filter(s => s.slug !== service.slug).map(s => [s.name, "/" + city.slug + "/" + s.slug])} />
      </section>
      <NextStep href={action}/>
    </>
  );
}
