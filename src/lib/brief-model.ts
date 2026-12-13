// Tiny, inspectable bag-of-words classifier for the browser demo.
// The entire labelled corpus is fictional. No prompts or edits leave the tab.
export const briefs = [
  {
    id: "appointment", name: "Appointment", title: "Move a booking",
    example: "Guests should be able to move their appointment online and let the studio know when it changes.",
    training: [
      "A guest wants to reschedule a booking with the studio",
      "Move an appointment to another time slot in the calendar",
      "Guests can change the date of a fitting or cancel an appointment",
      "A receptionist updates a reservation for a clinic visit",
      "Let a client rebook an appointment online and notify the salon",
      "Déplacer un rendez-vous ou changer la date de la réservation",
    ],
    rules: [
      { label: "24 hours before", boundary: "at least 24 hours before the appointment", test: "Three hours before the visit, keep the original time and show how to contact the studio." },
      { label: "2 hours before", boundary: "at least two hours before the appointment", test: "Three hours before the visit, offer available times and release the old slot only after confirmation." },
    ],
    task: "Check the calendar again when saving. If the new slot is taken, preserve the original appointment.",
    verb: "move the booking", question: "How late can the time change?",
  },
  {
    id: "pickup", name: "Pickup", title: "Switch pickup stores",
    example: "Customers often pick the wrong store at checkout. Let them move their pickup order to another branch.",
    training: [
      "Let customers change the pickup store for an order",
      "Switch a collection to another shop after checkout",
      "An order might already be packed at the original branch",
      "Confirm that a product is in stock at the new store",
      "Staff can transfer a pickup to the other location",
      "Changer le point de retrait de la commande en magasin",
    ],
    rules: [
      { label: "Before packing", boundary: "until packing starts", test: "For a packed order, keep the original store and offer a staff handoff." },
      { label: "Before collection", boundary: "until collection", test: "For a packed order, verify stock at the new store and ask staff to unpack the original hold." },
    ],
    task: "Reserve stock at the new store before releasing the original hold. Confirm both counts.",
    verb: "change the pickup store", question: "When does the store choice lock?",
  },
  {
    id: "ticket", name: "Tickets", title: "Transfer a ticket",
    example: "A festival pass should be transferable to a friend before check-in. We need a way to cancel the old ticket.",
    training: [
      "A guest wants to share a festival ticket with a friend",
      "Transfer a concert pass to another attendee",
      "The organizer checks entry at the venue",
      "A ticket holder needs a replacement code before check-in",
      "Allow a name change on a ticket before the doors open",
      "Transférer un billet de spectacle à une autre personne",
    ],
    rules: [
      { label: "Before doors open", boundary: "until the doors open", test: "After the doors open, block the transfer and keep the original ticket active." },
      { label: "Before check-in", boundary: "until the first check-in", test: "After doors open, allow a transfer of an unscanned ticket. Block the old code immediately." },
    ],
    task: "Issue one replacement code, invalidate the original and check both at the door.",
    verb: "transfer the ticket", question: "When do transfers close?",
  },
] as const;

export type Brief = (typeof briefs)[number];
export type BriefRule = Brief["rules"][number];
export const roles = ["A verified customer", "A staff member"] as const;
export type Role = (typeof roles)[number];

const skip = new Set("the a an or and of new to at that another old can on for in let with should before after from de la le un une en".split(" "));
function words(text: string) {
  return (text.toLowerCase().normalize("NFD").replace(/\p{Mark}/gu, "").match(/[a-z]{2,}/g) ?? [])
    .filter(word => !skip.has(word));
}
const training = briefs.map(brief => {
  const counts = new Map<string, number>();
  const tokens = words(brief.training.join(" "));
  for (const word of tokens) counts.set(word, (counts.get(word) ?? 0) + 1);
  return { brief, counts, size: tokens.length };
});
const vocabulary = new Set(training.flatMap(row => [...row.counts.keys()]));

export function classifyRequest(text: string) {
  const tokens = [...new Set(words(text))].filter(word => vocabulary.has(word));
  // Equal priors, Laplace smoothing. Require a margin over the next topic
  // instead of assigning every unfamiliar request to a default.
  const scores = training.map(({ brief, counts, size }) => ({
    brief, evidence: tokens.filter(word => counts.has(word)),
    score: tokens.reduce((sum, word) => sum + Math.log(((counts.get(word) ?? 0) + 1) / (size + vocabulary.size)), 0),
  })).sort((a, b) => b.score - a.score);
  if (scores[0].score - scores[1].score < .85) return null;
  return { brief: scores[0].brief, evidence: scores[0].evidence.slice(0, 4) };
}

// Roles and cutoffs are explicit pattern suggestions. Missing or conflicting
// information is deliberately left open for the reviewer.
export function roleHint(text: string): Role | undefined {
  const user = /\b(guests?|customers?|clients?|ticket holders?)\b/i.test(text);
  const staff = /\b(staff|receptionists?|employees?|managers?)\b/i.test(text);
  if (user === staff || /\b(not|never|no|cannot|only if)\b/i.test(text)) return;
  return user ? roles[0] : roles[1];
}

export function cutoffHint(text: string, brief?: Brief) {
  if (!brief || /\b(not|never|cannot)\b/i.test(text)) return;
  const rules = brief.rules.filter(rule => text.toLowerCase().includes(rule.label.toLowerCase()));
  if (rules.length === 1) return rules[0];
}

export function buildPlan(brief: Brief, role: Role, rule: BriefRule) {
  return [
    role + " can " + brief.verb + " " + rule.boundary + ".",
    role === roles[0] ? "Verify the customer owns this record before showing any details." : "Check staff permissions and keep a record of the change.",
    brief.task,
    rule.test,
  ];
}
