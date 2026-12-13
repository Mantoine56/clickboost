"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowLeftRight, ArrowRight, CalendarCheck, MousePointerClick, Scissors, Search } from "lucide-react";
import { updateQuery, useQuery } from "./use-query";
import styles from "./page-redesign.module.css";

const notes = [
  {
    name: "Search intent", title: "Start with what the visitor typed.",
    before: "The wedding collection opens with new suits. Someone searching for alterations has to guess whether the shop will work on their own jacket.",
    after: "The heading names the service and city. The first sentence says the shop accepts clothes bought elsewhere.",
  },
  {
    name: "Fit", title: "Answer the question before the appointment.",
    before: "The collection has a general list of products. It doesn’t tell a visitor which alterations are available or whether a visit is required.",
    after: "Hems, sleeves and waist adjustments are visible, along with the in-store fitting requirement. Someone who needs a different repair can ask before travelling.",
  },
  {
    name: "Next step", title: "Keep the service with the booking.",
    before: "The button leads into a shopping catalogue. To find a tailor, a visitor has to look elsewhere in the navigation.",
    after: "“Request a fitting” takes the visitor straight to available times for suit alterations at the Ottawa shop.",
  },
] as const;

function Composition({ after, compact }: { after: boolean; compact: boolean }) {
  return (
    <div className={after ? styles.new : styles.old}>
      <div className={styles.mast}>
        <span className={styles.mark}>{after && <Scissors aria-hidden="true"/>} Fielding</span>
        <span className={styles.menu}>{after ? "Alterations     About     Visit" : "Home     Shop     Weddings     Info"}</span>
        <span className={styles.mobileMenu}>Menu</span>
      </div>
      <div className={styles.composition}>
        {after && <Image className={styles.photo} src="/lab/threads.webp"
          fill unoptimized loading={compact ? "lazy" : "eager"} alt=""/>}
        <div className={styles.copy}>
          <span className={styles.tag}>{after ? "In-store fittings" : "The new collection"}</span>
          <span className={styles.headline}>{after ? <>Suit alterations <i>in Ottawa.</i></> : <>Wedding suits <b>for every style</b></>}</span>
          <span className={styles.paragraph}>{after ? "Bring a suit from any shop. We adjust hems, sleeves and waists." : "Explore formalwear, shoes and accessories for the whole party."}</span>
          <span className={styles.cta}>{after ? "Request a fitting" : "Shop suits"} <ArrowRight aria-hidden="true"/></span>
        </div>
      </div>
    </div>
  );
}

function SearchTerm() {
  return <span className={styles.query}><Search aria-hidden="true" size={18}/> suit alterations ottawa</span>;
}

export function BeforeAfterWipe({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState(47);
  const [topic, setTopic] = useState(0);
  const note = notes[topic];
  return (
    <div className={styles.board}>
      {compact && <h2 className={styles.sampleTitle}>The alterations page, before and after</h2>}
      <div className={styles.bar}>
        <SearchTerm/>
        <div role="group" aria-label="Show a design" className={styles.toggle}>
          {([["Before",100],["Compare",47],["After",0]] as const).map(([name,start]) =>
            <button type="button" key={name} aria-pressed={start === 47 ? value > 0 && value < 100 : start === value} onClick={() => setValue(start)}>{name}</button>)}
        </div>
      </div>
      <div className={styles.slider} style={{ "--split": value + "%" } as CSSProperties}>
        <div className={styles.mockup} aria-hidden="true">
          <Composition after compact={compact}/>
          <Composition after={false} compact={compact}/>
          {value > 0 && value < 100 && (
            <div className={styles.rail}><span><ArrowLeftRight size={23}/></span></div>
          )}
        </div>
        <input type="range" min="0" max="100" step="1" value={value}
          aria-label="Reveal the old design from the left" aria-describedby="comparison-help"
          aria-valuetext={value === 100 ? "Before only" : value === 0 ? "After only" : value + "% before, " + (100-value) + "% after"}
          onChange={event => setValue(Number(event.target.value))}/>
      </div>
      <p id="comparison-help" className={styles.help}>
        Drag the divider or use the arrow keys to compare the before and after.
        <span className="sr-only"> Before, the wedding collection offers “Shop suits”. After, the Ottawa alterations page offers “Request a fitting” for suits from any shop.</span>
      </p>
      {compact ? (
        <Link href="/lab/page-redesign?step=booking" className={styles.continue}>Follow the click to booking <ArrowRight size={18} aria-hidden="true"/></Link>
      ) : <div className={styles.detail}>
        <div>
          <p className="lab-kicker">What changed</p>
          <div className={styles.points} role="group" aria-label="Compare design decisions">
            {notes.map((item,index) => <button type="button" key={item.name} aria-pressed={index===topic} onClick={() => setTopic(index)}>
              <span aria-hidden="true">0{index+1}</span> {item.name}
            </button>)}
          </div>
        </div>
        <div className={styles.explanation} aria-live="polite">
          <h2>{note.title}</h2>
          <p><strong>Before</strong> {note.before}</p>
          <p><strong>After</strong> {note.after}</p>
          <Link href="/search-review/sample" className="text-link">See the sample findings</Link>
        </div>
      </div>}
    </div>
  );
}

function BookingComparison() {
  const [booked, setBooked] = useState(true);
  return (
    <div className={styles.board}>
      <div className={styles.bar}>
        <SearchTerm/>
        <div className={styles.toggle} role="group" aria-label="What does the visitor do?">
          <button type="button" aria-pressed={!booked} onClick={() => setBooked(false)}>Leave the calendar</button>
          <button type="button" aria-pressed={booked} onClick={() => setBooked(true)}>Confirm a fitting</button>
        </div>
      </div>
      <div className={styles.paths} aria-live="polite">
        {[false, true].map(direct => {
          const verified = direct && booked;
          return (
            <section className={styles.path} key={String(direct)}>
              <h2>{direct ? "Direct service handoff" : "Generic handoff"}</h2>
              <h3>What the visitor sees</h3>
              <ol>
                <li>Request a fitting</li>
                {!direct && <li>Find suit alterations in the full service list</li>}
                <li>Available fitting times in Ottawa</li>
                <li>{booked ? "Fitting booked for Wednesday at 1 pm" : "Calendar closed without booking"}</li>
              </ol>
              <div className={styles.result} data-verified={verified}>
                <h3>What Analytics measures</h3>
                <strong>
                  {verified ? <CalendarCheck aria-hidden="true"/> : <MousePointerClick aria-hidden="true"/>}
                  {verified ? "Confirmed booking" : "Outgoing click only"}
                </strong>
                <p>{!direct ? "Tracking stops when the calendar opens. Both outcomes look the same."
                  : booked ? "The scheduler sends the booking ID back. Analytics counts one fitting, even if the visitor reloads the confirmation."
                  : "The scheduler sends no confirmation. Analytics records the click and counts zero bookings."}</p>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export default function PageRedesign() {
  const search = useQuery();
  const booking = new URLSearchParams(search ?? "").get("step") === "booking";
  return (
    <div data-lab="page-redesign">
      <div className={styles.steps} role="group" aria-label="Follow the click">
        <button type="button" aria-pressed={!booking} onClick={() => updateQuery("step", "landing")}>1. Landing page</button>
        <button type="button" aria-pressed={booking} onClick={() => updateQuery("step", "booking")}>2. Booking &amp; tracking</button>
      </div>
      {booking ? <BookingComparison/> : <BeforeAfterWipe/>}
    </div>
  );
}
