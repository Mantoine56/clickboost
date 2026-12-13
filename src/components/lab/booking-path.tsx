"use client";

import { ArrowRight, Check, CornerDownRight, RotateCcw } from "lucide-react";
import { useState, useRef } from "react";
import { Choice, Toolbar } from "./controls";

const services = [
  { id: "physio", name: "Physiotherapy", query: "first physio appointment in Ottawa" },
  { id: "chiro", name: "Chiropractic care", query: "book a chiropractor in Ottawa" },
  { id: "contrast", name: "Contrast therapy", query: "Ottawa cold plunge and sauna" },
  { id: "lounge", name: "IV lounge", query: "IV lounge appointment Ottawa" },
];
type Step = "page" | "choose" | "schedule" | "confirm" | "done";

export default function BookingPath() {
  const [path, setPath] = useState<"generic" | "direct">("generic");
  const [service, setService] = useState(services[0]);
  const [step, setStep] = useState<Step>("page");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const generic = path === "generic";

  function advance(next: Step, focus = true) {
    setStep(next);
    setMessage("");
    if (focus) requestAnimationFrame(() => title.current?.focus({ preventScroll: true }));
  }

  return (
    <div className="booking-lab">
      <div className="booking-config">
        <Choice label="What are you looking for?" value={service.id} options={services}
          onChange={id => { setService(services.find(s => s.id === id)!); advance("page", false); }}/>
        <Toolbar label="Choose the booking path">
          <button aria-pressed={generic} onClick={() => { setPath("generic"); advance("page",false); }}>General link</button>
          <button aria-pressed={!generic} onClick={() => { setPath("direct"); advance("page",false); }}>Direct link</button>
        </Toolbar>
      </div>
      <div className="booking-flow">
        <div className="booking-sim">
          <p className="lab-kicker">Fictional clinic / demo only</p>
          <h2 ref={title} tabIndex={-1}>{{
            page: service.name + " in Ottawa",
            choose: "Choose a service",
            schedule: "Choose a time",
            confirm: "Check your visit",
            done: "Demo complete",
          }[step]}</h2>
          {step === "page" && <>
            <p>You’ve found a page about {service.name.toLowerCase()}. You’re ready to make an appointment.</p>
            <button className="action action-blue" onClick={() => advance(generic ? "choose" : "schedule")}>
              {generic ? "Book online" : "See available times"} <ArrowRight aria-hidden="true"/>
            </button>
          </>}
          {step === "choose" && <>
            <p>The scheduler has forgotten which service you were reading about. Select it again.</p>
            <div className="booking-options">
              {services.map(s => <button key={s.id} onClick={() => {
                if (s.id === service.id) advance("schedule");
                else setMessage("Your original search was for " + service.name.toLowerCase() + ". Try that service.");
              }}>{s.name} <ArrowRight size={16} aria-hidden="true"/></button>)}
            </div>
            {message && <p role="status">{message}</p>}
          </>}
          {step === "schedule" && <>
            <p>{service.name} · Example times</p>
            <div className="booking-options">
              {["Mon, 9 am", "Wed, 1 pm", "Fri, 3 pm"].map(slot => <button key={slot}
                onClick={() => {setTime(slot); advance("confirm");}}>{slot} <ArrowRight size={16} aria-hidden="true"/></button>)}
            </div>
          </>}
          {step === "confirm" && <>
            <p>{service.name} · {time}</p>
            <div className="actions">
              <button className="action action-blue" onClick={() => advance("done")}>Confirm demo <Check aria-hidden="true"/></button>
              <button className="text-link" onClick={() => advance("schedule")}>Change time</button>
            </div>
          </>}
          {step === "done" && <>
            <p>{service.name} · {time}. This was a simulation. No visit has been booked.</p>
            <button className="action action-blue" onClick={() => {
              setPath(generic ? "direct" : "generic"); advance("page");
            }}>Try the {generic ? "direct" : "general"} link <ArrowRight aria-hidden="true"/></button>
          </>}
        </div>
        <div className="booking-report">
          <p className="lab-kicker">What can we measure?</p>
          <ol aria-live="polite">
            <li><strong>Search</strong>“{service.query}”</li>
            <li><strong>Service page</strong>{service.name}</li>
            {step !== "page" && <li><strong>Outgoing click</strong>{generic ? "General scheduler opens" : "Service already selected"}</li>}
            {step === "done" && <li><strong>Confirmation</strong>Simulated return from the scheduler</li>}
          </ol>
          <p><CornerDownRight aria-hidden="true" size={19}/>{step === "done"
            ? "A verified confirmation can tell us a booking was completed. Without one, we can only report the outgoing click."
            : "Once a visitor leaves the site, we need a signal from the scheduler to know whether they booked."}</p>
          <button onClick={() => advance("page")}><RotateCcw size={16} aria-hidden="true"/>Restart demo</button>
        </div>
      </div>
    </div>
  );
}
