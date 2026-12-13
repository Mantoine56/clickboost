export const finishes = [
  { id: "ink", name: "Cobalt", shade: "#233faa" },
  { id: "poppy", name: "Poppy", shade: "#bd4429" },
  { id: "olive", name: "Olive", shade: "#636b29" },
] as const;
export const stores = [
  { name: "Westboro", units: [3, 1, 0] },
  { name: "The Glebe", units: [0, 2, 4] },
] as const;

export type PickupStep = "browse" | "reserved" | "ready" | "collected" | "cancelled";
type StockEvent = {
  id: number;
  store: number;
  finish: number;
  kind: "reserve" | "sell" | "collect" | "cancel";
};
export type Order = {
  store: number;
  finish: number;
  step: PickupStep;
  pickupStore: number;
  pickupNumber: number;
  shelf: readonly (readonly number[])[];
  events: readonly StockEvent[];
};
export const initialOrder: Order = {
  store: 0, finish: 0, step: "browse", pickupStore: 0, pickupNumber: 40,
  shelf: stores.map(store => store.units), events: [],
};
export type Operation = { select: "store" | "finish"; index: number }
  | StockEvent["kind"] | "pack" | "switch" | "reset";

export function stock(order: Order, store = order.store) {
  const onHand = order.shelf[store][order.finish];
  const held = Number(store === order.pickupStore && (order.step === "reserved" || order.step === "ready"));
  return { available: onHand - held, onHand, held };
}

function record(order: Order, kind: StockEvent["kind"], step: PickupStep): Order {
  // A shopper can switch branches while staff still have the original ticket.
  const store = kind === "collect" || kind === "cancel" ? order.pickupStore : order.store;
  const { finish, events } = order;
  const event = { id: (events[0]?.id ?? 0) + 1, store, finish, kind };
  let shelf = order.shelf;
  if (kind === "sell" || kind === "collect") {
    const units = shelf[store];
    shelf = shelf.with(store, units.with(finish, units[finish] - 1));
  }
  return {
    ...order, step, shelf,
    pickupStore: kind === "reserve" ? store : order.pickupStore,
    pickupNumber: order.pickupNumber + Number(kind === "reserve"),
    events: [event, ...events.slice(0, 3)],
  };
}

export function changeOrder(order: Order, operation: Operation): Order {
  if (operation === "reset") return initialOrder;
  const { step } = order;
  const pending = step === "reserved" || step === "ready";
  if (typeof operation === "object") {
    const choices = operation.select === "store" ? stores : finishes;
    if (pending || !choices[operation.index]) return order;
    return { ...order, step: "browse", [operation.select]: operation.index };
  }
  if (operation === "switch") {
    const other = 1 - order.store;
    if (stock(order).available || !stock(order, other).available) return order;
    return { ...order, store: other, step: pending ? step : "browse" };
  }
  if (operation === "sell" && stock(order).available > 0) return record(order, "sell", step);
  if (!pending && operation === "reserve" && stock(order).available > 0) return record(order, "reserve", "reserved");
  if (step === "reserved" && operation === "pack") return { ...order, step: "ready" };
  if (step === "ready" && operation === "collect") return record(order, "collect", "collected");
  if (pending && operation === "cancel") return record(order, "cancel", "cancelled");
  return order;
}
