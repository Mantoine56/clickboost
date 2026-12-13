"use client";

import Image from "next/image";
import { useReducer, useRef } from "react";
import { ArrowRight, Banknote, Check, PackageCheck, RotateCcw, Store } from "lucide-react";
import { changeOrder, finishes, initialOrder, stock, stores, type Operation } from "@/lib/pickup";
import styles from "./store-pickup.module.css";

const pickupStatus = {
  reserved: "Reserved",
  ready: "Ready for pickup",
  collected: "Order collected",
  cancelled: "Hold released",
};
const eventLabels = {
  reserve: "-1 held",
  sell: "-1 counter sale",
  cancel: "+1 released",
  collect: "Collected",
};

function pickupHint(available: number, untouched: boolean) {
  if (!available) return "Choose an in-stock lamp in the shop to take a pickup order.";
  if (available === 1) return "Reserve the last lamp online or sell it here. Only one shopper can get it.";
  if (untouched) return "Try Poppy at Westboro. Reserve the last lamp online or sell it here.";
  return "Reserve one online to take it off sale at the counter.";
}

export default function StorePickup() {
  const [order, dispatch] = useReducer(changeOrder, initialOrder);
  const { store, finish, step, events } = order;
  const { available, held, onHand } = stock(order);
  const other = 1 - store;
  const alternate = stock(order, other).available;
  const selected = finishes[finish];
  const shop = stores[store];
  const initiallyEmpty = shop.units[finish] === 0;
  const pending = step === "reserved" || step === "ready";
  const pickup = `Pickup ${String(order.pickupNumber).padStart(3, "0")} · ${stores[order.pickupStore].name}`;
  const shipment = useRef<HTMLHeadingElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const reserve = useRef<HTMLButtonElement>(null);
  const status = useRef<HTMLParagraphElement>(null);

  function act(operation: Operation) {
    dispatch(operation);
    if (operation === "sell" && available > 1) return;
    requestAnimationFrame(() => {
      const element = operation === "reset" ? first.current
        : operation === "switch" ? reserve.current ?? status.current
        : operation === "sell" ? status.current : shipment.current;
      element?.focus({ preventScroll: true });
      const section = element?.closest("section");
      // Keep the next action visible alongside its heading on smaller screens.
      if (operation === "sell") element?.scrollIntoView({ block: "nearest" });
      else if (section && section.offsetHeight <= innerHeight) section.scrollIntoView({ block: "nearest" });
      else element?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className={styles.demo} data-lab="store-pickup">
      <div className={styles.bar}>
        <div><span className={styles.dot}/> Good Light <span className={styles.sub}>Demo shop</span></div>
        <button type="button" onClick={() => act("reset")}><RotateCcw aria-hidden="true" size={16}/> Reset demo</button>
      </div>
      <div className={styles.desks}>
        <section className={styles.shop} aria-label="Online storefront">
          <div className={styles.plate}>
            <picture>
              <source media="(min-width: 581px)" srcSet={"/lab/wide-lamp-" + selected.id + ".webp"}/>
              <Image src={"/lab/lamp-" + selected.id + ".webp"} key={selected.id}
                fill unoptimized loading="eager" fetchPriority="high" alt={selected.name + " enamel table lamp with chrome stem and pull chain"} />
            </picture>
            <span>Online shop</span>
          </div>
          <div className={styles.options}>
            <h2>The Orbit lamp</h2>
            <fieldset disabled={pending}>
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
            <select id="pickup-location" value={store} disabled={pending}
              onChange={e => dispatch({ select: "store", index: Number(e.target.value) })}>
              {stores.map((s, i) => (
                <option key={s.name} value={i}>{s.name}{i === other && ` · ${alternate} available`}</option>
              ))}
            </select>
            <div className={styles.availability} data-empty={!available}>
              <p role="status" ref={status} tabIndex={-1}>
                {available === 0 ? "Sold out" : available === 1 ? "Last one" : available + " available"} at {shop.name}
              </p>
              {!available && (alternate ? (
                <span>
                  <button type="button" className="text-link" onClick={() => act("switch")}>
                    {initiallyEmpty ? `Try ${stores[other].name}` : `Switch to ${stores[other].name} (${alternate} available)`}
                  </button>
                  {initiallyEmpty && ` (${alternate} available)`}
                </span>
              ) : <span>{pending ? "No more available at either store." : "Choose another finish."}</span>)}
            </div>
            {pending ? (
              <p className={styles.confirm}>
                <PackageCheck aria-hidden="true" size={20}/>
                <span>{pickup}<br/>{pickupStatus[step]}</span>
              </p>
            ) : available > 0 && (
              <button ref={reserve} className={styles.reserve} type="button" onClick={() => act("reserve")}>Reserve one <ArrowRight aria-hidden="true" size={18}/></button>
            )}
          </div>
        </section>
        <section className={styles.staff} aria-label="Staff POS">
          <div className={styles.tag}><Store size={18} aria-hidden="true"/> Staff POS <span>{shop.name}</span></div>
          <div className={styles.row}>
            <Image width={64} height={64} src={"/lab/lamp-" + selected.id + ".webp"} alt="" unoptimized/>
            <strong>Orbit · {selected.name}</strong>
          </div>
          <dl aria-live="polite" aria-atomic="true">
            <div><dt>On hand</dt><dd>{onHand}</dd></div>
            <div><dt>On hold</dt><dd>{held}</dd></div>
            <div><dt>Available</dt><dd>{available}</dd></div>
          </dl>
          <div className={styles.register}>
            <button type="button" className={styles.sell} disabled={!available}
              aria-describedby={!available ? "counter-status" : undefined} onClick={() => act("sell")}>
              <Banknote size={21} aria-hidden="true"/> Sell 1 at counter
            </button>
            {!available && <p id="counter-status">{held ? "The last lamp is on hold for pickup." : "No lamps left on the shelf."}</p>}
          </div>
          <div className={styles.order}>
            <h2 ref={shipment} tabIndex={-1}>{step === "browse" ? "Online pickup" : pickupStatus[step]}</h2>
            {step === "browse" ? (
              <p>{pickupHint(available, !events.length)}</p>
            ) : (
              <>
                <p>{pickup} · {selected.name}</p>
                {pending ? (
                  <div className={styles.actions}>
                    <button type="button" className={styles.process} onClick={() => act(step === "ready" ? "collect" : "pack")}>
                      {step === "ready" ? "Complete pickup" : "Mark as packed"}<Check size={18} aria-hidden="true"/>
                    </button>
                    <button type="button" className="text-link" onClick={() => act("cancel")}>Cancel order</button>
                  </div>
                ) : <button type="button" className="text-link" onClick={() => act("reset")}>Start over</button>}
              </>
            )}
          </div>
          <div className={styles.ledger}>
            <h3>Recent stock events</h3>
            {!events.length && <p>Reservations and sales will appear here.</p>}
            <ol aria-live="polite" aria-relevant="additions">
              {events.map(event => (
                <li key={event.id}>
                  <span><i style={{ backgroundColor: finishes[event.finish].shade }}/>
                    {stores[event.store].name} · {finishes[event.finish].name}</span>
                  <strong data-kind={event.kind}>{eventLabels[event.kind]}</strong>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
