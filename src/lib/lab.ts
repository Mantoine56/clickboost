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
    note: "In this storefront concept, a depth map gives the portrait subtle movement. Each colour follows the light in the original photograph, right down to the folds of the silk.",
    service: "web-development", cta: "Discuss a configurator", question: ["What could your", "customers customize?"],
  },
  {
    slug: "brief-builder", anchor: "briefs", title: "Brief builder", category: "AI & human review", image: "/work/brief.webp",
    intro: "Give a small text classifier a feature request. Spot the missing rule, correct the draft and approve a plan a developer could test.",
    related: ["Spec-Bot project", "/portfolio/spec-bot"],
    note: "This is an independent demonstration of the review step in Spec-Bot. A local classifier sorts text into three topics. Patterns and templates suggest the rest. The full product uses a different model and workflow.",
    service: "ai-implementation", cta: "Discuss an AI workflow", question: ["What could your team", "review faster?"],
  },
  {
    slug: "store-pickup", anchor: "retail", title: "Store pickup", category: "Retail software", image: "/lab/lamp-pair.webp",
    intro: "Reserve a lamp, then step behind the counter to pack the order. Watch what happens to the stock online and on the shelf.",
    related: ["High Ties POS project", "/portfolio/highties-pos"],
    note: "Good Light is a fictional shop. We modelled the lamps for this exercise. The two screens share a single order in your browser. They use simulated inventory and have no connection to a retailer or payment system.",
    service: "app-development", cta: "Discuss a retail app", question: ["Bring your shop and", "stock together."],
  },
  {
    slug: "page-redesign", anchor: "redesign", title: "Before & after", category: "Web design", image: "/lab/threads.webp",
    intro: "One search, two ways into a tailor’s shop. Slide between the designs to see how a visitor could go from shopping for a suit to booking a fitting.",
    related: ["Sample search audit", "/search-review/sample"],
    note: "Both designs are concepts for the fictional tailor in our sample audit. The split view compares the same screen size and search. We’d test any real change against completed, qualified requests.",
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
    intro: "Explore a culinary studio or a wellness clinic from three viewpoints. These are schematic concepts, with real venue photos for Klas Studio.",
    related: ["Klas Studio project", "/portfolio/klas-studio"],
    note: "These rooms are original layout studies. The geometry and point views are illustrative. They don’t represent measured floor plans, physical scans or accessibility information.",
    service: "web-development", cta: "Discuss a virtual tour", question: ["Let visitors", "step inside."],
  },
  {
    slug: "motion", anchor: "motion", title: "Motion pairs", category: "Short films", image: "/lab/motion/ht-banner-welcome-16x9.webp",
    intro: "Compare two different treatments of a product, loyalty card or campaign layout from the High Ties motion library.",
    related: ["High Ties project", "/portfolio/high-ties"],
    note: "These silent clips use the same visual materials in square, portrait and widescreen formats. Each pair demonstrates a different creative choice. No performance data is implied.",
    service: "web-development", cta: "Discuss motion for a site", question: ["Put your product", "in motion."],
  },
  {
    slug: "booking-path", anchor: "conversion", title: "A better booking path", category: "Conversion design", image: "/studio/phone.webp",
    intro: "Walk through two ways to request a clinic appointment. This is a fictional demo with no patient records, live calendars or real bookings.",
    related: ["Elysian Wellness project", "/portfolio/elysian-wellness"],
    note: "This exercise illustrates the difference between opening a booking tool and confirming a visit. Your choices stay in this page. Nothing is submitted to a clinic.",
    service: "search-review", cta: "Request a booking review", question: ["Where do your", "bookings stop?"],
  },
] as const satisfies readonly Study[];

export type Experiment = (typeof experiments)[number]["slug"];
