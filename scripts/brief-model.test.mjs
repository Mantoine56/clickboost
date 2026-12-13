import { test } from "node:test";
import assert from "node:assert/strict";
import { inquiries, triage } from "../src/lib/brief-model.ts";

const expected = [
  ["FR", "Appointment change", "Urgent", "Cutoff window", "Date confirmation", /24 heures/, /vendredi prochain/],
  ["EN", "Stock & alterations", "Time-sensitive", "Hold limit", "Express alterations", /24 hours/, /in person/],
  ["EN", "Website quote", "Time-sensitive", "Platform ownership", "French content", /admin access/, /French translation/],
  ["FR", "Return or exchange", "Urgent", "Without receipt", "Approval level", /crédit en magasin/, /direction/],
];

function choose(rule, index = 0) {
  return { [rule.label]: rule.choices[index].label };
}

for (const [index, [language, intent, urgency, first, second, lineA, lineB]] of expected.entries()) {
  const { name, message } = inquiries[index];

  test(name + " extracts evidence without rewriting the inquiry", () => {
    const result = triage(message);
    assert.deepEqual([result.language, result.intent, result.urgency], [language, intent, urgency]);
    assert.equal(result.highlights.map(mark => mark.text).join(""), message);
    assert.ok(result.highlights.some(mark => mark.kind === "fact"));
    assert.deepEqual(result.pending.map(rule => rule.label), [first, second]);
    for (const rule of result.pending) {
      assert.ok(rule.reason);
      assert.ok(result.highlights.some(mark => mark.kind === "pending" && mark.text === rule.cue));
    }
    assert.equal(result.brief, null);
    assert.match(result.reply, language === "FR" ? /^Bonjour/ : /^Hi!/);
  });

  test(name + " requires two valid decisions and revises the reply and brief", () => {
    const [a, b] = triage(message).review;
    const partial = triage(message, choose(a));
    assert.equal(partial.pending.length, 1);
    assert.equal(partial.brief, null);
    assert.match(partial.reply, lineA);
    assert.doesNotMatch(partial.reply, lineB);
    assert.equal(triage(message, choose(b)).brief, null);
    assert.equal(triage(message, { ...choose(a), [second]: "invalid" }).brief, null);

    const decisions = { ...choose(a), ...choose(b) };
    const approved = triage(message, decisions);
    assert.equal(approved.pending.length, 0);
    assert.equal(approved.highlights.filter(mark => mark.kind === "resolved").length, 2);
    assert.match(approved.reply, lineA);
    assert.match(approved.reply, lineB);
    for (const text of [message, approved.reply, ...Object.values(approved.handoff)]) {
      assert.ok(text && approved.brief.includes(text));
    }
    for (const rule of [a, b]) {
      const updated = triage(message, { ...decisions, ...choose(rule, 1) });
      assert.ok(updated.reply.includes(rule.choices[1].line));
      assert.ok(!updated.reply.includes(rule.choices[0].line));
      assert.ok(updated.brief.includes(updated.reply));
      assert.notEqual(updated.brief, approved.brief);
    }
  });
}

test("custom requests choose a reply language independently of the example topic", () => {
  for (const [message, language, intent, urgency] of [
    ["Please reschedule my appointment for next Monday.", "EN", "Appointment change", "Time-sensitive"],
    ["Pouvez-vous réserver ce manteau et faire les retouches demain?", "FR", "Stock & alterations", "Urgent"],
    ["Allo, un devis pour la refonte de mon site bilingue?", "FR", "Website quote", "Routine"],
    ["Can I exchange a gift without a receipt tonight?", "EN", "Return or exchange", "Urgent"],
    ["Je n’ai pas reçu ma commande, c’est urgent!", "FR", "Order inquiry", "Urgent"],
    ["Bonjour, pouvez-vous m’aider?", "FR", "General inquiry", "Routine"],
    ["Need the patio opened ASAP!", "EN", "General inquiry", "Urgent"],
    ["???", "EN", "General inquiry", "Routine"],
  ]) {
    const result = triage(message);
    assert.deepEqual([result.language, result.intent, result.urgency], [language, intent, urgency], message);
    const [a, b] = result.review;
    assert.equal(result.brief, null);
    const ready = triage(message, { ...choose(a), ...choose(b) });
    assert.match(ready.reply, language === "FR" ? /^Bonjour/ : /^Hi!/);
    assert.ok(ready.brief.includes(ready.reply));
    assert.ok(!ready.reply.includes("Marc"));
  }
  assert.equal(triage("  \n "), null);
});

test("custom order numbers, budgets, dates and cutoffs affect review prompts", () => {
  assert.equal(triage("Where is my order?").review[0].label, "Missing order number");
  const order = triage("Où est ma commande #OT-2048?");
  assert.equal(order.review[0].label, "Order lookup");
  assert.equal(order.review[0].cue, "#OT-2048");
  assert.equal(triage("How much for a paint job?").review[1].label, "Missing budget");
  const priced = triage("A quote for painting, budget $500 by June 12");
  assert.equal(priced.review[1].cue, "June 12");
  assert.ok(priced.highlights.some(mark => mark.text === "$500"));
  const clinic = triage("Déplacer mon RDV le 18 mars");
  assert.equal(clinic.review[0].label, "Cutoff window");
  assert.equal(clinic.review[1].cue, "18 mars");
  assert.notEqual(clinic.review[1].reason, triage(inquiries[0].message).review[1].reason);
});

test("edits use the customer’s new details without leaking example values", () => {
  const clinic = triage(inquiries[0].message.replace("Marc", "Léa").replace("Kanata", "Orléans"));
  assert.match(clinic.reply, /Bonjour Léa!.*Orléans/);
  assert.doesNotMatch(clinic.reply, /Marc|Kanata/);
  const site = triage(inquiries[2].message.replace("30", "52"));
  assert.match(site.reply, /52-page site/);
  assert.doesNotMatch(site.reply, /30-page/);
  assert.equal(triage("Please cancel order #945").intent, "Order inquiry");
});

test("a manager decision routes both the live handoff and the downloaded brief", () => {
  const message = inquiries[3].message;
  const [proof, authority] = triage(message).review;
  const manager = triage(message, { ...choose(proof), ...choose(authority) });
  assert.equal(manager.handoff.owner, "Store manager");
  assert.match(manager.brief, /Owner: Store manager/);
  const desk = triage(message, { ...choose(proof), ...choose(authority, 1) });
  assert.equal(desk.handoff.owner, "Returns desk");
  assert.doesNotMatch(desk.brief, /Store manager/);
});
