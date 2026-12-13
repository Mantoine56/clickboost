import { Intro, Rows, NextStep, Breadcrumbs } from "@/components/shared";
import { industries } from "@/lib/industries-data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/industries", "Industries we serve", "See how ClickBoost approaches booking, intake, checkout and search for clinics, law firms, retail businesses and real estate teams.");

export default function Industries() {
  return <>
    <Breadcrumbs items={[["Industries", "/industries"]]} />
    <Intro label="Industries" title={<>What does your <em>customer need?</em></>}>
      <p>A clinic, a shop and a law firm have very different ideas of a useful first visit. Here’s how we design for each one.</p>
    </Intro>
    <div className="wrap industry-list">
      <Rows items={industries.map(i => [i.name, "/industries/" + i.slug, i.summary])}/>
    </div>
    <NextStep>Tell us about <em>your business.</em></NextStep>
  </>;
}
