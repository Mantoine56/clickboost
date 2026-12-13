import type { ServiceSlug } from "./site";

type Study = {
  slug: string; anchor: string; title: string; category: string; image: string;
  intro: string; note: string; related: [string,string];
  service: ServiceSlug | "search-review"; cta: string; question: [string,string];
};

export const experiments = [
  {
    slug: "taycan", anchor: "showroom", title: "Taycan 4S", category: "3D showroom", image: "/lab/taycan/cover.webp",
    intro: "Drag to turn this 2020 Porsche Taycan 4S. Try four paint finishes, swap the wheels, switch to dusk lighting and save a photo of your favourite angle.",
    related: ["Explore more 3D objects", "/lab/product-viewer"],
    note: "We used six photographs of the same car to study the roofline, the shape of the lights and the two sets of wheels. The 21-inch summer wheels pair black with machined silver. The 20-inch winter wheels are gold, with a little more tire around the rim.",
    service: "web-development", cta: "Discuss a 3D showroom", question: ["What would you put", "on the turntable?"],
  },
  {
    slug: "suit-studio", anchor: "products", title: "Suit studio", category: "Photo-relief studio", image: "/lab/suit-studio/studio-default.webp",
    intro: "Style a suit on a Mario Uomo photograph. Change the jacket, tie, pocket square and shirt, then save a look for your fitting.",
    related: ["Mario Uomo project", "/portfolio/mariouomo"],
    note: "In this storefront prototype, a depth map gives the portrait subtle movement. Each colour follows the light in the original photograph, right down to the folds of the silk.",
    service: "web-development", cta: "Discuss a configurator", question: ["What could your", "customers customize?"],
  },
  {
    slug: "product-viewer", anchor: "objects", title: "Product & motion", category: "3D merchandising", image: "/lab/54.webp",
    intro: "One asset library, three outputs: interactive 3D, studio stills and campaign motion loops for High Ties.",
    related: ["High Ties project", "/portfolio/high-ties"],
    note: "Turn the membership card until the gold lettering catches the light, then save that angle as a PNG. Switch to motion to see how the same highlight travels across the card.",
    service: "web-development", cta: "Discuss a 3D viewer", question: ["Show your product", "from every angle."],
  },
  {
    slug: "store-pickup", anchor: "retail", title: "Store pickup", category: "Retail software", image: "/lab/lamp-pair.webp",
    intro: "Reserve a lamp online or ring up the last one at the counter. Watch one shared inventory ledger keep both screens in sync.",
    related: ["High Ties POS project", "/portfolio/highties-pos"],
    note: "The storefront and counter share one order. Reserve the last lamp and it disappears from sale. Cancel the pickup and the lamp goes back on the shelf.",
    service: "app-development", cta: "Discuss a retail app", question: ["Bring your shop and", "stock together."],
  },
  {
    slug: "brief-builder", anchor: "briefs", title: "Inbox triage", category: "AI & human review", image: "/work/brief.webp",
    intro: "Turn messy customer emails in English and French into structured briefs. Check the details, set the policy calls and approve each reply.",
    related: ["Spec-Bot project", "/portfolio/spec-bot"],
    note: "A customer can ask three questions in one sentence and leave out the most important detail. The brief puts the gaps next to the original message so you can decide what to ask next.",
    service: "ai-implementation", cta: "Discuss an AI workflow", question: ["What could your team", "review faster?"],
  },
  {
    slug: "page-redesign", anchor: "redesign", title: "Follow the click", category: "Search & conversion", image: "/lab/threads.webp",
    intro: "Follow a Google search for suit alterations in Ottawa. Compare two landing pages, then see how the shop verifies a booking.",
    related: ["Sample search audit", "/search-review/sample"],
    note: "The search tells us which service the shopper needs. The page carries that choice into the calendar, and the scheduler sends a confirmation back to Analytics when the fitting is booked.",
    service: "search-review", cta: "Request a search review", question: ["Where do your", "bookings stop?"],
  },
] as const satisfies readonly Study[];

export type Experiment = (typeof experiments)[number]["slug"];
