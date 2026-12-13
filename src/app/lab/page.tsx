import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs, Intro, NextStep } from "@/components/shared";
import { experiments } from "@/lib/lab";
import { pageMeta } from "@/lib/site";
import { itemListSchema } from "@/lib/structured-data";

export const metadata = pageMeta("/lab", "The Lab — Try our interactive work", "Explore ClickBoost’s interactive 3D, AI and design experiments. Spin a Taycan 4S in four paint finishes, style a suit, triage bilingual emails or run a pickup order.");

export default function LabPage() {
  const [showroom, ...studies] = experiments;
  return (
    <>
      <Breadcrumbs items={[["Lab", "/lab"]]}/>
      <JsonLd data={itemListSchema("ClickBoost Interactive Lab", "/lab",
        experiments.map(e => ({ name: e.title, path: "/lab/" + e.slug, description: e.intro })))}/>
      <Intro className="lab-intro" label="ClickBoost Lab" title={<>Go ahead. <em>Play.</em></>}>
        <p>Try the things a screenshot can’t show you. Each experiment opens here, in your browser.</p>
      </Intro>
      <section className="wrap lab-index" aria-label="Experiments">
        <Link className="lab-showcase" href={"/lab/" + showroom.slug} id={showroom.anchor} prefetch={false}>
          <div className="showcase-photo">
            <Image src={showroom.image} alt="" fill loading="eager" fetchPriority="high" sizes="(max-width: 860px) 90vw, (max-width: 1580px) 55vw, 830px" />
          </div>
          <div className="showcase-copy">
            <p className="lab-kicker">01 / {showroom.category}</p>
            <h2>{showroom.title}<em>.</em></h2>
            <p>Four paint finishes. Two sets of wheels. Take a spin around the car and see how the light moves across the paint.</p>
            <span className="action action-light">Open the showroom <ArrowUpRight aria-hidden="true" /></span>
          </div>
        </Link>
        {studies.map(({ title, slug, category, intro, image, anchor }, i) => (
          <Link className={"lab-entry entry-" + slug} href={"/lab/" + slug} key={slug} id={anchor} prefetch={false}>
            <div className="lab-thumb">
              <Image src={image} alt="" fill sizes="(max-width: 740px) 90vw, 28vw" loading={i < 2 ? "eager" : "lazy"}/>
            </div>
            <div>
              <p className="lab-kicker">{String(i+2).padStart(2,"0")} / {category}</p>
              <h2>{title}</h2>
              <p>{intro}</p>
            </div>
            <ArrowUpRight aria-hidden="true"/>
          </Link>
        ))}
      </section>
      <NextStep>Dreaming up a <em>new tool?</em></NextStep>
    </>
  );
}
