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
export type Order = { store: number; finish: number; step: PickupStep };
export const initialOrder: Order = { store: 0, finish: 0, step: "browse" };
export type Operation = { select: "store" | "finish"; index: number } | "reserve" | "pack" | "collect" | "cancel" | "reset";

export function stock({ store, finish, step }: Order) {
  const held = Number(step === "reserved" || step === "ready");
  const onHand = stores[store].units[finish] - Number(step === "collected");
  return { available: onHand - held, onHand, held };
}

export function changeOrder(order: Order, operation: Operation): Order {
  if (operation === "reset") return initialOrder;
  if (typeof operation === "object") {
    const choices = operation.select === "store" ? stores : finishes;
    if (order.step !== "browse" || !choices[operation.index]) return order;
    return { ...order, [operation.select]: operation.index };
  }
  const { step } = order;
  if (step === "browse" && operation === "reserve" && stock(order).available) return { ...order, step: "reserved" };
  if (step === "reserved" && operation === "pack") return { ...order, step: "ready" };
  if (step === "ready" && operation === "collect") return { ...order, step: "collected" };
  if ((step === "reserved" || step === "ready") && operation === "cancel") return { ...order, step: "cancelled" };
  return order;
}
