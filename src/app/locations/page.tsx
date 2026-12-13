import { Breadcrumbs, Intro, NextStep, Rows } from "@/components/shared";
import { cities } from "@/lib/cities-data";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/locations", "Locations we serve in Canada", "Based in Ottawa, ClickBoost works with businesses in Toronto, Montréal, Vancouver, Calgary and beyond on websites, SEO, AI tools and custom apps.");

export default function Locations() {
  return (
    <>
      <Breadcrumbs items={[["Locations", "/locations"]]} />
      <Intro label="Locations" title={<>Based in <em>Ottawa.</em><br/> Working across Canada.</>}>
        <p>We work remotely with businesses across Canada and the United States. These city guides show how the same tools can answer different local needs.</p>
      </Intro>
      <section className="wrap section split regional-links">
        <h2>Canadian cities</h2>
        <Rows items={cities.map(city => [city.name, "/" + city.slug, city.province])} />
      </section>
      <NextStep>Somewhere <em>else?</em></NextStep>
    </>
  );
}
