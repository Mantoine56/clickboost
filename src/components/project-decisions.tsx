"use client";

import { SuitPortrait } from "./lab/suit-portrait";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, CircleHelp, ScanLine, Store } from "lucide-react";

const looks = [
  ["0050", "Claret & ivory"],
  ["0440", "Matching dark emerald"],
  ["0230", "Navy & champagne"],
] as const;

function SuitStylingStudy() {
  const [look, setLook] = useState<(typeof looks)[number]>(looks[0]);
  return (
    <section className="decision-study tailoring-study" aria-label="Mario Uomo styling study">
      <div className="decision-text">
        <p className="decision-kicker">Suit Studio prototype</p>
        <h2>Three ways<br/><em>to wear it.</em></h2>
        <p>Keep the midnight navy jacket and white shirt. Try three pairings of tie and pocket square.</p>
        <div className="suit-pairings" role="group" aria-label="Tie and pocket square">
          {looks.map((item, index) => (
            <button key={item[0]} type="button" aria-pressed={item === look} onClick={() => setLook(item)}>
              <span>0{index + 1}</span>
              <span className="suit-dots" aria-hidden="true">
                <i style={{ backgroundPosition: Number(item[0][1]) * 20 + "% 50%" }}/>
                <i style={{ backgroundPosition: Number(item[0][2]) * 20 + "% 50%" }}/>
              </span>
              {item[1]}
            </button>
          ))}
        </div>
        <Link className="action action-link" href={"/lab/suit-studio?look=" + look[0]}>
          <span>Open this look in Suit Studio</span><ArrowRight aria-hidden="true"/>
        </Link>
      </div>
      <SuitPortrait look={look[0]}/>
    </section>
  );
}

function CounterStudy() {
  const [stage, setStage] = useState(0);
  const steps = [
    ["Choose a store", "A product can be available at one store and sold out at another. Pickup starts with stock at the chosen location."],
    ["Hold one item", "An online order needs to reserve a unit. The next shopper and the cashier should both see one fewer available."],
    ["Collect in store", "A cashier checks the item and the member’s account. Completing the sale releases the hold without taking a second unit out of available stock."],
  ];
  return (
    <section className="decision-study counter-study" aria-label="Retail inventory walkthrough">
      <div className="decision-text">
        <p className="decision-kicker">How inventory stays in sync</p>
        <h2>One item.<br/><em>Two screens.</em></h2>
        <p>Step through a pickup and watch one unit move from the online count to the shelf to the till, without ever being sold twice.</p>
        <div className="decision-choices-row" role="group" aria-label="Pickup steps">
          {["Browse", "Reserve", "Collect"].map((label, index) =>
            <button key={label} type="button" aria-pressed={stage === index} onClick={() => setStage(index)}>{label}</button>)}
        </div>
        <Link className="action action-link" href="/lab/store-pickup"><span>Try the store pickup demo</span><ArrowRight aria-hidden="true"/></Link>
      </div>
      <div className="counter-ticket" aria-live="polite">
        <div className="counter-status"><Store aria-hidden="true" size={20}/> Store 01 <span>Step 0{stage + 1} / 03</span></div>
        <h3>{steps[stage][0]}</h3>
        <dl>
          <div><dt>Available online</dt><dd>{stage === 0 ? 3 : 2}</dd></div>
          <div><dt>At the store</dt><dd>{stage === 2 ? 2 : 3}</dd></div>
          <div><dt>Held for pickup</dt><dd>{stage === 1 ? 1 : 0}</dd></div>
        </dl>
        <p>{steps[stage][1]}</p>
        <div className="counter-bars"><ScanLine size={22} aria-hidden="true"/></div>
      </div>
    </section>
  );
}

function ApprovalStudy() {
  const [rule, setRule] = useState("");
  const ready = rule !== "";
  return (
    <section className="decision-study approval-study" aria-label="Requirements review">
      <div className="decision-text">
        <p className="decision-kicker">The ticket that looks simple</p>
        <h2>“Let me change <em>my booking.”</em></h2>
        <p>It sounds simple. But who can move an appointment, and how close to the start time? The answer changes the work a developer needs to do.</p>
        <Link className="action action-link" href="/lab/brief-builder"><span>Try the full review</span><ArrowRight aria-hidden="true"/></Link>
      </div>
      <div className="approval-sheet">
        <p className="decision-kicker">Review a draft</p>
        <h3>When do online changes close?</h3>
        <div className="decision-choices-row" role="group" aria-label="Choose an example cutoff">
          {["24 hours", "2 hours"].map(value => <button key={value} type="button" aria-pressed={value === rule}
            onClick={() => setRule(value === rule ? "" : value)}>{value} before</button>)}
        </div>
        <div role="status" className="review-annotation">
          {ready ? <Check aria-hidden="true"/> : <CircleHelp aria-hidden="true"/>}
          <p>{ready ? <><strong>Updated test</strong> With three hours left, a verified guest {rule === "2 hours" ? "can still choose a new time." : "must contact the studio to reschedule."}</>
            : <><strong>Missing rule</strong> A verified guest wants to move an appointment three hours before it starts. Choose a cutoff to see the test.</>}</p>
        </div>
      </div>
    </section>
  );
}

export function ProjectDecision({ slug }: { slug: string }) {
  if (slug === "mariouomo") return <SuitStylingStudy/>;
  if (slug === "high-ties") return <CounterStudy/>;
  if (slug === "spec-bot") return <ApprovalStudy/>;
  return null;
}
