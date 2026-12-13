import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Action, Breadcrumbs, Label, NextStep } from "@/components/shared";
import { ProjectDecision } from "@/components/project-decisions";
import { HighTiesReel } from "@/components/high-ties-reel";
import { ProjectCover } from "@/components/projects";
import { JsonLd } from "@/components/json-ld";
import { origin, pageMeta, serviceLinks } from "@/lib/site";
import { projects, projectFor } from "@/lib/portfolio-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = projectFor(slug);
  if (!project) return {};
  return pageMeta("/portfolio/" + slug, project.title + " — " + project.discipline, project.description);
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = projectFor(slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const service = serviceLinks.find(s => s.slug === project.service)!;
  const { title, description, screen, photos, experiment, site } = project;

  return (
    <>
      <Breadcrumbs items={[["Work", "/portfolio"], [title, "/portfolio/" + slug]]} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CreativeWork", name: title, description,
        url: origin + "/portfolio/" + slug, creator: { "@id": origin + "/#organization" },
        image: origin + "/work/" + project.cover + ".webp",
      }} />
      <article className="wrap case">
        <div className="case-hero">
          <div>
            <Label><Link href="/portfolio">All work</Link> / {project.discipline}</Label>
            <h1>{title}<em>.</em></h1>
            <p className="lede">{description}</p>
            <div className="actions">
              {experiment && <Action href={experiment.href} kind="blue" arrow="right">Try the demo</Action>}
              {site && <a className="action action-link" href={site} target="_blank" rel="noreferrer">
                <span>Visit website<span className="sr-only"> (opens in a new tab)</span></span><ArrowUpRight aria-hidden="true" />
              </a>}
              {!site && !experiment && <Action href={"/services/" + project.service} kind="link">{service.name}</Action>}
            </div>
          </div>
          <figure>
            <ProjectCover project={project} priority />
          </figure>
        </div>
        <section className="section split story">
          <div>
            <h2>{project.headline}</h2>
            <ul className="tags">{project.tools.map(t => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="prose">
            <p className="lead-paragraph">{project.problem}</p>
            {project.decisions.map(([heading, text]) => <div key={heading}><h3>{heading}</h3><p>{text}</p></div>)}
          </div>
        </section>
        {["mariouomo", "high-ties", "spec-bot"].includes(slug) && <ProjectDecision slug={slug}/>}
        {screen && (
          <figure className="case-screen">
            <Image src={"/work/" + screen + ".webp"} alt={title + " public homepage on desktop"} width={1440} height={1000} sizes="(min-width: 1400px) 1110px, 80vw" />
            <figcaption>{title} <span>Public website · December 2026</span></figcaption>
          </figure>
        )}
        {photos && <div className={`case-photos photos-${photos.length}`}>
          {photos.map(([file, alt]) => <div key={file}><Image src={"/work/" + file + ".webp"} alt={alt} fill sizes="(max-width: 740px) 90vw, 58vw" /></div>)}
        </div>}
        {slug === "high-ties" && <HighTiesReel compact/>}
        {experiment && (
          <section className="case-experiment">
            <div>
              <Label>In the Lab</Label>
              <h2>{experiment.title}</h2><p>{experiment.text}</p>
            </div>
            <Action href={experiment.href} kind="blue">Open demo</Action>
          </section>
        )}
        <nav className="case-next" aria-label="More work">
          <Action kind="link" href={"/services/" + project.service}>{service.name}</Action>
          <Link href={"/portfolio/" + next.slug}>Next project <strong>{next.title}</strong><ArrowUpRight aria-hidden="true"/></Link>
        </nav>
      </article>
      <NextStep href={"/contact?service=" + project.service + "&from=work-" + slug} label="Discuss a similar project">Planning something <em>similar?</em></NextStep>
    </>
  );
}
