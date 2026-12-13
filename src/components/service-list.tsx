import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { services } from "@/lib/services-data";
import type { City } from "@/lib/cities-data";
import { SectionHead } from "@/components/shared";

export function ServiceList({ all = false, city }: { all?: boolean; city?: City }) {
  const items = all ? services : services.slice(0,4);
  return (
    <section id="services" className="wrap section service-index">
      {all ? <h2 className="sr-only">Services</h2> :
        <SectionHead href="/services" link="All services">What we <em>do.</em></SectionHead>}
      <ul>
        {items.map(({ slug, name, summary, art }) => (
          <li key={slug}>
            <Link href={"/" + (city?.slug ?? "services") + "/" + slug} className="service-row">
              <Image src={"/studio/" + art + ".webp"} alt="" width={135} height={113}
                sizes="(max-width: 740px) 15vw, (max-width: 1500px) 9vw, 135px" />
              <h3>{name}</h3>
              <p>{city?.summaries[slug] ?? summary}</p>
              <ArrowUpRight aria-hidden="true" strokeWidth={1.6}/>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
