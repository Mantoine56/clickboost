import type { ServiceSlug } from "./site";

export const categories = {
  web: "Web design", commerce: "E-commerce", apps: "Apps", ai: "AI & automation", seo: "SEO",
};

export type Project = {
  slug: string;
  title: string;
  type: (keyof typeof categories)[];
  service: ServiceSlug;
  discipline: string;
  headline: string;
  description: string;
  problem: string;
  decisions: [string, string][];
  tools: string[];
  cover: string;
  alt: string;
  site?: string;
  screen?: string;
  photos?: [string, string][];
  experiment?: { href: string; title: string; text: string };
  study?: boolean;
};

export const projects: Project[] = [
  {
    slug: "mariouomo", title: "Mario Uomo", type: ["commerce", "web"], service: "shopify",
    discipline: "Shopify, Suit Studio concept",
    headline: "How does that tie look with this jacket?",
    description: "A Shopify menswear storefront for Mario Uomo in Ottawa, with a Suit Studio redesign concept that lets shoppers try colour pairings on a real photograph.",
    problem: "A tie can look right on its own and feel too close to the colour of a jacket. A shopper looking at two separate product pages has to imagine the combination.",
    decisions: [
      ["Begin with a complete look", "Mario Uomo’s Shopify collection gives shoppers a way to explore the clothes and book a fitting. Our storefront redesign concept starts with a single dressed portrait."],
      ["Keep the light and folds", "In the Suit Studio, changing the silk leaves the knot, shadows and highlights in place. A split view lets shoppers compare two pairings on the same jacket."],
      ["Bring the idea to a fitting", "A link reopens the exact combination. Shoppers can also save a photograph to show in store, where the team can confirm cloth and fit."],
    ],
    tools: ["Shopify", "Liquid", "TypeScript", "WebGL 2", "Canvas"],
    cover: "mario-studio", alt: "Midnight navy jacket with a claret tie and matching pocket square at Mario Uomo",
    site: "https://mariouomo.com/",
    experiment: { href: "/lab/suit-studio", title: "Try the Suit Studio", text: "Test 648 jacket, tie, pocket square and shirt combinations on real photography with live depth lighting." },
  },
  {
    slug: "high-ties", title: "High Ties", type: ["commerce", "apps", "web"], service: "app-development",
    discipline: "E-commerce, point of sale, 3D",
    headline: "One store, on both sides of the counter.",
    description: "A retail storefront, point-of-sale app and reusable 3D product library for a multi-location Ottawa retailer.",
    problem: "A shopper sees a product online and chooses a store. The person behind the counter needs to see the same selection and understand what’s available at that location.",
    decisions: [
      ["Start with the store", "Location shapes the catalogue and pickup options. The storefront and checkout system share inventory information, so a product has a place as well as a name."],
      ["Design for busy hands", "The point-of-sale app puts scanning, inventory lookup and checkout together. Staff can move between products and a sale without switching to a separate inventory tool."],
      ["Keep membership close to checkout", "A loyalty card has a job at the till. We modelled the member card and payment terminal together so a customer can recognize the same objects from the storefront at checkout."],
      ["Reuse the same objects", "A small library of 3D models includes the brand mark, a membership card and a payment terminal. We can light each one for a still, turn it into a short loop or let the viewer rotate it."],
    ],
    tools: ["Next.js", "Flutter", "Node.js", "Blender", "Three.js"],
    cover: "loyalty", alt: "Two black and brass My Ties membership cards on a green surface",
    site: "https://www.highties.ca/",
    photos: [["point-of-sale", "A model of a countertop payment terminal and card"]],
    experiment: { href: "/lab/product-viewer", title: "Inspect the 3D collection", text: "Turn the membership card over, change the lighting and compare models from the same library." },
  },
  {
    slug: "ribers-suits", title: "Riber’s Suits", type: ["web", "commerce"], service: "web-development",
    discipline: "Menswear storefront, fitting calendar",
    headline: "From the collection to the Ottawa showroom.",
    description: "Riber’s Suits brings its menswear collection and fitting calendar together so customers can choose a style and book a visit in Ottawa.",
    problem: "A wedding party may start with a colour in mind and a date on the calendar. They need to see how the suits look together and find a time to try them on.",
    decisions: [
      ["Show the suits in context", "A single portrait shows the cut of the jacket. A photograph of the groomsmen shows how the same details carry across a group."],
      ["Make the next step easy to find", "The storefront connects the collection to the fitting calendar so visitors can go from browsing suits to choosing an appointment."],
      ["Leave room for a fitting", "Photographs help narrow down a style. At the Ottawa showroom, the customer and tailor can check the fabric, fit and alterations in person."],
    ],
    tools: ["Next.js", "Collection photography", "Fitting calendar"],
    cover: "ribers-hero", alt: "A dark green suit from Riber’s menswear collection at golden hour",
    site: "https://www.riberssuits.ca/", screen: "ribers-site",
    photos: [["ribers-groomsmen", "Groomsmen wearing coordinated black suits with red boutonnieres"]],
  },
  {
    slug: "klas-studio", title: "Klas Studio", type: ["web", "seo"], service: "seo",
    discipline: "Web design, local SEO, event inquiries",
    headline: "A seat at the table, before you book.",
    description: "A website for an Ottawa culinary studio where guests can find a class, explore the space or ask about hosting an event.",
    problem: "An office planner arranging a private dinner needs a different answer from a couple choosing a cooking class. Both start by trying to picture an evening in the same room.",
    decisions: [
      ["Organize by occasion", "A class, a wedding and a team event each have their own path. The page title, photographs and next action reflect the occasion a guest searched for."],
      ["Let the room tell the story", "Pictures from inside the studio show the welcome area, the kitchen in use and the details on the table. They help people picture the pace and atmosphere of an event."],
      ["Ask the right question", "For a private event, the most useful starting point is the date and the size of the group. A public class instead needs a route to the schedule and a way to join the waitlist."],
    ],
    tools: ["Next.js", "TypeScript", "Resend"],
    cover: "klas-kitchen", alt: "Guests gathering around the counter during an evening at Klas Studio",
    site: "https://www.klas-studio.ca/", screen: "klas-site",
    photos: [["klas-cooking", "Freshly chopped herbs on a wooden board at the studio"], ["klas-studio-wide", "A toast at a studio event"]],
    experiment: { href: "/lab/space-tour", title: "Explore a venue in 3D", text: "See a concept for navigating a room from a few key positions, alongside photographs of Klas Studio." },
  },
  {
    slug: "elysian-wellness", title: "Elysian Wellness", type: ["web", "seo"], service: "seo",
    discipline: "Web development, booking flow",
    headline: "From a treatment page to the right calendar.",
    description: "A closer connection between an Ottawa clinic’s service pages, mobile experience and appointment system.",
    problem: "Someone reading about physiotherapy has already made a choice. A general booking link can ask them to make it again, this time in a different interface with a different set of labels.",
    decisions: [
      ["Keep the service in context", "We mapped services to the booking system so a visitor can pick up where the clinic page leaves off. Each handoff needs checking on mobile, including the route back to the site."],
      ["Keep important media close", "The clinic’s homepage uses prominent images and video. Moving critical media into the site’s own publishing workflow gives the team control over loading, fallbacks and backups."],
      ["Separate intent from completion", "Opening a calendar shows interest. Confirming an appointment is a separate event. We treat them separately, and keep patient details out of the marketing view."],
    ],
    tools: ["WordPress", "Juvonno", "Analytics"],
    cover: "elysian-site", alt: "Elysian Wellness website with its treatment menu and booking link",
    site: "https://elysianwellnesscentre.com/", screen: "elysian-site",
    experiment: { href: "/lab/booking-path", title: "Compare two booking paths", text: "Follow a fictional patient from a treatment page to a calendar and see which actions can be measured." },
  },
  {
    slug: "nimbleneedle", title: "Nimble Needle", type: ["web", "seo"], service: "seo",
    discipline: "Service pages, booking, local SEO",
    headline: "A tailor’s website, organized by garment.",
    description: "Service-specific search pages and an appointment path for an Ottawa alterations shop.",
    problem: "A bride asking about a fitting and someone who needs trousers shortened may both search for a tailor, but they arrive with very different questions.",
    decisions: [
      ["Write for the item in hand", "Separate pages explain alterations by garment and occasion. The page can answer what to bring and how a fitting works before asking the visitor to get in touch."],
      ["Keep local details close", "The shop’s contact information, appointment links and Google reviews sit alongside its work, so visitors can check the location and choose a next step."],
    ],
    tools: ["Local search", "Structured data", "Appointment booking"],
    cover: "needle-site", alt: "Nimble Needle’s Ottawa tailoring homepage with a fitting in progress",
    site: "https://nimbleneedle.ca/", screen: "needle-site",
  },
  {
    slug: "syndicate-ai", title: "SyndicateAI", type: ["ai", "apps"], service: "ai-implementation",
    discipline: "Sports analytics, data modelling",
    headline: "A closer read on game day.",
    description: "A football analytics platform that brings incoming data, statistical models and player comparisons into one dashboard.",
    problem: "Football data changes at different speeds. A season average, an injury update and a current game condition need to be shown together without losing the distinction between them.",
    decisions: [
      ["Separate collection from analysis", "Data agents collect updates, while a calculation layer handles statistical comparisons and projections. That separation lets us update an input without rewriting the dashboard."],
      ["Show what the model means", "A player view gives the projection context through historical performance and game conditions. A projection is an estimate, and the interface needs to leave room for uncertainty."],
    ],
    tools: ["Python", "FastAPI", "PostgreSQL", "Next.js"],
    cover: "football", alt: "Studio illustration of a stitched football", study: true,
  },
  {
    slug: "highties-pos", title: "High Ties POS", type: ["apps", "commerce"], service: "app-development",
    discipline: "Retail app, inventory, integrations",
    headline: "The checkout behind the storefront.",
    description: "A Flutter point-of-sale application for scanning items, taking payment and tracking inventory across stores.",
    problem: "A sale involves more than a payment. The cashier needs the right product, the right store and a reliable record of the stock change.",
    decisions: [
      ["Work from a scan", "A scanned barcode identifies a product and adds it to the current transaction. The checkout surface keeps quantities, totals and the next action in view."],
      ["Give each role the right view", "Store staff work with the current sale. Managers can review inventory and daily reporting. Both views use the same underlying transaction record."],
    ],
    tools: ["Flutter", "Dart", "REST APIs", "SQLite"],
    cover: "point-of-sale", alt: "A 3D model of a payment terminal and a High Ties card",
    experiment: { href: "/lab/product-viewer?model=31", title: "Rotate the terminal", text: "Explore the checkout hardware model from our High Ties product library." },
  },
  {
    slug: "spec-bot", title: "Spec-Bot", type: ["ai", "apps"], service: "ai-implementation",
    discipline: "AI workflow, developer tools",
    headline: "A conversation that becomes a build plan.",
    description: "A guided AI workspace that turns product requirements into a design outline and an ordered task list.",
    problem: "A feature request can sound complete until someone asks who can edit it, what happens offline or how a team will decide it works. A single long prompt tends to hide those gaps.",
    decisions: [
      ["Divide the conversation into decisions", "The tool gathers requirements first. It uses the approved requirements to draft a design, then translates the design into individual tasks."],
      ["Make an assumption testable", "For a booking change, a developer needs a cutoff, an owner and a test for someone arriving too late. Without those choices, a polished task list can send two people in different directions."],
      ["Keep the author in charge", "A review point between stages lets the author correct assumptions while they are still easy to change. Each draft remains available as a reference for the next one."],
    ],
    tools: ["LangGraph", "Python", "Next.js", "PostgreSQL"],
    experiment: { href: "/lab/brief-builder", title: "Find the missing rule", text: "Use a local text classifier to sort a fictional request. Correct the proposed rule and approve a brief. The Lab shows the review pattern with its own small model and templates." },
    cover: "brief", alt: "Studio illustration of a stack of specification sheets", study: true,
  },
  {
    slug: "darksec", title: "DarkSec", type: ["ai"], service: "ai-implementation",
    discipline: "AI curation, news platform",
    headline: "A single story from a crowded news feed.",
    description: "A technology briefing tool that collects articles, groups repeated coverage and prepares summaries for individual readers.",
    problem: "Several publications can cover the same development in different words. For a busy reader, a longer feed makes the genuinely new information harder to spot.",
    decisions: [
      ["Group related reporting", "The pipeline ingests multiple sources and checks for overlapping stories. Related coverage can share a place in the feed instead of competing for attention."],
      ["Keep a way back to the source", "A summary gives the reader a fast first pass. Original reporting stays accessible when the reader needs more context or wants to check the interpretation."],
    ],
    tools: ["LangGraph", "FastAPI", "Supabase"],
    cover: "press", alt: "Studio illustration of a folded news edition", study: true,
  },
  {
    slug: "eventzy", title: "Eventzy", type: ["apps"], service: "app-development",
    discipline: "Events, registration, ticketing",
    headline: "One event, two very different views.",
    description: "An event platform that brings publishing, ticket booking and attendee management together.",
    problem: "The organizer needs to manage capacity and guest lists. The guest needs a date, a place and a straightforward way to reserve a spot.",
    decisions: [
      ["Connect tickets to the event", "An organizer creates an event and its ticket options. Guests browse the listing and complete the purchase in a connected checkout."],
      ["Carry the booking forward", "The resulting registration gives the guest a confirmation and the organizer an attendee record for check-in."],
    ],
    tools: ["React", "Node.js", "PostgreSQL", "Stripe"],
    cover: "ticket", alt: "Studio illustration of two perforated admission tickets", study: true,
  },
  {
    slug: "cashme", title: "CashMe", type: ["apps"], service: "app-development",
    discipline: "Mobile app, business reporting",
    headline: "A record while the sale is still fresh.",
    description: "A mobile income log for businesses that accept cash and need a clearer end-of-day record.",
    problem: "A cash payment can happen away from a desk. Reconstructing a day from receipts and notes leaves room for details to get lost.",
    decisions: [
      ["Make entry the first action", "The app opens around recording an amount and a category. A business owner can add the context while the transaction is still recent."],
      ["Turn entries into a handoff", "A reporting view groups the entries by period. A PDF export gives the business a portable summary to share with its bookkeeper."],
    ],
    tools: ["React Native", "Node.js", "MongoDB"],
    cover: "cash", alt: "Studio illustration of a stack of gold coins", study: true,
  },
  {
    slug: "dollar-tracker", title: "DollarTracker", type: ["apps"], service: "app-development",
    discipline: "Mobile app, personal finance",
    headline: "A monthly budget you can use today.",
    description: "A personal finance app that translates spending and budget goals into a daily view.",
    problem: "A monthly balance is a poor answer to a daily question. How does a purchase today affect what’s available for the rest of the month?",
    decisions: [
      ["Make the day the starting point", "The app turns the remaining budget into a daily amount. Recording an expense updates that figure alongside the longer-term view."],
      ["Keep a visible history", "Categorized entries and charts show how spending changes through the month. Local storage keeps the log available away from a connection."],
    ],
    tools: ["React Native", "TypeScript", "SQLite"],
    cover: "balance", alt: "Studio illustration of rising columns and a coin", study: true,
  },
];

export function projectFor(slug: string) {
  return projects.find(project => project.slug === slug);
}
