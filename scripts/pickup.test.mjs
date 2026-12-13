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
