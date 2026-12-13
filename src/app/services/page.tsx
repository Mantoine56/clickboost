import { Action, Breadcrumbs, Intro, NextStep, Rows } from "@/components/shared";
import { JsonLd } from "@/components/json-ld";
import { SearchFeature } from "@/components/search-feature";
import { ServiceList } from "@/components/service-list";
import { services } from "@/lib/services-data";
import { industryLinks, pageMeta } from "@/lib/site";
import { itemListSchema } from "@/lib/structured-data";

export const metadata = pageMeta("/services", "Web development, SEO, apps & AI services", "Explore ClickBoost’s digital services in Ottawa, from a better website and search visibility to Shopify, WordPress, custom software and AI tools.");

export default function ServicesPage() {
  return (
    <>
      <Breadcrumbs items={[["Services", "/services"]]} />
      <JsonLd data={itemListSchema("ClickBoost Digital Services", "/services", [
        ...services.map(s => ({ name: s.name, path: "/services/" + s.slug, description: s.summary })),
        { name: "Search & Conversion Review", path: "/search-review", description: "Ranked search and landing page conversion audit with approved implementation." },
      ])} />
      <Intro label="Services" title={<>What we <em>build.</em></>} actions={<Action href="/contact" kind="blue">Talk to the studio</Action>}>
        <p>Start with the part that needs to work better. We can help someone find your business, book a visit or do a whole day’s work in an app.</p>
      </Intro>
      <ServiceList all />
      <SearchFeature />
      <section className="section wrap split">
        <h2>Built around <em>your industry.</em></h2>
        <Rows items={industryLinks.map(s => [s.name, "/industries/" + s.slug])} />
      </section>
      <NextStep/>
    </>
  );
}
