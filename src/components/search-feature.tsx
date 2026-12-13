import { Miniature } from "./miniature";
import { ReviewStart } from "./review-start";
import { Action, Label } from "./shared";

export function StudioArt({ name, hero = true }: { name: string; hero?: boolean }) {
  return <Miniature name={name} hero={hero} />;
}

export function SearchFeature({ intake = false }: { intake?: boolean }) {
  return (
    <section className="review-feature">
      <div className="wrap">
        <StudioArt name="search" hero={false} />
        <div>
          <Label>Search &amp; Conversion Review</Label>
          <h2>Clicks coming in.<br /> Phone <em>still quiet?</em></h2>
          <p>We find searches and pages that cost you good inquiries, rank the fixes, make the changes you approve and check the results.</p>
          {intake && <ReviewStart />}
          <div className="actions">
            <Action href="/search-review" kind={intake ? "link" : "blue"}>Explore the review</Action>
            <Action href="/search-review/sample" kind="link" arrow="right">Sample audit</Action>
          </div>
        </div>
      </div>
    </section>
  );
}
