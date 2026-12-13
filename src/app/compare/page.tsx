import { Breadcrumbs, Intro, NextStep, Rows } from "@/components/shared";
import { comparisons } from "@/lib/comparisons-data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/compare", "Website, e-commerce, marketing and AI comparisons", "Compare platforms, search strategies and support options. Use a real customer task to decide which approach fits your business.");

export default function Compare() {
  return (
    <>
      <Breadcrumbs items={[["Comparisons","/compare"]]}/>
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
