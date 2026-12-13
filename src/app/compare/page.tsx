import { Breadcrumbs, Intro, NextStep, Rows } from "@/components/shared";
import { JsonLd } from "@/components/json-ld";
import { comparisons } from "@/lib/comparisons-data";
import { pageMeta } from "@/lib/site";
import { itemListSchema } from "@/lib/structured-data";

export const metadata = pageMeta("/compare", "Website, e-commerce, marketing and AI comparisons", "Compare platforms, search strategies and support options. Use a real customer task to decide which approach fits your business.");

export default function Compare() {
  return (
    <>
      <Breadcrumbs items={[["Comparisons","/compare"]]}/>
      <JsonLd data={itemListSchema("ClickBoost Comparison Guides", "/compare",
        comparisons.map(c => ({ name: c.names.join(" vs "), path: "/compare/" + c.slug, description: c.summary })))}/>
      <Intro label="Comparison guides" title={<>Choose with <em>confidence.</em></>}>
        <p>Start with the job you need to do. Each guide shows where two approaches differ and gives you a practical test to try.</p>
      </Intro>
      <div className="wrap industry-list">
        <Rows items={comparisons.map(c => [c.names.join(" vs "),"/compare/"+c.slug,c.summary])} />
      </div>
      <NextStep>Need a <em>second opinion?</em></NextStep>
    </>
  );
}
