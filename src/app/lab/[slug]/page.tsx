import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Action, Breadcrumbs, Label, NextStep } from "@/components/shared";
import { ExperimentPlayer } from "@/components/lab/player";
import { experiments } from "@/lib/lab";
import { origin, pageMeta } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return experiments.map(({slug}) => ({slug}));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = experiments.find(e => e.slug === slug);
  const title = slug === "taycan" ? "2020 Porsche Taycan 4S in 3D" : item?.title;
  return item && pageMeta("/lab/" + slug, title + " — ClickBoost Lab", item.intro);
}

export default async function LabDetail({ params }: Props) {
  const { slug } = await params;
  const item = experiments.find(e => e.slug === slug);
  if (!item) notFound();
  const next = experiments[(experiments.indexOf(item)+1) % experiments.length];
  return (
    <>
      <Breadcrumbs items={[["Lab","/lab"], [item.title, "/lab/" + slug]]} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CreativeWork", name: item.title, description: item.intro,
        url: origin + "/lab/" + slug, creator: { "@id": origin + "/#organization" }, image: origin + item.image,
      }}/>
      <article className={"wrap lab-detail" + (slug === "taycan" ? " showroom-detail" : "")}>
        <div className="lab-heading">
          <div><Label><Link href="/lab">Lab</Link> / {item.category}</Label><h1>{item.title}<em>.</em></h1></div>
          <p>{item.intro}</p>
        </div>
        <div data-experiment={item.slug}><ExperimentPlayer slug={item.slug}/></div>
        <noscript>
          <div className="still-demo">
            <Image src={item.image} width={920} height={570} alt={slug === "taycan" ? "Dolomite Silver Taycan 4S on black and machined silver summer wheels" : item.title + " demo preview"} unoptimized/>
            {slug === "taycan" && <details><summary>See the winter wheels</summary>
              <Image src="/lab/taycan/winter-profile.webp" width={920} height={570} alt="Side view of the same Taycan on gold 20-inch winter wheels" unoptimized/>
            </details>}
            <p>Enable JavaScript for the controls. You can still read about this experiment below.</p>
          </div>
        </noscript>
        <div className="lab-caption">
          <div>
            <h2>{slug === "taycan" ? <>From the <em>photographs.</em></> : "Behind the demo"}</h2>
            <p>{item.note}</p>
            {slug === "taycan" && <p>This independent visual study approximates the car’s shape and finish. Porsche has no affiliation with this experiment.</p>}
          </div>
          {slug === "taycan" && <figure className="showroom-profile">
            <Image src="/lab/profile-winter.svg" unoptimized alt="Illustration of the Taycan’s side profile, sloping roofline and gold wheels" width={1080} height={360}/>
            <figcaption><span>4S · side elevation</span><span>2,900 mm wheelbase</span></figcaption>
          </figure>}
          <div className="lab-references">
            <Action href={item.related[1]} kind="link">{item.related[0]}</Action>
            {item.service==="search-review" && <Action href="/search-review" kind="link">Explore the review</Action>}
          </div>
        </div>
        <div className="lab-next">
          <Action href="/lab" kind="link">All experiments</Action>
          <Action href={"/lab/" + next.slug} arrow="right" kind="link">{next.title}</Action>
        </div>
      </article>
      <NextStep href={"/contact?service=" + item.service + "&from=lab-" + item.slug} label={item.cta}>
        {item.question[0]} <em>{item.question[1]}</em>
      </NextStep>
    </>
  );
}
