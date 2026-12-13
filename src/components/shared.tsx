import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { JsonLd } from "./json-ld";
import { breadcrumbSchema, faqSchema } from "@/lib/structured-data";

export function Logo() {
  return (
    <Link href="/" className="brand" aria-label="ClickBoost home">
      <Image src="/studio/mark.png" alt="" width={42} height={42} unoptimized />
      <span translate="no">ClickBoost</span>
    </Link>
  );
}

export function Action({ children, href, kind = "dark", arrow = "up", className = "" }: {
  children: ReactNode; href: string; kind?: "dark" | "blue" | "light" | "link" | "outline";
  arrow?: "right" | "up" | "down"; className?: string;
}) {
  const Icon = arrow === "up" ? ArrowUpRight : arrow === "down" ? ArrowDown : ArrowRight;
  return (
    <Link href={href} className={`action action-${kind} ${className}`}>
      <span>{children}</span><Icon aria-hidden="true" strokeWidth={1.9} />
    </Link>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

export function Breadcrumbs({ items }: { items: [string, string][] }) {
  return <JsonLd data={breadcrumbSchema(items)} />;
}

export function Intro({ label, title, children, actions, art, className = "" }: {
  label: ReactNode; title: ReactNode; children?: ReactNode; actions?: ReactNode; art?: ReactNode; className?: string;
}) {
  return (
    <div className={`wrap intro ${art ? "with-art" : ""} ${className}`}>
      <div className="intro-text">
        <Label>{label}</Label>
        <h1>{title}</h1>
        {children && <div className="lede">{children}</div>}
        {actions && <div className="actions">{actions}</div>}
      </div>
      {art}
    </div>
  );
}

export function SectionHead({ children, link, href }: { children: ReactNode; link?: string; href?: string }) {
  return (
    <div className="section-head">
      <h2>{children}</h2>
      {href && link && <Action href={href} kind="link">{link}</Action>}
    </div>
  );
}

export function Questions({ entries }: { entries: readonly (readonly [string, string])[] }) {
  return (
    <section className="wrap section split questions">
      <JsonLd data={faqSchema(entries)} />
      <h2>Common <em>questions.</em></h2>
      <div>{entries.map(([q, a]) => (
        <details key={q}>
          <summary>{q}<Plus aria-hidden="true" /></summary>
          <p>{a}</p>
        </details>
      ))}</div>
    </section>
  );
}

export function Rows({ items }: { items: readonly (readonly [string, string, string?])[] }) {
  return <div className="text-rows">{items.map(([name, href, detail]) => (
    <Link key={href} href={href}>
      <span>{name}{detail && <small>{detail}</small>}</span><ArrowUpRight aria-hidden="true"/>
    </Link>
  ))}</div>;
}

export function NextStep({ label = "Start a project", href = "/contact", children }: {
  label?: string; href?: string; children?: ReactNode;
}) {
  return (
    <section className="next-step">
      <div className="wrap">
        <h2>{children ?? <>Let’s make it <em>click.</em></>}</h2>
        <Action kind="light" href={href}>{label}</Action>
      </div>
    </section>
  );
}
