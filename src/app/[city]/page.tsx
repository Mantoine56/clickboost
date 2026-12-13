import { OttawaArt } from "@/components/ottawa-art";
import { notFound } from "next/navigation";
import { Action, Breadcrumbs, Intro, NextStep, Rows } from "@/components/shared";
import { ServiceList } from "@/components/service-list";
import { cities, getCityBySlug } from "@/lib/cities-data";
import { pageMeta } from "@/lib/site";
import { SelectedWork } from "@/components/projects";
import Link from "next/link";

type Props = { params: Promise<{ city: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return cities.map(city => ({ city: city.slug }));
}

export async function generateMetadata({ params }: Props) {
  const city = getCityBySlug((await params).city);
  return city ? pageMeta("/" + city.slug, "Web development, SEO, AI & apps in " + city.name, city.intro) : {};
}

export default async function CityPage({ params }: Props) {
  const city = getCityBySlug((await params).city);
  if (!city) notFound();
  return (
    <>
      <Breadcrumbs items={[["Locations","/locations"], [city.name, "/" + city.slug]]}/>
      <Intro className="location-intro" art={city.slug === "ottawa" ? <OttawaArt /> : undefined} label={<><Link href="/locations">Locations</Link> / {city.province}</>} title={<>Digital services<br/> in <em>{city.name}.</em></>}
        actions={<Action href="/contact" kind="blue">Tell us about your project</Action>}>
        <p>{city.intro}</p>
      </Intro>
      <div className="regional-note"><div className="wrap section split">
        <h2>{city.theme}</h2><p className="lede">{city.focus}</p>
      </div></div>
      <ServiceList city={city} all />
      {city.slug === "ottawa" && <SelectedWork slugs={["klas-studio","ribers-suits"]} title="Ottawa projects"/>}
      <section className="wrap section split regional-links">
        <h2>Other <em>cities.</em></h2>
        <Rows items={cities.filter(c => c !== city).map(c => [c.name, "/" + c.slug])}/>
      </section>
      <NextStep />
    </>
  );
}
