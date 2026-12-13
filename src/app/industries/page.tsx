import { Intro, Rows, NextStep, Breadcrumbs } from "@/components/shared";
import { JsonLd } from "@/components/json-ld";
import { industries } from "@/lib/industries-data";
import { pageMeta } from "@/lib/site";
import { itemListSchema } from "@/lib/structured-data";

export const metadata = pageMeta("/industries", "Industries we serve", "See how ClickBoost approaches booking, intake, checkout and search for clinics, law firms, retail businesses and real estate teams.");

export default function Industries() {
  return <>
    <Breadcrumbs items={[["Industries", "/industries"]]} />
    <JsonLd data={itemListSchema("Industries ClickBoost Serves", "/industries",
      industries.map(i => ({ name: i.name, path: "/industries/" + i.slug, description: i.summary })))} />
    <Intro label="Industries" title={<>Built around <em>your customers.</em></>}>
      <p>A clinic, a shop and a law firm have very different ideas of a good first visit. Here’s how we design for each one.</p>
    </Intro>
    <div className="wrap industry-list">
      <Rows items={industries.map(i => [i.name, "/industries/" + i.slug, i.summary])}/>
    </div>
    <NextStep>Tell us about <em>your business.</em></NextStep>
  </>;
}
