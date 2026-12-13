import Link from "next/link";
import { categories, projects } from "@/lib/portfolio-data";
import { JsonLd } from "@/components/json-ld";
import { ProjectCard } from "@/components/projects";
import { Breadcrumbs, Intro, NextStep } from "@/components/shared";
import { pageMeta } from "@/lib/site";
import { itemListSchema } from "@/lib/structured-data";

export const metadata = pageMeta("/portfolio", "Our work in web design, apps, AI & SEO", "Explore ClickBoost projects, from Ottawa menswear and retail to appointment booking, software and AI. Try our interactive demos.");

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const active = typeof type === "string" && Object.hasOwn(categories, type) ? type as keyof typeof categories : null;
  const results = active ? projects.filter(p => p.type.includes(active)) : projects;
  return (
    <>
      <Breadcrumbs items={[["Work", "/portfolio"]]} />
      <JsonLd data={itemListSchema("ClickBoost Portfolio Case Studies", "/portfolio",
        projects.map(p => ({ name: p.title, path: "/portfolio/" + p.slug, description: p.description })))} />
      <Intro label="Portfolio" title={<>Our <em>work.</em></>}>
        <p>From a tailor’s fitting room to a retailer’s checkout. Meet the businesses, explore the decisions and try the tools.</p>
      </Intro>
      <section className="wrap work-collection" aria-label="Projects">
        <nav className="filters" aria-label="Filter projects">
          <Link href="/portfolio" scroll={false} aria-current={!active ? "page" : undefined}>All work</Link>
          {Object.entries(categories).map(([key, label]) => (
            <Link key={key} href={`/portfolio?type=${key}`} scroll={false} aria-current={active === key ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <h2 className="sr-only" aria-live="polite">{results.length} {active ? categories[active] : "selected"} projects</h2>
        <div className="work-grid">
          {results.map((project, index) => <ProjectCard key={project.slug} project={project} priority={index < 2} />)}
        </div>
      </section>
      <NextStep />
    </>
  );
}
