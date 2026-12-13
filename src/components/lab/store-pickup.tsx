"use client";

import Image from "next/image";
import { useReducer, useRef } from "react";
import { ArrowRight, Check, PackageCheck, RotateCcw, Store } from "lucide-react";
import { changeOrder, finishes, initialOrder, stock, stores, type Operation, type PickupStep } from "@/lib/pickup";
import styles from "./store-pickup.module.css";

const descriptions: Record<PickupStep, [string, string]> = {
  browse: ["Waiting for an order", "Choose a colour and store. A reservation will appear here for staff."],
  reserved: ["Pick one lamp", "One lamp is held. It’s still on the shelf, but another shopper can’t reserve it."],
  ready: ["Ready for pickup", "Keep the lamp on hold until the customer arrives. Match the colour and the pickup number."],
  collected: ["Order collected", "The lamp has left the store. The hold is gone. Online availability stays the same."],
  cancelled: ["Hold released", "The lamp is available to another shopper. The physical count hasn’t changed."],
};

export default function StorePickup() {
  const [order, dispatch] = useReducer(changeOrder, initialOrder);
  const { store, finish, step } = order;
  const { available, held, onHand } = stock(order);
  const selected = finishes[finish];
  const shop = stores[store];
  const open = step === "browse";
  const packed = step === "ready";
  const [title, notes] = descriptions[step];
  const shipment = useRef<HTMLHeadingElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const reserve = useRef<HTMLButtonElement>(null);

  function act(operation: Operation) {
    dispatch(operation);
    requestAnimationFrame(() => {
      const element = operation === "reset" ? first.current
        : typeof operation === "object" ? reserve.current : shipment.current;
      element?.focus({ preventScroll: true });
      const section = element?.closest("section");
      // A phone may show just the next heading while the actual controls
      // are still a full scroll away. Bring the whole step into view if it fits.
      if (section && section.offsetHeight <= innerHeight) section.scrollIntoView({ block: "nearest" });
      else element?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <div className={styles.demo} data-lab="store-pickup">
      <div className={styles.bar}>
        <div><span className={styles.dot}/> Good Light <span className={styles.sub}>Fictional store</span></div>
        <button type="button" onClick={() => act("reset")}><RotateCcw aria-hidden="true" size={16}/> Reset demo</button>
      </div>
      <div className={styles.desks}>
        <section className={styles.shop}>
          <div className={styles.plate}>
            <picture>
              <source media="(min-width: 581px)" srcSet={"/lab/wide-lamp-" + selected.id + ".webp"}/>
              <Image src={"/lab/lamp-" + selected.id + ".webp"} key={selected.id}
                fill unoptimized loading="eager" fetchPriority="high" alt={selected.name + " enamel table lamp with chrome stem and pull chain"} />
            </picture>
            <span>01 / Online shop</span>
          </div>
          <div className={styles.options}>
            <h2>The Orbit lamp</h2>
            <fieldset disabled={!open}>
              <legend>Finish · {selected.name}</legend>
              {finishes.map((colour, i) => (
                <button key={colour.id} type="button" ref={i === 0 ? first : null} className={styles.swatch} style={{ backgroundColor: colour.shade }}
                  aria-label={colour.name} title={colour.name} aria-pressed={finish === i}
                  onClick={() => dispatch({ select: "finish", index: i })}>
                  {finish === i && <Check size={17} aria-hidden="true"/>}
                </button>
              ))}
            </fieldset>
            <label htmlFor="pickup-location">Pickup store</label>
            <select id="pickup-location" value={store} disabled={!open}
              onChange={e => dispatch({ select: "store", index: Number(e.target.value) })}>
              {stores.map((s, i) => <option key={s.name} value={i}>{s.name} · {i === store ? available : s.units[finish]} available</option>)}
            </select>
            {open ? available ?
              <button ref={reserve} className={styles.reserve} type="button" onClick={() => act("reserve")}>Reserve one <ArrowRight aria-hidden="true" size={18}/></button>
              : <div role="status" className={styles.unavailable}>
                  <p>Sold out at {shop.name}.</p>
                  <button type="button" className="text-link" onClick={() => act({ select: "store", index: 1 - store })}>
                    Try {stores[1 - store].name}
                  </button>
                </div>
              : <p className={styles.confirm}><PackageCheck aria-hidden="true" size={20}/> Pickup 041 · {step === "reserved" ? "Reserved" : packed ? "Ready" : step === "cancelled" ? "Cancelled" : "Collected"}</p>}
          </div>
        </section>
        <section className={styles.staff}>
          <div className={styles.tag}><Store size={18} aria-hidden="true"/> 02 / Staff view <span>{shop.name}</span></div>
          <div className={styles.order}>
            <h2 ref={shipment} tabIndex={-1}>{title}</h2>
            <p>{notes}</p>
            <div className={styles.row}>
              <Image width={64} height={64} src={"/lab/lamp-" + selected.id + ".webp"} alt="" unoptimized/>
              <span><strong>Orbit · {selected.name}</strong><small>{open ? "Stock check" : "Pickup 041"}</small></span>
              <span>{open ? "—" : "× 1"}</span>
            </div>
          </div>
          <dl aria-live="polite" aria-atomic="true">
            <div><dt>On hand</dt><dd>{onHand}</dd></div>
            <div><dt>On hold</dt><dd>{held}</dd></div>
            <div><dt>Available</dt><dd>{available}</dd></div>
          </dl>
          {step === "reserved" || packed ? (
            <div className={styles.actions}>
              <button type="button" className={styles.process} onClick={() => act(packed ? "collect" : "pack")}>
                {packed ? "Complete pickup" : "Mark as packed"}<Check size={18} aria-hidden="true"/>
              </button>
              <button type="button" className="text-link" onClick={() => act("cancel")}>Cancel order</button>
            </div>
          ) : !open ? (
            <button type="button" className={styles.process} onClick={() => act("reset")}>Start over <RotateCcw size={18} aria-hidden="true"/></button>
          ) : <p className={styles.tip}>Try Olive at Westboro to see how the shop handles an unavailable finish.</p>}
        </section>
      </div>
    </div>
  );
}
