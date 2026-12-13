import type { ServiceSlug } from "./site";

type Study = {
  slug: string; anchor: string; title: string; category: string; image: string;
  intro: string; note: string; related: [string,string];
  service: ServiceSlug | "search-review"; cta: string; question: [string,string];
};

export const experiments = [
  {
    slug: "taycan", anchor: "showroom", title: "Taycan 4S", category: "3D showroom", image: "/lab/taycan/cover.webp",
    intro: "Drag to turn this 2020 Porsche Taycan 4S in Dolomite Silver. Swap the wheels, try the dusk lighting and save a photo of your favourite angle.",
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
    slug: "brief-builder", anchor: "briefs", title: "Brief builder", category: "AI & human review", image: "/work/brief.webp",
    intro: "Hand a feature request to a small text classifier. Catch the missing rule, correct the draft and approve a plan a developer can build and test.",
    related: ["Spec-Bot project", "/portfolio/spec-bot"],
    note: "This is the human-review step from Spec-Bot, rebuilt to run in your browser. A local classifier sorts requests into three topics and templates draft the rest, while a person signs off on every rule. The production tool runs its own model and workflow.",
    service: "ai-implementation", cta: "Discuss an AI workflow", question: ["What could your team", "review faster?"],
  },
  {
    slug: "store-pickup", anchor: "retail", title: "Store pickup", category: "Retail software", image: "/lab/lamp-pair.webp",
    intro: "Reserve a lamp online, then step behind the counter to pack it. One order, one stock count: no double sales, no shelf surprises.",
    related: ["High Ties POS project", "/portfolio/highties-pos"],
    note: "The storefront and the counter screen share a single order, so stock moves the moment a customer reserves, staff pack or a pickup is cancelled. We modelled the lamps for Good Light, a demo shop; the order runs entirely in your browser.",
    service: "app-development", cta: "Discuss a retail app", question: ["Bring your shop and", "stock together."],
  },
  {
    slug: "page-redesign", anchor: "redesign", title: "Before & after", category: "Web design", image: "/lab/threads.webp",
    intro: "One search, two ways into a tailor’s shop. Slide between the designs and see how a clearer page moves a suit shopper toward booking a fitting.",
    related: ["Sample search audit", "/search-review/sample"],
    note: "Both designs are for the tailoring shop in our sample audit, compared at the same screen size and search. On a live site, we measure the change against completed, qualified requests.",
    service: "web-development", cta: "Discuss a redesign", question: ["Which page would you", "change first?"],
  },
  {
    slug: "product-viewer", anchor: "objects", title: "Product viewer", category: "3D merchandising", image: "/lab/54.webp",
    intro: "Turn a High Ties object in your hands. Pick a piece from the collection, change the light and look at it from every side.",
    related: ["High Ties project", "/portfolio/high-ties"],
    note: "The same models can be photographed virtually, animated or inspected in a browser. All six objects and their lighting are served locally. The gallery uses a still image if 3D is unavailable.",
    service: "web-development", cta: "Discuss a 3D viewer", question: ["Show your product", "from every angle."],
  },
  {
    slug: "space-tour", anchor: "spaces", title: "Room studies", category: "Spatial design", image: "/lab/studio.webp",
    intro: "Step inside a culinary studio or a wellness clinic from three viewpoints: schematic room studies, paired with real venue photos for Klas Studio.",
    related: ["Klas Studio project", "/portfolio/klas-studio"],
    note: "These are original layout studies, not measured floor plans or scans. They show how a venue can let visitors walk the room before they book.",
    service: "web-development", cta: "Discuss a virtual tour", question: ["Let visitors", "step inside."],
  },
  {
    slug: "motion", anchor: "motion", title: "Motion pairs", category: "Short films", image: "/lab/motion/ht-banner-welcome-16x9.webp",
    intro: "Compare two different treatments of a product, loyalty card or campaign layout from the High Ties motion library.",
    related: ["High Ties project", "/portfolio/high-ties"],
    note: "These silent clips use the same visual materials in square, portrait and widescreen formats. Each pair shows a different creative choice, ready for a product page, a storefront screen or a social feed.",
    service: "web-development", cta: "Discuss motion for a site", question: ["Put your product", "in motion."],
  },
  {
    slug: "booking-path", anchor: "conversion", title: "A better booking path", category: "Conversion design", image: "/studio/phone.webp",
    intro: "Walk through two ways to book a clinic appointment from a search result and see which one gets a patient to a confirmed time, and which steps a site can measure.",
    related: ["Elysian Wellness project", "/portfolio/elysian-wellness"],
    note: "Opening a booking tool isn’t the same as confirming a visit. This sample clinic shows the difference and where the measurement has to come from. Your choices stay on this page.",
    service: "search-review", cta: "Request a booking review", question: ["Where do your", "bookings stop?"],
  },
] as const satisfies readonly Study[];

export type Experiment = (typeof experiments)[number]["slug"];
