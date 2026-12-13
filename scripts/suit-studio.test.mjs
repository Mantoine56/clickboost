import test from "node:test";
import assert from "node:assert/strict";
import {
  compareBaseline, describeLook, labelForLook, material, parseLook, parts, presets, summarizeLook, swapLooks,
} from "../src/lib/suit-studio/palette.ts";

test("the studio accepts all 648 looks and defaults malformed links to Signature", () => {
  const looks = Array.from({ length: 10000 }, (_, n) => String(n).padStart(4, "0"));
  assert.equal(looks.filter(code => parseLook(code) === code).length, 648);
  for (const invalid of [undefined, null, 1150, "115", "11500", "6000", "0600", "0060", "0003", " 0050", "0440x"]) {
    assert.equal(parseLook(invalid), "0000");
  }
  assert.equal(parseLook("5552"), "5552");
});

test("curated looks and case study links use jacket, tie, square, shirt order", () => {
  assert.deepEqual(presets.map(({ name, code }) => [name, parseLook(code)]), [
    ["Signature", "0000"], ["Evening", "1150"], ["Garden", "3450"], ["Autumn", "4330"],
  ]);
  assert.equal(describeLook("0050"), "Midnight navy jacket, Claret tie, Ivory pocket square, White shirt");
  assert.equal(describeLook("0440"), "Midnight navy jacket, Dark emerald tie, Dark emerald pocket square, White shirt");
  assert.equal(describeLook("0230"), "Midnight navy jacket, Navy tie, Champagne pocket square, White shirt");
  assert.equal(describeLook("3450"), "Camel jacket, Dark emerald tie, Ivory pocket square, White shirt");
  assert.deepEqual(parts.map(part => part.row), [0, 1, 1, 2]);
});

test("the live summary includes both silks and the shirt in fitting order", () => {
  assert.equal(summarizeLook("0000"), "Midnight navy · Claret tie · Claret square · White shirt");
  assert.equal(summarizeLook("0050"), "Midnight navy · Claret tie · Ivory square · White shirt");
  assert.equal(summarizeLook("4231"), "Burgundy · Navy tie · Champagne square · Pale blue shirt");
});

test("reference labels use the preset name only for an exact four-piece match", () => {
  for (const { code, name } of presets) assert.equal(labelForLook(code), name);
  assert.equal(labelForLook("3440"), "Camel · Dark emerald");
  assert.equal(labelForLook("3452"), "Camel · Dark emerald");
  assert.equal(labelForLook("0050"), "Midnight navy · Claret");
});

test("one-click compare always opens against a different look", () => {
  assert.equal(compareBaseline("0000"), "1150");
  assert.equal(compareBaseline("1150"), "0000");
  assert.equal(compareBaseline("0050"), "0000");
});

test("swapping custom looks preserves their full codes and is reversible", () => {
  const swapped = swapLooks("0050", "4231");
  assert.deepEqual(swapped, { reference: "4231", active: "0050" });
  assert.deepEqual(swapLooks(swapped.reference, swapped.active), { reference: "0050", active: "4231" });
  assert.deepEqual(swapLooks("3452", "3452"), { reference: "3452", active: "3452" });
});

test("the two silk controls share swatches but select distinct dye curves", () => {
  const dyes = new Uint8ClampedArray(21 * 1024);
  for (let i = 0; i < 21; i++) dyes.fill(i, i * 1024, (i + 1) * 1024);
  for (const [code, rows] of [["0000", [0, 6, 12, 18]], ["5552", [5, 11, 17, 20]], ["4231", [4, 8, 15, 19]]]) {
    const ramp = material(dyes, code);
    assert.equal(ramp.length, 4096);
    assert.ok(ramp.every((value, i) => value === rows[Math.floor(i / 1024)]));
  }
});
