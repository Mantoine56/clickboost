import Link from "next/link";
import { Action, Breadcrumbs, Intro, Label, NextStep, Rows } from "@/components/shared";
import { OttawaArt } from "@/components/ottawa-art";
import { JsonLd } from "@/components/json-ld";
import { contact, origin, pageMeta } from "@/lib/site";

export const metadata = pageMeta("/about", "An independent Ottawa digital studio", "ClickBoost is an independent Ottawa web design, SEO, app and AI studio: one team from the Google result to the tool your staff opens next, for businesses in Canada and the US.");

const approach = [
  ["Show us the awkward part", "Bring a page people keep missing, a spreadsheet that runs your store or a call your team takes every day. We’ll work through it with the people who know it best."],
  ["Build the important bit first", "We sketch the better service page, connect a test calendar or put a working checkout in a cashier’s hands. You see what’s changing early and decide what belongs in the build."],
  ["Agree on what good looks like", "Before launch, we test real tasks on phones and desktops, with a keyboard and under imperfect conditions. We plan how to check the result and agree who will maintain the work."],
];

export default function About() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage",
        name: "About ClickBoost", url: origin + "/about", about: { "@id": origin + "/#organization" } }}/>
      <Breadcrumbs items={[["About", "/about"]]}/>
      <Intro label="About ClickBoost" className="studio-intro" title={<>Made in<br/> <em>Ottawa.</em></>} art={<OttawaArt />}
        actions={<><Action href="/portfolio" kind="blue">See our work</Action><Action href="/contact" kind="link">Talk to the studio</Action></>}>
        <p>We’re an independent Ottawa studio. We design websites, run SEO and build apps and AI tools for businesses in Canada and the US. One team owns the whole path, from the Google result to the tool your staff opens next. No handoffs, no finger-pointing.</p>
      </Intro>
      <section className="about-story">
        <div className="wrap split section">
          <div><Label>Our starting point</Label><h2>What happens <em>after the click?</em></h2></div>
          <div className="prose">
            <p className="lead-paragraph">A wedding party needs to agree on a suit. A chef needs to know how many people are coming. A shop needs the same item to be in stock online and at the counter.</p>
            <p>Those are the kinds of problems we’ve worked on at <Link className="text-link" href="/portfolio/mariouomo">Mario Uomo</Link>, <Link className="text-link" href="/portfolio/ribers-suits">Riber’s Suits</Link>, <Link className="text-link" href="/portfolio/klas-studio">Klas Studio</Link> and <Link className="text-link" href="/portfolio/high-ties">High Ties</Link>.</p>
            <p>That’s why search, design and development stay with one team. The words someone types into Google, the page they land on and the tool your staff opens next are one job, and when something breaks between them, nobody has to ask whose problem it is.</p>
          </div>
        </div>
      </section>
      <section className="wrap section split">
        <h2>How we <em>work.</em></h2>
        <ol className="steps">
          {approach.map(([name, description],i) => <li key={name}><span aria-hidden="true">0{i+1}</span><div><h3>{name}</h3><p>{description}</p></div></li>)}
        </ol>
      </section>
      <section className="wrap section split regional-links">
        <div>
          <h2>Your first <em>conversation.</em></h2>
          <p className="lede studio-contact">Show us one thing you wish worked better. We’ll reply with where we’d start.</p>
          <p className="lede studio-contact">Email <a href={"mailto:"+contact.email} className="text-link">{contact.email}</a> or <a href={"tel:"+contact.tel} className="text-link">{contact.phone}</a>. English or French works.</p>
        </div>
        <Rows items={[
          ["Start a conversation","/contact"], ["Try a working demo","/lab"], ["Explore our services","/services"],
          ["Find your city","/locations"], ["Read the journal","/blog"],
        ]}/>
      </section>
      <NextStep />
    </>
  );
}
