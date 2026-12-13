export const inquiries = [
  {
    name: "Clinic reschedule", language: "FR",
    message: "Bonjour, j'ai un rendez-vous de physio demain à 14h à Kanata mais j'ai un imprévu. Pouvez-vous me déplacer à vendredi prochain en après-midi? Merci — Marc",
  },
  {
    name: "Retail stock hold", language: "EN",
    message: "Hi! Saw the dark green suit in 40R online — can you hold it at Westboro until Saturday? Also need hems done before next Thursday's wedding.",
  },
  {
    name: "Service quote", language: "EN",
    message: "Looking to redo our firm's site this spring, we have around 30 pages and a French side. Can you send a ballpark price?",
  },
  {
    name: "Missing-receipt return", language: "FR",
    message: "Allô, j'ai acheté un cadeau chez vous la semaine dernière mais j'ai perdu le reçu. Je peux l'échanger pour une autre taille ce soir?",
  },
];

type Language = "EN" | "FR";
type Handoff = { owner: string; next: string; verify: string };
type Choice = { label: string; line: string; handoff?: Partial<Handoff> };
type Rule = { label: string; reason: string; cue?: string; choices: [Choice, Choice] };
type Workflow = Handoff & {
  intent: string; signal?: string;
  opening: string; rules: [Rule, Rule];
};
export type Decisions = Record<string, string>;

const french = new Set(`
  bonjour salut allo bonsoir merci je j mon ma mes un une le la les des du de pour en vous nous est
  quel quelle combien quand avec sans voudrais puis besoin demain aujourd soir vite prochain prochaine
  rendez-vous rdv devis soumission prix tarif cout commande colis suivi annuler deplacer renvoyer horaire
  souhaite disponibilite recu livraison echange echanger retour remboursement reserver disponible aide
  lundi mardi mercredi jeudi vendredi samedi dimanche
`.trim().split(/\s+/));
const english = new Set(`
  hi hello hey please thanks i am we you it a an the my our can could is need in to for from with by this
  when what looking how much today tomorrow tonight order appointment hold price quote refund return
  exchange receipt help
`.trim().split(/\s+/));

function detectLanguage(message: string) {
  const words = message.match(/rendez-vous|[\p{L}]+/giu) ?? [];
  const cues: Record<Language, string[]> = { EN: [], FR: [] };
  for (const word of words) {
    const token = word.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    if (french.has(token) || /[àâçéèêëîïôùûüœ]/i.test(word)) cues.FR.push(word);
    else if (english.has(token)) cues.EN.push(word);
  }
  const language: Language = cues.FR.length > cues.EN.length ? "FR" : "EN";
  return { language, languageCue: cues[language][0] };
}

function extract(message: string) {
  const match = (pattern: RegExp) => message.match(pattern)?.[0];
  const urgent = match(/\b(?:asap|urgente?|immediately|right away|today|tonight|tomorrow|demain|aujourd['’]hui|ce soir|tout de suite|dès que possible|au plus vite)\b/i);
  const day = match(/\b(?:(?:next|this|until|by|before next) )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)(?: prochain)?\b/i);
  const date = match(/\b(?:\d{1,4}[-/]\d{1,2}(?:[-/]\d{1,4})?|\d{1,2} (?:janvier|f[ée]vrier|mars|avril|mai|juin|juillet|ao[uû]t|septembre|octobre|novembre|d[ée]cembre)|(?:january|february|march|april|may|june|july|august|september|october|november|december) \d{1,2})\b/i);
  const timing = date ?? day ?? match(/\b(?:this (?:spring|summer|fall|winter)|next (?:week|month)|ce printemps|la semaine prochaine|deadline|avant|before|ce matin)\b/i);
  const order = match(/(?:#|\b(?:order|commande)\s*(?:(?:number|no\.?|n[°º])\s*)?:?\s*)[a-z-]*\d[\w-]*/i);
  const budget = match(/(?:\$\s*\d[\d,.]*|\d[\d,. ]*\s*(?:\$|CAD\b|dollars?\b))/i);
  const receipt = match(/(?:lost|misplaced|no|without|missing|don['’]t have|perdu|sans|pas de|plus de) (?:my |the |a |le |mon |de )?(?:receipt|re[cç]u)\b/i);
  const exchange = match(/(?:\b(?:returns?|exchange|refund|retour(?:ner)?|renvoyer|rembours\w*)|[ée]chang(?:er?|es?))\b/i);
  const appointment = match(/\b(?:rendez[- ]?vous|rdv|physio|appointment|reschedul\w*|rebook|booking|d[ée]placer|reporter)\b/i);
  const hold = match(/\b(?:hold|stock|reserve|set aside|r[ée]server|mettre de c[oô]t[ée])\b/i);
  const fitting = match(/\b(?:hems?|hemming|alterations?|fitting|ourlets?|retouches?|essayage)\b/i);
  const site = match(/\b(?:websites?|site(?: web)?|refonte|web design|wordpress|shopify)\b/i);
  const quote = match(/\b(?:quotes?|pricing|price|cost|estimate|how much|ballpark price|devis|combien|soumission|tarifs?|prix|co[uû]t|estimation)\b/i);
  const purchase = match(/\b(?:order|package|delivery|shipping|tracking|commande|livraison|colis|suivi)\b/i);
  const translation = match(/\b(?:french(?: side)?|bilingual|fran[cç]ais[e]?|bilingue|traduction)\b/i);
  const deadline = match(/\b(?:before|by) (?:next )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  const signature = message.match(/(?:merci|thanks)\s*[—–,-]\s*([\p{L}’-]{2,35})\s*[.!]?$/iu)?.[1];
  const pages = message.match(/\b(\d{1,4})[ -]pages?\b/i)?.[1];
  const urgency = urgent ? "Urgent" : timing ? "Time-sensitive" : "Routine";
  return { ...detectLanguage(message), urgent, timing, day, date, deadline, urgency, order, budget, receipt, exchange,
    appointment, hold, fitting, site, quote, purchase, translation, signature, pages,
    time: match(/\b\d{1,2}(?:h\d{0,2}|:\d{2}| ?[ap]m)\b/i),
    size: match(/\b(?:\d{2}[RSL]|(?:size|taille) (?:[XSML]+|\d{1,3}))\b/i),
    branch: match(/\b(?:Westboro|Kanata|Orl[ée]ans|Nepean|Barrhaven|Glebe)\b/i),
  };
}

function workflow(message: string, facts: ReturnType<typeof extract>): Workflow {
  const { language, urgent, timing, day, date, order, budget, receipt, exchange, appointment, hold, fitting, site, quote, purchase, translation } = facts;
  const local = (en: string, fr: string) => language === "FR" ? fr : en;
  const choice = (label: string, en: string, fr: string, handoff?: Partial<Handoff>): Choice => ({
    label, line: local(en, fr), handoff,
  });
  const hello = local("Hi", "Bonjour") + (facts.signature ? " " + facts.signature + "!" : "!");
  const followUp: Rule = {
    label: "Follow-up", cue: timing ?? urgent,
    reason: timing || urgent ? "The requested timing needs a staff check." : "There’s no deadline to plan around.",
    choices: [
      timing || urgent
        ? choice("Check flexibility", "Is there any flexibility in your timing?", "Avez-vous une certaine flexibilité pour le délai?")
        : choice("Ask for a deadline", "When do you need this by?", "Pour quelle date en avez-vous besoin?"),
      choice("Check timing first", "We’ll check our schedule and get back to you with a timeline.", "Nous vérifierons nos disponibilités avant de vous proposer un délai."),
    ],
  };
  const lookup: Rule = order ? {
    label: "Order lookup", cue: order, reason: "The order number needs to be matched to a purchase.",
    choices: [
      choice("Check the order", "We’ll check the purchase against the order number you sent.", "Nous vérifierons l’achat à l’aide du numéro de commande fourni."),
      choice("Confirm purchase date", "Could you confirm the purchase date so we can locate the right order?", "Pouvez-vous confirmer la date d’achat pour nous aider à retrouver la commande?"),
    ],
  } : {
    label: "Missing order number", cue: purchase ?? exchange, reason: "The team needs a way to find the purchase.",
    choices: [
      choice("Ask for order number", "Could you send your order number?", "Pouvez-vous nous donner votre numéro de commande?"),
      choice("Ask for purchase details", "When and where did you make the purchase?", "Quand et où avez-vous fait cet achat?"),
    ],
  };

  if (receipt || exchange) return {
    intent: "Return or exchange", signal: exchange, owner: "Returns desk",
    next: "Find the purchase and check exchange eligibility.", verify: "Check the item’s condition and the return window.",
    opening: /une autre taille|another size/i.test(message)
      ? local("Hi! We’ll check whether we have the size you need for an exchange.", "Bonjour! Nous vérifierons si la taille souhaitée est disponible pour un échange.")
      : local("Hi! Thanks for getting in touch about your purchase.", "Bonjour! Merci de nous avoir écrit au sujet de votre achat."),
    rules: [
      receipt ? {
        label: "Without receipt", cue: receipt, reason: "Can staff offer a refund without a receipt or only store credit?",
        choices: [
          choice("Store credit only", "Without a receipt, eligible returns qualify for store credit only.", "Sans reçu, nous offrons uniquement un crédit en magasin pour les retours admissibles."),
          choice("Refund with proof", "We can consider a refund if you have another proof of purchase.", "Nous pouvons envisager un remboursement sur présentation d’une autre preuve d’achat."),
        ],
      } : lookup,
      {
        label: "Approval level", cue: message.match(/(?:une autre taille|another size|ce soir|tonight)/i)?.[0] ?? exchange,
        reason: "Who can authorize the return or exchange?",
        choices: [
          choice("Manager required", "A manager must approve the request first.", "Il faudra d’abord obtenir l’accord de la direction.",
            { owner: "Store manager" }),
          choice("Returns desk", "Our returns team can review your request directly.", "Notre équipe des retours peut traiter votre demande directement."),
        ],
      },
    ],
  };

  if (appointment) return {
    intent: "Appointment change", signal: appointment, owner: "Reception",
    next: "Check the current booking and contact the client.", verify: "Verify the notice period before releasing the original slot.",
    opening: hello + " " + local(
      "We’ll keep your appointment" + (facts.branch ? " in " + facts.branch : "") + " until we confirm the change with you.",
      "Nous maintenons votre rendez-vous" + (facts.branch ? " à " + facts.branch : "") + " jusqu’à ce que nous confirmions le changement avec vous.",
    ),
    rules: [
      {
        label: "Cutoff window", cue: facts.time ?? urgent ?? appointment,
        reason: "Does the 24-hour cancellation policy apply to this change?",
        choices: [
          choice("Apply 24 hours", "We’ll check whether your request meets our 24-hour notice policy.", "Nous vérifierons si votre demande respecte le préavis de 24 heures."),
          choice("Waive the cutoff", "We can waive the notice period this time.", "Nous pouvons faire une exception au délai de préavis cette fois-ci.",
            { verify: "Record the exception before releasing the original slot." }),
        ],
      },
      {
        label: "Date confirmation", cue: day ?? date ?? (urgent ? undefined : appointment),
        reason: day && !date ? "A weekday alone can point to two different dates." : date ? "Staff must confirm the date before making a change." : "The exact appointment date needs confirmation.",
        choices: [
          date
            ? choice("Verify availability", "We’ll check availability for " + date + ".", "Nous vérifierons les disponibilités pour le " + date + ".")
            : choice("Ask for exact date", "Could you confirm the exact date you mean?",
              day ? "Quelle date avez-vous en tête pour « " + day + " »?" : "Pouvez-vous préciser la date souhaitée?"),
          choice("Call to confirm", "We’ll call to confirm the date with you.", "Nous vous appellerons pour confirmer la date avec vous.",
            { next: "Check the calendar and call to confirm the date." }),
        ],
      },
    ],
  };

  if (hold || fitting) {
    const stock = "We’ll check stock" + (facts.branch ? " at " + facts.branch : "") + (facts.size ? " in " + facts.size : "");
    const tailoring = facts.deadline ? " and ask our tailor if we can finish " + facts.deadline : " and confirm the timing with our tailor";
    return {
      intent: fitting ? "Stock & alterations" : "Stock hold", signal: hold ?? fitting, owner: "Sales floor",
      next: fitting ? "Check stock and ask the tailor for a completion date." : "Check stock and agree on a pickup time.",
      verify: "Verify availability before promising a hold.",
      opening: local(
        "Hi! " + stock + (fitting ? tailoring : "") + ".",
        "Bonjour! Nous vérifierons le stock" + (facts.branch ? " à " + facts.branch : "") + (fitting ? " et les délais de retouche" : "") + ".",
      ),
      rules: [
        {
          label: "Hold limit", cue: timing ?? hold, reason: "How long can staff set an available item aside?",
          choices: [
            choice("24 hours", "We can hold available items for up to 24 hours.", "Nous pouvons mettre les articles disponibles de côté pendant 24 heures."),
            choice("48 hours", "We can hold available items for up to 48 hours.", "Nous pouvons mettre les articles disponibles de côté pendant 48 heures."),
          ],
        },
        fitting ? {
          label: "Express alterations", cue: fitting, reason: "Do rush alterations require an in-person fitting first?",
          choices: [
            choice("Fitting first", "For express alterations, we need to fit you in person first. When could you come in?", "Pour les retouches express, il faut d’abord faire un essayage en magasin. Quand pourriez-vous passer?",
              { next: "Check stock and book a fitting with the tailor." }),
            choice("Accept measurements", "For express service, can you send your measurements so our tailor can check the timing?", "Pour le service express, pouvez-vous envoyer vos mesures pour que notre équipe vérifie les délais?"),
          ],
        } : followUp,
      ],
    };
  }

  if (quote || site) return {
    intent: site ? "Website quote" : "Service quote", signal: quote ?? site, owner: "Sales lead",
    next: site ? "Confirm the platform and scope before estimating." : "Confirm the scope and prepare an estimate.",
    verify: "Check labour and third-party costs before quoting.",
    opening: site && facts.pages ? local(
      "Hi! We can put together a ballpark estimate for your " + facts.pages + "-page site.",
      "Bonjour! Nous pouvons préparer une estimation pour votre site de " + facts.pages + " pages.",
    ) : local("Hi! We’d be happy to put an estimate together.", "Bonjour! Nous pouvons préparer une estimation pour vous."),
    rules: [
      site ? {
        label: "Platform ownership", cue: site, reason: "Who controls the current site and its CMS?",
        choices: [
          choice("Ask about access", "Which platform do you use, and does your team have admin access?", "Quelle plateforme utilisez-vous et avez-vous les droits d’administration?"),
          choice("Plan a new build", "We’ll base the estimate on a new site that your team will own.", "Nous baserons l’estimation sur un nouveau site dont vous serez propriétaire."),
        ],
      } : {
        label: "Project scope", cue: quote, reason: "A price depends on which services are included.",
        choices: [
          choice("Ask for details", "What would you like the estimate to cover?", "Que souhaitez-vous inclure dans l’estimation?"),
          choice("Offer a call", "Could we schedule a short call to go over the work?", "Pouvons-nous prévoir un court appel pour préciser les travaux?"),
        ],
      },
      translation ? {
        label: "French content", cue: translation, reason: "Is the French copy ready or should the quote include translation?",
        choices: [
          choice("Check existing copy", "Do you already have the French translation?", "Avez-vous déjà la traduction française?"),
          choice("Include translation", "We’ll list French translation as a separate cost.", "Nous indiquerons le coût de la traduction française séparément.",
            { verify: "Verify the translation rate and word count before quoting." }),
        ],
      } : budget ? followUp : {
        label: "Missing budget", cue: quote, reason: "No price range was provided to guide the estimate.",
        choices: [
          choice("Ask for a range", "What budget range do you have in mind?", "Quelle fourchette de prix avez-vous en tête?"),
          choice("Offer options", "We’ll break the price down into essentials and optional extras.", "Nous distinguerons les coûts essentiels des options."),
        ],
      },
    ],
  };

  if (purchase || order) return {
    intent: "Order inquiry", signal: purchase ?? order, owner: "Order desk",
    next: "Locate the purchase and check its status.", verify: "Match the customer to the order before sharing details.",
    opening: local("Hi! We can look into your order.", "Bonjour! Nous pouvons vérifier votre commande."),
    rules: [lookup, followUp],
  };

  return {
    intent: "General inquiry", owner: "Customer service", signal: undefined,
    next: "Clarify the request and assign a team member.", verify: "Confirm who will reply and when.",
    opening: local("Hi! Thanks for reaching out.", "Bonjour! Merci de nous avoir écrit."),
    rules: [
      {
        label: "Clarification", reason: "The team needs more context to route the request.",
        choices: [
          choice("Ask what they need", "What would you like us to help with?", "Comment pouvons-nous vous aider?"),
          choice("Offer a call", "Would a quick phone call help us work through the details?", "Souhaitez-vous en discuter au téléphone?"),
        ],
      },
      followUp,
    ],
  };
}

export function triage(message: string, decisions: Decisions = {}) {
  if (!message.trim()) return null;
  const facts = extract(message);
  const { intent, owner, next, verify, opening, signal, rules } = workflow(message, facts);
  const review = rules.map(rule => ({
    ...rule, selected: rule.choices.find(choice => choice.label === decisions[rule.label]),
  }));
  const pending = review.filter(rule => !rule.selected);
  const reply = [opening, ...review.map(rule => rule.selected?.line)].filter(Boolean).join(" ");
  const evidence = [facts.languageCue, signal, facts.urgent, facts.deadline, facts.timing, facts.time, facts.size, facts.order, facts.budget, facts.pages];
  const highlights = annotate(message, evidence, review);
  const { language, urgency } = facts;
  const handoff = { owner, next, verify };
  for (const rule of review) Object.assign(handoff, rule.selected?.handoff);
  const brief = pending.length ? null : [
    "ClickBoost · Ottawa inbox triage", [language, intent, urgency].join(" · "), message,
    ...review.map(rule => rule.label + ": " + rule.selected?.label),
    "Approved reply", reply, "Staff handoff", "Owner: " + handoff.owner, "Next step: " + handoff.next, "Verification check: " + handoff.verify,
  ].join("\n\n");
  return { language, intent, urgency, highlights, review, pending, reply, handoff, brief };
}

// Keep original punctuation and accents. Review cues take precedence over overlapping facts.
function annotate(message: string, evidence: (string | undefined)[], review: (Rule & { selected?: Choice })[]) {
  const marks: { start: number; end: number; kind: "pending" | "resolved" | "fact" }[] = [];
  function mark(text: string | undefined, kind: typeof marks[number]["kind"]) {
    if (!text) return;
    const start = message.indexOf(text);
    const end = start + text.length;
    if (start < 0 || marks.some(m => m.start < end && start < m.end)) return;
    marks.push({ start, end, kind });
  }
  for (const rule of review) if (!rule.selected) mark(rule.cue, "pending");
  for (const rule of review) if (rule.selected) mark(rule.cue, "resolved");
  for (const text of evidence) mark(text, "fact");
  const spans: { text: string; kind?: typeof marks[number]["kind"] }[] = [];
  let offset = 0;
  for (const { start, end, kind } of marks.sort((a, b) => a.start - b.start)) {
    if (offset < start) spans.push({ text: message.slice(offset, start) });
    spans.push({ text: message.slice(start, end), kind });
    offset = end;
  }
  spans.push({ text: message.slice(offset) });
  return spans;
}
