import { notFound } from "next/navigation";
import Link from "next/link";
import { comparisons } from "@/lib/comparisons-data";
import { origin, pageMeta } from "@/lib/site";
import { Action, Breadcrumbs, Intro, Label, NextStep, Questions, Rows } from "@/components/shared";
import { DecisionGuide } from "@/components/decision-guide";
import { JsonLd } from "@/components/json-ld";
import { siteUpdated } from "@/lib/structured-data";

type Props = { params: Promise<{slug:string}> };

export const dynamicParams = false;

export function generateStaticParams() {
  return comparisons.map(({slug}) => ({slug}));
}

export async function generateMetadata({params}: Props) {
  const {slug} = await params;
  const guide = comparisons.find(g => g.slug === slug);
  return guide && pageMeta("/compare/"+slug,guide.names.join(" vs "),guide.summary);
}

export default async function ComparisonPage({ params }: Props) {
  const {slug} = await params;
  const guide = comparisons.find(g => g.slug === slug);
  if(!guide) notFound();
  const [a,b] = guide.names;
  const title = guide.names.join(" vs ");

  return (
    <>
      <Breadcrumbs items={[["Comparisons","/compare"],[title,"/compare/"+slug]]}/>
      <JsonLd data={{
        "@context":"https://schema.org", "@type":"Article", headline:title, description:guide.summary,
        inLanguage:"en-CA", datePublished:siteUpdated, dateModified:siteUpdated,
        about:guide.names.map(name => ({ "@type":"Thing", name })),
        mainEntityOfPage:origin + "/compare/" + slug, author:{"@id":origin+"/#organization"},
        publisher:{"@id":origin+"/#organization"}, image:origin+"/share/compare--" + slug + ".jpg",
      }}/>
      <Intro className="compare-intro" label={<Link href="/compare">Comparison guides</Link>}
        title={<>{a} <em>vs</em> {b}</>}
        actions={<Action href="#compare" kind="link" arrow="down">Compare side by side</Action>}>
        <p>{guide.summary}</p>
      </Intro>
      <DecisionGuide question={guide.question} choices={guide.choices}/>
      <section className="wrap section side-by-side" id="compare">
        <h2>Side by <em>side.</em></h2>
        <table>
          <caption className="sr-only">{title} by feature</caption>
          <thead><tr><th scope="col">Consideration</th><th scope="col">{a}</th><th scope="col">{b}</th></tr></thead>
          <tbody>
            {guide.rows.map(([name,first,second]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td><strong aria-hidden="true">{a}</strong>{first}</td>
                <td><strong aria-hidden="true">{b}</strong>{second}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="guide-exercise">
          <Label>How to decide</Label>
          <div><h3>{guide.test[0]}</h3><p>{guide.test[1]}</p>
            <Action href={guide.service[1]} kind="link">{guide.service[0]}</Action>
          </div>
        </div>
      </section>
      <section className="wrap section split">
        <div><Label>Our take</Label><h2>Where we <em>land.</em></h2></div>
        <div className="prose"><p className="lead-paragraph">{guide.ourTake}</p></div>
      </section>
      <Questions entries={guide.faqs}/>
      <section className="wrap section split regional-links">
        <h2>More <em>guides.</em></h2>
        <Rows items={comparisons.filter(c => c !== guide).map(c => [c.names.join(" vs "),"/compare/"+c.slug])} />
      </section>
      <NextStep>Let’s talk it <em>through.</em></NextStep>
    </>
  );
}
