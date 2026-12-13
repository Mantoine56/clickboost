import Image from "next/image";
import Link from "next/link";
import { Action, Label } from "./shared";
import { Boost } from "./boost";

const marks = [
  ["high", "high-ties", "High Ties", 216, 62],
  ["ribers", "ribers-suits", "Riber’s Suits", 420, 54],
  ["elysian", "elysian-wellness", "Elysian Wellness", 292, 100],
  ["klas", "klas-studio", "Klas Studio", 281, 141],
  ["mario", "mariouomo", "Mario Uomo", 255, 115],
] as const;

export function Hero() {
  return (
    <>
      <section className="hero wrap">
        <div className="hero-copy">
          <Label>Digital studio in Ottawa, Canada</Label>
          <h1>Make every<br /> <em>click</em> count.</h1>
          <p className="lede">We pair web design with SEO to help people find you. We build apps and AI tools for the work that follows.</p>
          <div className="actions">
            <Action href="/contact" kind="blue">Start a project</Action>
            <Action href="#work" arrow="down" kind="link">See our work</Action>
          </div>
        </div>
        <Boost />
      </section>
      <div className="wrap credit-line">
        <p>In good company</p>
        <ul aria-label="Selected client projects">
          {marks.map(([file, slug, name, width, height]) => (
            <li key={file}>
              <Link href={"/portfolio/" + slug}>
                <Image className={"logo-" + file} src={"/work/marks/" + file + ".png"} alt={name} width={width} height={height} unoptimized />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
