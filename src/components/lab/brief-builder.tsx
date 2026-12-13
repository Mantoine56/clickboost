"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowRight, Check, Download, FileCheck2, Pencil, RotateCcw } from "lucide-react";
import { briefs, buildPlan, classifyRequest, cutoffHint, roleHint, roles, type Brief, type Role } from "@/lib/brief-model";
import styles from "./brief-builder.module.css";

export default function BriefBuilder() {
  const [request, setRequest] = useState<string>(briefs[0].example);
  const [override, setOverride] = useState<Brief>();
  const [actor, setActor] = useState<Role>();
  const [cutoff, setCutoff] = useState<string>();
  const [signed, setSigned] = useState(false);
  const [missing, setMissing] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const guess = classifyRequest(request);
  const brief = override ?? guess?.brief;
  const role = actor ?? roleHint(request);
  const rule = brief?.rules.find(r => r.label === cutoff) ?? cutoffHint(request, brief);
  const plan = brief && role && rule && request.trim() ? buildPlan(brief, role, rule) : null;
  const gap = !request.trim() ? "Enter a fictional request first." : !brief ? "Choose the type of change." : !role ? "Choose who can do it." : !rule ? "Choose when the change closes." : "";

  function revise(text: string) {
    setRequest(text);
    setOverride(undefined);
    setActor(undefined);
    setCutoff(undefined);
    setMissing(false);
    setSigned(false);
  }
  function finish() {
    if (!plan) {
      setMissing(true);
      const target = !request.trim() ? "#demo-request" : !brief ? "#draft-topic" : !role ? "#draft-actor" : "#draft-cutoff";
      document.querySelector<HTMLElement>(target)?.focus();
      return;
    }
    setSigned(true);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: "nearest" });
    });
  }
  function download() {
    if (!plan || !brief || !signed) return;
    const file = new Blob([["ClickBoost Lab · Illustrative brief", brief.title, ...plan].join("\n\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = "reviewed-" + brief.id + "-brief.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  return (
    <div className={styles.board} data-lab="brief-builder">
      <div className={styles.source}>
        <div className={styles.row}>
          <span className={styles.label}>01 / The request</span>
          <button type="button" onClick={() => revise(briefs[0].example)}><RotateCcw size={15} aria-hidden="true"/>Reset</button>
        </div>
        <div className={styles.examples} role="group" aria-label="Example requests">
          {briefs.map(item => <button key={item.id} type="button" aria-pressed={item.example === request} onClick={() => revise(item.example)}>{item.name}</button>)}
        </div>
        <label htmlFor="demo-request">Try an example or edit the request</label>
        <textarea id="demo-request" rows={5} value={request} onChange={e => revise(e.target.value)} maxLength={400} spellCheck={false}
          readOnly={signed} aria-describedby="demo-caution" />
        <p className={styles.hint} id="demo-caution">Use fictional details. The text stays on this page.</p>
        <div className={styles.model}>
          <Image src="/studio/ai.webp" alt="" width={96} height={81} unoptimized/>
          <div>
            <p className={styles.label}>Local classifier</p>
            <p role="status">{guess ? <><strong>{guess.brief.name}</strong> · matched {guess.evidence.map(w => "“" + w + "”").join(", ")}</> : "No clear match. Choose a topic or try another request."}</p>
          </div>
        </div>
        <details><summary>How this works</summary>
          <p>A small Naive Bayes classifier learns three topics from 18 example sentences. Word patterns suggest the reviewer and cutoff. Your choices fill a template. No external model or service sees your text.</p>
        </details>
      </div>
      <div className={styles.paper} ref={panel}>
        {signed && plan && brief ? (
          <>
            <span className={styles.verified}><FileCheck2 size={19} aria-hidden="true"/> Approved in this demo</span>
            <h2 ref={heading} tabIndex={-1}>{brief.title}</h2>
            <p className={styles.requirement}>{plan[0]}</p>
            <h3>Build in this order</h3>
            <ol><li>{plan[1]}</li><li>{plan[2]}</li></ol>
            <div className={styles.test}><h3>Acceptance test</h3><p>{plan[3]}</p></div>
            <div className={styles.resultButtons}>
              <button type="button" className="action action-blue" onClick={download}>Save brief <Download aria-hidden="true"/></button>
              <button type="button" className="action action-link" onClick={() => {
                setSigned(false);
                requestAnimationFrame(() => document.getElementById("draft-topic")?.focus());
              }}>Edit decisions <Pencil aria-hidden="true"/></button>
            </div>
          </>
        ) : (
          <>
            <div className={styles.row}>
              <span className={styles.label}>02 / Human review</span>
              <span className={styles.status}>{plan ? "Ready to check" : "Decision needed"}</span>
            </div>
            <h2>Check the draft.</h2>
            <div className={styles.fields}>
              <label htmlFor="draft-topic">What’s changing?
                <select id="draft-topic" value={brief?.id ?? ""} onChange={e => {
                  setOverride(briefs.find(item => item.id === e.target.value)); setCutoff(undefined); setMissing(false);
                }}>
                  <option value="" disabled>Choose a change…</option>
                  {briefs.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
                </select>
              </label>
              <label htmlFor="draft-actor">Who can do it?
                <select id="draft-actor" value={role ?? ""} onChange={e => { setActor(roles.find(v => v === e.target.value)); setMissing(false); }}>
                  <option value="" disabled>Choose who can act…</option>
                  {roles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
              <label htmlFor="draft-cutoff">{brief?.question ?? "When does the change close?"}
                <select id="draft-cutoff" disabled={!brief} value={rule?.label ?? ""} onChange={e => { setCutoff(e.target.value); setMissing(false); }}>
                  <option value="" disabled>Choose a cutoff…</option>
                  {brief?.rules.map(r => <option key={r.label} value={r.label}>{r.label}</option>)}
                </select>
              </label>
            </div>
            <div className={styles.question} role={missing && gap ? "alert" : "status"}>
              {plan ? <><Check aria-hidden="true"/><p>{plan[0]}</p></> : <><ArrowRight aria-hidden="true"/><p>{gap} The draft stays open until you approve it.</p></>}
            </div>
            <button className="action action-blue" type="button" onClick={finish}>Approve brief <ArrowRight aria-hidden="true"/></button>
          </>
        )}
      </div>
    </div>
  );
}
