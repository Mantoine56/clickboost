import { test } from "node:test";
import assert from "node:assert/strict";
import { changeOrder, stock, stores, initialOrder } from "../src/lib/pickup.ts";

test("the shop cannot reserve unavailable items, double-buy or double-decrement a pickup",()=>{
  for (const [store,s] of stores.entries()) for (const [finish,count] of s.units.entries()) {
    const original = { ...initialOrder, store, finish };
    const hold = changeOrder(original,"reserve");
    if (!count) {
      assert.equal(hold,original);
      continue;
    }
    assert.deepEqual(stock(hold),{available:count-1,held:1,onHand:count});
    assert.equal(changeOrder(hold,"reserve"),hold);
    assert.equal(changeOrder(hold,"collect"),hold);
    assert.equal(changeOrder(hold,{select:"store",index:1-store}),hold);
    const packed = changeOrder(hold,"pack");
    assert.deepEqual(stock(packed),stock(hold));
    const done=changeOrder(packed,"collect");
    assert.deepEqual(stock(done),{available:count-1,held:0,onHand:count-1});
    assert.equal(changeOrder(done,"collect"),done);
    assert.equal(changeOrder(done,"cancel"),done);
    for(const stage of [packed,hold]){
      assert.deepEqual(stock(changeOrder(stage,"cancel")),stock(original));
    }
    assert.deepEqual(changeOrder(done,"reset"),initialOrder);
  }
});

const poppy = changeOrder(initialOrder, { select: "finish", index: 1 });

test("the first channel to claim the last lamp wins", () => {
  const sold = changeOrder(poppy, "sell");
  assert.deepEqual(stock(sold), { available: 0, held: 0, onHand: 0 });
  assert.equal(changeOrder(sold, "reserve"), sold);
  assert.equal(changeOrder(sold, "sell"), sold);

  const reserved = changeOrder(poppy, "reserve");
  for (const stage of [reserved, changeOrder(reserved, "pack")]) {
    assert.deepEqual(stock(stage), { available: 0, held: 1, onHand: 1 });
    assert.equal(changeOrder(stage, "sell"), stage);
  }
  assert.deepEqual(stock(poppy), { available: 1, held: 0, onHand: 1 });
});

test("counter sales leave held lamps alone and collection removes the lamp only once", () => {
  const hold = changeOrder(initialOrder, "reserve");
  const sale = changeOrder(hold, "sell");
  assert.deepEqual(stock(sale), { available: 1, held: 1, onHand: 2 });
  const ready = changeOrder(sale, "pack");
  const lastSale = changeOrder(ready, "sell");
  assert.deepEqual(stock(lastSale), { available: 0, held: 1, onHand: 1 });
  assert.equal(changeOrder(lastSale, "sell"), lastSale);
  const done = changeOrder(lastSale, "collect");
  assert.deepEqual(stock(done), { available: 0, held: 0, onHand: 0 });
  assert.equal(changeOrder(done, "collect"), done);
  assert.deepEqual(stock(changeOrder(lastSale, "cancel")), { available: 1, held: 0, onHand: 1 });
  assert.deepEqual(stock(changeOrder(ready, "collect")), { available: 1, held: 0, onHand: 1 });
});

test("stock survives colour and branch changes and neither branch can sell below zero", () => {
  const sold = changeOrder(poppy, "sell");
  const glebe = changeOrder(sold, "switch");
  assert.equal(glebe.store, 1);
  assert.equal(stock(glebe).available, 2);
  const cobalt = changeOrder(glebe, { select: "finish", index: 0 });
  assert.equal(stock(cobalt, 0).available, 3);
  const back = changeOrder(cobalt, { select: "finish", index: 1 });
  assert.equal(stock(back, 0).available, 0);
  const empty = changeOrder(changeOrder(back, "sell"), "sell");
  assert.equal(changeOrder(empty, "switch"), empty);
  assert.equal(changeOrder(empty, "sell"), empty);
  assert.deepEqual(changeOrder(empty, "reset"), initialOrder);
});

test("switching to available stock keeps the open pickup at its original branch", () => {
  const hold = changeOrder(poppy, "reserve");
  const switched = changeOrder(hold, "switch");
  assert.deepEqual(stock(switched), { available: 2, held: 0, onHand: 2 });
  assert.deepEqual(stock(switched, 0), { available: 0, held: 1, onHand: 1 });
  assert.equal(changeOrder(switched, "reserve"), switched);
  const sale = changeOrder(switched, "sell");
  const done = changeOrder(changeOrder(sale, "pack"), "collect");
  assert.deepEqual(stock(done), { available: 1, held: 0, onHand: 1 });
  assert.deepEqual(stock(done, 0), { available: 0, held: 0, onHand: 0 });
  assert.equal(done.events[0].store, 0);
  assert.equal(done.events[1].store, 1);
  const released = changeOrder(sale, "cancel");
  assert.deepEqual(stock(released, 0), stock(poppy));
  assert.equal(released.events[0].store, 0);
});

test("the ledger keeps only the four newest stock changes with their branch and finish", () => {
  const sale = changeOrder(initialOrder, "sell");
  const selected = changeOrder(sale, { select: "finish", index: 1 });
  const hold = changeOrder(selected, "reserve");
  const ready = changeOrder(hold, "pack");
  assert.equal(ready.events, hold.events);
  const switched = changeOrder(ready, "switch");
  const nextSale = changeOrder(switched, "sell");
  const released = changeOrder(nextSale, "cancel");
  const again = changeOrder(released, "reserve");
  assert.deepEqual(again.events, [
    { id: 5, kind: "reserve", store: 1, finish: 1 },
    { id: 4, kind: "cancel", store: 0, finish: 1 },
    { id: 3, kind: "sell", store: 1, finish: 1 },
    { id: 2, kind: "reserve", store: 0, finish: 1 },
  ]);
  assert.deepEqual(changeOrder(changeOrder(again, "pack"), "collect").events[0],
    { id: 6, kind: "collect", store: 1, finish: 1 });
  assert.deepEqual(changeOrder(again, "reset").events, []);
});
