import Link from "next/link";
import { Action, Breadcrumbs, Intro, Label, NextStep, Questions } from "@/components/shared";
import { JsonLd } from "@/components/json-ld";
import { StudioArt } from "@/components/search-feature";
import { pageMeta, reviewUrl } from "@/lib/site";
import { serviceSchema } from "@/lib/structured-data";

const description = "Find the Google searches and landing pages losing qualified inquiries. ClickBoost ranks the fixes, implements approved changes and checks what happened.";
export const metadata = pageMeta("/search-review", "Search & Conversion Review", description);

const process = [
  ["Define a good inquiry", "We agree on the service, market and action that matter. For a tailor, that could be a fitting request for a garment the shop actually alters."],
  ["Follow the search", "We compare search terms and landing pages with the actions visitors can take. We test the path on a phone and check whether your site records a completed inquiry."],
  ["Rank the fixes", "Each recommendation names the page, the evidence, the change and a test. We weigh how much the inquiry matters, how confident we are and how much work the fix takes."],
  ["Make the changes you approve", "We agree on the work before editing your site. We implement it, test the links, forms and tracking, and give you a change log with before-and-after evidence."],
  ["Check the outcome", "Once there’s enough comparable data, we revisit the affected pages and count qualified inquiries where possible. We explain changes in traffic, seasonality and any gaps in the evidence before deciding what to do next."],
] as const;

const questions = [
  ["What if I don’t have analytics?", "We can start by walking through your public pages. If nobody can tell when an inquiry succeeds, putting a reliable measurement in place comes first."],
  ["What access do you need?", "Start with a public URL. If you have Search Console or analytics, we can arrange read-only access. We agree separately on the permissions needed to implement changes. Keep passwords, customer records and other private details out of the form."],
  ["Can you tell which search led to a sale?", "Usually we can see search terms for a page and outcomes for that page separately. We can’t reliably match an individual Google search to a particular person. If a booking site only lets us count outgoing clicks, we report them separately from confirmed bookings."],
  ["Does this include a redesign or ongoing SEO?", "We agree on the changes with you before starting. Larger builds, integrations and ongoing SEO get their own scope. The review includes checking what happened after the agreed changes went live."],
  ["Can you guarantee more inquiries?", "No. We can commit to testing the path and reporting what the evidence supports. If volumes are low or the outcome is unclear, we’ll say so and explain what would help us learn more."],
] as const;

export default function SearchReview() {
  return (
    <>
      <Breadcrumbs items={[["Search & Conversion Review", "/search-review"]]} />
      <JsonLd data={serviceSchema("Search & Conversion Review", description, "/search-review")} />
      <Intro label="Search & Conversion Review" className="review-intro" art={<StudioArt name="search" />}
        title={<>Where do your <em>inquiries go?</em></>}
        actions={<><Action href={reviewUrl} kind="blue">Request a review</Action>
          <Action href="/search-review/sample" kind="link" arrow="right">See a sample audit</Action></>}>
        <p>We find the Google searches and pages where you lose qualified inquiries, prioritize fixes, make the changes you approve and check the outcome.</p>
        <p className="first-reply"><strong>Our first reply</strong> will name a customer path worth checking and what we can measure.</p>
      </Intro>
      <section className="review-example">
        <div className="wrap split section">
          <div>
            <Label>Illustrative example</Label>
            <h2>They need a fitting. Your page sells a <em>new suit.</em></h2>
            <p>A tailor appears for “suit alterations Ottawa” but the result leads to a wedding collection. The only obvious next step is shopping for a new suit.</p>
            <Action href="/search-review/sample" kind="link">Open the sample audit</Action>
          </div>
          <div className="review-note">
            <span className="hand-note">What we’d change</span>
            <h3>Give alterations their own way in.</h3>
            <p>Link to the right fitting page from the collection. Say which garments the shop accepts and where customers can bring them.</p>
            <hr/>
            <p><strong>How we’d check</strong></p>
            <p>Submit a test request on a phone. Then compare qualified fitting inquiries from the affected pages with the starting point.</p>
          </div>
        </div>
      </section>
      <section className="wrap section split review-process">
        <h2>From a search to a <em>real inquiry.</em></h2>
        <ol className="steps">
          {process.map(([title, body], i) => (
            <li key={title}><span aria-hidden="true">0{i + 1}</span><div><h3>{title}</h3><p>{body}</p></div></li>
          ))}
        </ol>
      </section>
      <Questions entries={questions} />
      <div className="wrap cross-link">Planning a broader search strategy? <Link href="/services/seo" className="text-link">Explore SEO services</Link></div>
      <NextStep label="Request a review" href={reviewUrl}>Show us where to <em>look.</em></NextStep>
    </>
  );
}
