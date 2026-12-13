"use client";

import Image from "next/image";
import Link from "next/link";
import { contact, reviewUrl } from "@/lib/site";
import { useState } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, Check, Printer, Search } from "lucide-react";
import { findings } from "@/lib/audit-sample";

type Finding = (typeof findings)[number];
type Counts = { visits: number; requests: number | null; qualified: number | null };
function rate(data: Counts | null) {
  if (!data || data.qualified === null) return "Unknown";
  return new Intl.NumberFormat("en-CA", { style: "percent", maximumFractionDigits: 1 }).format(data.qualified / data.visits);
}

function Comparison({ item }: { item: Finding }) {
  const { before, after } = item;
  const rows = [
    ["Search visits", before.visits, after?.visits],
    ["Requests received", before.requests, after?.requests],
    ["Qualified inquiries", before.qualified, after?.qualified],
    ["Qualified per visit", rate(before), rate(after)],
  ];
  return (
    <div className="sample-outcomes">
      <h3>Verification <span>Illustrative data</span></h3>
      <table>
        <caption className="sr-only">Fictional counts for two matching periods on the affected pages</caption>
        <thead><tr><th scope="col">Measure</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
        <tbody>{rows.map(([name, start, end]) => (
          <tr key={name}><th scope="row">{name}</th><td>{start ?? "Unknown"}</td><td>{end ?? "Unknown"}</td></tr>
        ))}</tbody>
      </table>
      <p>{item.readout}</p>
    </div>
  );
}

export function SampleReport() {
  const [selected, setSelected] = useState(0);
  function read(index: number) {
    setSelected(index);
    requestAnimationFrame(() => {
      const section = document.getElementById("finding-" + findings[index].id);
      section?.querySelector("h2")?.focus({ preventScroll: true });
      section?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <section className="wrap report" aria-label="Sample search audit">
      <div className="report-head">
        <div><h2>Ottawa tailoring shop</h2><p>Fictional business · Illustrative data</p></div>
        <button type="button" onClick={() => window.print()}><Printer aria-hidden="true" size={18}/> Print full audit</button>
      </div>
      <div className="report-layout">
        <div className="priority-list" role="group" aria-label="Select a finding">
          <p>In priority order</p>
          {findings.map((item, index) => (
            <button type="button" key={item.id} aria-pressed={index === selected}
              aria-controls={"finding-" + item.id} onClick={() => setSelected(index)}>
              <span>0{index + 1}</span><span className="full-term">{item.term}</span><span className="short-term">{["Alterations", "Hems", "Repairs"][index]}</span>
              {index === selected ? <Check aria-hidden="true"/> : <ArrowDownRight aria-hidden="true"/>}
            </button>
          ))}
        </div>
        <div>
          <p className="sr-only" role="status">Finding {selected+1} of {findings.length}. {findings[selected].title}</p>
          {findings.map((item, index) => (
            <article key={item.id} id={"finding-" + item.id} className={index === selected ? "finding chosen" : "finding"}>
              <div className="paper-label">
                <span className="brand"><Image src="/studio/mark.png" alt="" width={36} height={36} unoptimized loading="eager"/>ClickBoost</span>
                <span>Search &amp; Conversion Review</span>
              </div>
              <div className="paper-label paper-number">
                <span>Ottawa tailoring shop · Fictional business</span>
                <span>Finding {index + 1} of {findings.length}</span>
              </div>
              <p className="query"><Search size={19} aria-hidden="true"/>{item.term} <span>{item.page}</span></p>
              <h2 tabIndex={-1}>{item.title}</h2>
              <dl className="rank">
                <div><dt>Value</dt><dd>{item.value}</dd></div>
                <div><dt>Confidence</dt><dd>{item.confidence}</dd></div>
                <div><dt>Effort</dt><dd>{item.effort}</dd></div>
              </dl>
              {[["Evidence", item.evidence], ["Proposed change", item.change], ["How to test it", item.test]].map(([name, body]) => (
                <div className="finding-part" key={name}><h3>{name}</h3><p>{body}</p></div>
              ))}
              <div className="example-log finding-part">
                <h3>Sample change log</h3>
                <p><strong>{item.status}.</strong> {item.log}</p>
              </div>
              <Comparison item={item}/>
              <div className="finding-nav">
                {index > 0 && <button type="button" onClick={() => read(index - 1)}><ArrowLeft aria-hidden="true" size={18}/> Previous</button>}
                {index + 1 < findings.length
                  ? <button type="button" onClick={() => read(index + 1)}>Next finding <ArrowRight aria-hidden="true" size={18}/></button>
                  : <Link href={reviewUrl}>Request a review <ArrowRight aria-hidden="true" size={18}/></Link>}
              </div>
              <div className="paper-label paper-footer">
                <span>Illustrative data only</span>
                <a href={"mailto:" + contact.email}>{contact.email}</a>
                <a href="https://clickboost.ca/search-review">clickboost.ca/search-review</a>
              </div>
            </article>
          ))}
        </div>
      </div>
      <p className="sample-caveat">All numbers and search terms are invented for this example. The table compares equal periods for visits from search to the affected pages. A qualified inquiry here is a genuine request for a service the shop offers, in its market. Search terms describe intent at the page level. Individual inquiries cannot be tied to a specific query from these figures.</p>
    </section>
  );
}
