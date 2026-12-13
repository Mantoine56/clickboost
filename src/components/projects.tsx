import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/lib/portfolio-data";
import { SectionHead } from "./shared";

export function ProjectCover({ project, priority = false }: { project: Project; priority?: boolean }) {
  const isScreen = project.cover === project.screen;
  return (
    <div className={`project-art art-${project.slug} ${isScreen ? "screen-cover" : ""}`}>
      <Image src={`/work/${project.cover}.webp`} alt={project.alt} fill
        loading={priority ? "eager" : "lazy"} sizes="(max-width: 740px) 90vw, (max-width: 1520px) 44vw, 680px" />
      {project.slug === "klas-studio" && (
        <Image className="project-mark" src="/work/marks/klas.png" alt="" width={281} height={141} unoptimized />
      )}
    </div>
  );
}

export function ProjectCard({ project, priority, task }: { project: Project; priority?: boolean; task?: string }) {
  return (
    <Link href={"/portfolio/" + project.slug} className="project-card">
      <ProjectCover project={project} priority={priority} />
      <div className="project-caption">
        <div><h3>{project.title}</h3><p>{task ?? project.discipline}</p></div>
        <ArrowUpRight aria-hidden="true" />
      </div>
    </Link>
  );
}

const highlights: Record<string, string> = {
  mariouomo: "Style a suit on real cloth before the fitting.",
  "high-ties": "Take an online order through to pickup.",
};

export function SelectedWork({ slugs, title = "Selected work" }: { slugs?: string[]; title?: string }) {
  const featured = slugs ? projects.filter(project => slugs.includes(project.slug)) : projects.slice(0, 2);
  return (
    <section className="wrap section selected" id="work">
      <SectionHead href="/portfolio" link="All work">{title}<em>.</em></SectionHead>
      <div className="work-grid">
        {featured.map(project => <ProjectCard key={project.slug} project={project} task={!slugs ? highlights[project.slug] : undefined} />)}
      </div>
    </section>
  );
}
