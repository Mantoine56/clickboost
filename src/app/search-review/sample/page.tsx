import Link from "next/link";
import { Breadcrumbs, Intro, NextStep } from "@/components/shared";
import { SampleReport } from "@/components/sample-report";
import { pageMeta, reviewUrl } from "@/lib/site";

export const metadata = pageMeta("/search-review/sample", "Sample search & conversion audit", "See a fictional Ottawa tailor’s search audit. Explore priorities, page changes and example checks for completed fitting inquiries.");

export default function SampleAudit() {
  return (
    <div className="sample-page">
      <Breadcrumbs items={[["Search review", "/search-review"], ["Sample audit", "/search-review/sample"]]} />
      <Intro label={<Link href="/search-review">Search &amp; Conversion Review</Link>} title={<>A sample <em>audit.</em></>}>
        <p>Three searches, ranked by what we’d fix first. See the change and how we’d check it.</p>
      </Intro>
      <SampleReport />
      <div className="wrap cross-link sample-study">Try the first recommendation in the Lab. <Link href="/lab/page-redesign" className="text-link">Compare both designs</Link></div>
      <NextStep label="Request a review" href={reviewUrl}>What would we find <em>on your site?</em></NextStep>
    </div>
  );
}
