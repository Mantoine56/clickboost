import type { ServiceSlug } from "./site";

export type City = {
  slug: string;
  name: string;
  province: string;
  intro: string;
  theme: string;
  focus: string;
  summaries: Record<ServiceSlug, string>;
  proof: Record<ServiceSlug, [project: string, connection: string]>;
  examples: Record<ServiceSlug, [heading: string, situation: string, test: string]>;
};

export const cities: City[] = [
  {
    slug: "ottawa", name: "Ottawa", province: "Ontario",
    intro: "Our home base. We work with local teams on everything from a first visit to a wellness clinic to the last fitting before a wedding.",
    theme: "Kanata or downtown?",
    focus: "A person booking in Kanata may pass over a downtown calendar. In the capital region, address, language and travel time can matter as much as the service itself. We put those choices before the form.",
    summaries: {
      "web-development": "We design and build websites for Ottawa shops, venues and clinics. Give customers a way to explore a service, see the space and book a visit.",
      seo: "We help Ottawa businesses connect local search results to the right branch, service and booking page, then check the quality of the inquiries.",
      "app-development": "We build web and mobile apps for Ottawa teams working across locations, from a shared stock check to a sale at the counter.",
      "ai-implementation": "Turn English and French inquiries into a draft your team can check. We build AI tools for Ottawa businesses with people in charge of the reply.",
      wordpress: "We build WordPress sites for Ottawa teams that regularly update staff, hours and services. Edit a detail once and keep related pages in sync.",
      shopify: "We build Shopify stores for Ottawa retailers that sell online and in person, with clear size choices, fitting requests and local pickup.",
    },
    proof: {
      "web-development": ["ribers-suits", "Browse Riber’s menswear collection and see how customers can book an in-person fitting at the Ottawa showroom."],
      seo: ["elysian-wellness", "A search for a particular treatment should lead to the calendar for that treatment. Follow the route from an Ottawa service page to the next available step."],
      "app-development": ["high-ties", "Store choice changes the stock a shopper can see. Look at how the online catalogue and the person working at the counter share that choice."],
      "ai-implementation": ["spec-bot", "A missing date or guest count deserves a follow-up question. See how a draft stays open until someone supplies the missing detail."],
      wordpress: ["elysian-wellness", "Practitioners and treatments change at different times. This project shows why the relationship between them matters when you update a booking link."],
      shopify: ["mariouomo", "A customer may want to buy an accessory now and book a fitting for a suit. See where those two paths separate in the collection."],
    },
    examples: {
      "web-development": ["A wedding party split between cities", "A couple in Ottawa wants relatives elsewhere to see the suits before a fitting. Give them collection photos they can share and a calendar for booking a visit.", "Can a guest on a phone find the showroom, choose a fitting and bring a reference?"],
      seo: ["Which clinic does this search reach?", "For a query like “physiotherapy in Kanata”, check whether the result opens a location that offers the treatment. Bring the address, hours and correct booking route onto the service page.", "Count completed requests for the right treatment and office, with no patient details in the analytics."],
      "app-development": ["A sale across store locations", "A shopper checks inventory in Orléans and chooses pickup there. Design the app around the selected store so staff see the same product availability at checkout.", "Try the last item in stock, a cancelled pickup and a return to another location."],
      "ai-implementation": ["Bilingual event inquiries", "A venue gets requests in English and French. A draft assistant can identify the date, occasion and guest count, then flag missing details in the original language.", "Review both languages with venue staff and check that the assistant never promises an available date."],
      wordpress: ["One service, several practitioners", "A clinic editor should be able to update a practitioner’s location once and have the change appear on every relevant treatment page.", "Remove one availability slot on staging and follow the remaining links into the calendar."],
      shopify: ["Shopping for an Ottawa fitting", "A shopper browsing formalwear may be ready to buy a tie and still need help with a jacket. Keep a fitting link close to the size selector, alongside pickup details.", "Test an out-of-stock size and an in-store fitting on a small screen."],
    },
  },
  {
    slug: "toronto", name: "Toronto", province: "Ontario",
    intro: "From an Ottawa studio to teams across the GTA. We build websites and software that make it easy to choose the right branch, service or delivery option.",
    theme: "Make the branch a real choice.",
    focus: "Someone looking for a class in North York shouldn’t need to decipher a downtown schedule. Start with the location a customer can use and keep it selected through registration, checkout and confirmation.",
    summaries: {
      "web-development": "We build websites for Toronto businesses with several locations. Keep a visitor’s chosen branch with them as they compare services and book.",
      seo: "Local SEO for Toronto businesses with a service area that extends beyond their address. Help a searcher tell where to visit or request a call.",
      "app-development": "We build dispatch and scheduling apps for teams working across the GTA. See changes to the day’s route and keep the field crew up to date.",
      "ai-implementation": "We help Toronto teams use AI to sort a shared inbox by language, location and subject. Staff review unclear requests before they go to a branch.",
      wordpress: "We build WordPress directories for Toronto businesses. Give each office control of its hours and transit details while sharing the rest of the site.",
      shopify: "We connect Shopify inventory and pickup choices for Toronto stores so shoppers know which branch has the right item before they travel.",
    },
    proof: {
      "web-development": ["elysian-wellness", "The service a visitor chooses should follow them into the calendar. The same principle applies to a class that runs at several Toronto studios."],
      seo: ["nimbleneedle", "Someone who needs a zipper replaced searches differently from someone planning a suit fitting. A page for the job helps both visitors find the right instructions."],
      "app-development": ["eventzy", "A change to the schedule has to make sense to both the person managing capacity and the person trying to book. Explore the two views of an event."],
      "ai-implementation": ["darksec", "Related messages can arrive under very different subject lines. See how grouping similar coverage keeps a reader’s place while preserving the source."],
      wordpress: ["klas-studio", "One venue can host a cooking class, a private dinner or a larger event. The challenge for an editor is deciding which details should follow every use of the space."],
      shopify: ["high-ties", "Pickup depends on the selected location. Explore the storefront and point-of-sale decisions behind that choice, including the view for store staff."],
    },
    examples: {
      "web-development": ["A schedule that remembers the branch", "For a studio with classes in the Annex and North York, show the next suitable sessions at the location someone chose. Preserve the selection if they view a teacher profile and return.", "Check that the date, address and cancellation instructions all refer to the same class."],
      seo: ["Separate service areas from offices", "A business might travel to Scarborough while taking appointments only in Midtown. Make that distinction explicit on the page and in listings so searchers understand where to go.", "Review how many useful requests reach each team and check for recurring service-area confusion."],
      "app-development": ["A dispatch view for the GTA", "A field team needs a workable order for visits, room for travel and a visible way to assign an urgent request. Let dispatch see confirmed stops alongside proposed changes.", "Simulate a late customer, a rescheduled visit and a temporary loss of signal."],
      "ai-implementation": ["Triage for a shared inbox", "Help an intake coordinator group inquiries by practice area, office and language. Missing information should go to a person for review.", "Compare suggested routes with staff decisions, especially when the neighbourhood and requested office differ."],
      wordpress: ["Shared content for several offices", "Build a location directory with editable hours, transit information and staff. Reuse shared service descriptions and display local exceptions beside them.", "Have an editor publish holiday hours for a single branch and inspect the directory and service pages."],
      shopify: ["Pickup across the city", "Show a Toronto customer which locations have their selected variant and where pickup is offered. Keep online-only stock distinct from what’s on the shelf.", "Walk through a split order with one item available locally and another shipping from a warehouse."],
    },
  },
  {
    slug: "montreal", name: "Montréal", province: "Quebec",
    intro: "We help Montréal teams plan French and English content, connect booking systems and make storefronts work in the language a customer chose.",
    theme: "Carry language through the whole visit.",
    focus: "A French service page can still hand someone to an English form, receipt or reminder. We map what the customer sees before and after each handoff, including messages sent by other systems.",
    summaries: {
      "web-development": "We design bilingual websites for Montréal businesses. Keep a customer’s place when they move between French and English pages, forms and bookings.",
      seo: "We review French and English searches in Montréal, match each to the right page and check that visitors can inquire in their chosen language.",
      "app-development": "We build web and mobile apps for Montréal teams that work in French and English, from a product search to a printed receipt.",
      "ai-implementation": "We build AI assistants around approved French and English material for Montréal teams, with a way to flag conflicting answers for human review.",
      wordpress: "We help Montréal editors manage French and English WordPress content. Pair related pages and make it clear which translations need a second look.",
      shopify: "We build bilingual Shopify stores for Montréal merchants, checking the French and English experience from product options to order emails.",
    },
    proof: {
      "web-development": ["klas-studio", "A visitor looking at a private event needs to stay with that event as they explore. The same requirement applies when the visitor switches languages."],
      seo: ["nimbleneedle", "People describe alterations by garment and by task. That distinction gives a translator a more useful starting point than a list of isolated search terms."],
      "app-development": ["highties-pos", "Product names, modifiers and receipts have to stay readable during a sale. Look at the decisions behind a compact checkout interface."],
      "ai-implementation": ["spec-bot", "An approval step gives a reviewer room to catch a policy that changed in only one language. Explore the handoff from draft to reviewed instructions."],
      wordpress: ["elysian-wellness", "A service page has a lot of moving parts. A bilingual editing checklist would pair its practitioner links, booking destination and treatment details."],
      shopify: ["mariouomo", "A shopper moving from a collection to an appointment needs the same sizing and fit information throughout. That’s a useful path to check in each language."],
    },
    examples: {
      "web-development": ["A language switch that keeps your place", "Connect equivalent French and English service pages. If a visitor switches languages halfway through a venue search, keep the venue and selected date in context.", "Check both routes through a short inquiry, including validation messages and the reply."],
      seo: ["Two ways to ask for the same service", "Review French and English search terms separately. A literal translation may miss local phrasing. Connect the right result to the right language version and check canonical and hreflang references.", "Compare landing pages and inquiries by language, then investigate any cross-language detours."],
      "app-development": ["Room for two languages at checkout", "Plan labels, addresses and receipt layouts around real French and English copy. Store the customer’s preference where it can follow the order.", "Switch languages midway through a return and compare the totals and printed receipt."],
      "ai-implementation": ["Draft answers from two sets of policies", "Retrieve the approved French or English source for a question. When versions disagree on an important detail, flag the conflict for a reviewer.", "Use matched questions in both languages and check source references and escalation decisions."],
      wordpress: ["A bilingual publishing queue", "Link translations at the page level. Give editors a visible way to find untranslated updates and preview both versions of shared blocks.", "Change an event deadline and verify that both language owners can see what needs review."],
      shopify: ["A complete French shopping path", "Trace the product, cart, checkout and notification templates in French and English. Check the strings introduced by reviews, pickup and shipping apps too.", "Run a test purchase and refund in each language, including a product with several options."],
    },
  },
  {
    slug: "vancouver", name: "Vancouver", province: "British Columbia",
    intro: "We work with Vancouver teams on mobile storefronts, search and booking systems, with project reviews and handoffs planned around Pacific time.",
    theme: "Keep the time and place visible.",
    focus: "Visitors can be planning a trip from another time zone or checking a booking on the way over. Clear local dates, directions and rescheduling options help both customers make the right decision.",
    summaries: {
      "web-development": "We design mobile websites for Vancouver businesses that take bookings from near and far. Show the local time, meeting spot and route to reserve.",
      seo: "Local SEO for Vancouver and the Lower Mainland. We check which areas customers search for and where a page may invite requests you can’t serve.",
      "app-development": "We build field apps for Vancouver teams that move between properties. Keep checklists usable offline and show what still needs to sync.",
      "ai-implementation": "We help Vancouver teams use AI to prepare after-hours requests for the morning shift, with dates, time zones and unanswered questions in view.",
      wordpress: "We build WordPress sites for Vancouver operators who need to change schedules and notices across several pages when plans or conditions change.",
      shopify: "We build Shopify storefronts for Vancouver retailers with several ways to get an order, from in-store pickup to regional delivery and shipping.",
    },
    proof: {
      "web-development": ["eventzy", "A date has to stay unambiguous from the first listing to the final ticket. See how the event organizer and the guest use the same information."],
      seo: ["elysian-wellness", "Someone looking for treatment wants to know where the appointment happens. Trace the service choice through to the booking step before widening the search area."],
      "app-development": ["cashme", "A person away from a desk needs to capture a transaction while the details are clear. Explore which parts of that job fit a small screen."],
      "ai-implementation": ["spec-bot", "A handoff is easier to check when it separates the facts from unanswered questions. Try a request that leaves a key decision open."],
      wordpress: ["klas-studio", "Seasonal listings need a clear next step when dates change. Look at how a visitor moves from exploring the room to choosing an occasion."],
      shopify: ["high-ties", "A location changes what’s available. See how that decision can be carried from the online store to the team preparing the order."],
    },
    examples: {
      "web-development": ["A tour booked from another time zone", "Show the Vancouver departure time and meeting spot before asking for a reservation. Let the guest keep those details even if they open the page on another device.", "Check the calendar invite around daylight saving changes with a device set to Eastern time."],
      seo: ["Local searches across the Lower Mainland", "Review queries that mention Vancouver, Burnaby and the North Shore. Explain which areas receive delivery, where customers can visit and what changes by destination.", "Compare completed serviceable requests with calls asking whether a suburb is covered."],
      "app-development": ["A field checklist away from reception", "For a crew moving between properties, let staff save work offline and see which entries are waiting to sync. Make conflicting edits visible when the device reconnects.", "Take a test device offline, edit a record on another device and reconnect in a different order."],
      "ai-implementation": ["A useful handoff after hours", "An assistant can collect booking questions overnight and prepare a short queue for a Vancouver team. Keep dates and time zones explicit and leave availability to the live scheduler.", "Check examples sent across midnight, ambiguous dates and requests that need urgent human review."],
      wordpress: ["Seasonal event publishing", "Give a tourism editor one place to update a seasonal schedule, meeting location and cancellation notice. Feed that information into listings and event detail pages.", "Make a weather-related change and confirm that caches and translated pages show the latest notice."],
      shopify: ["Delivery beyond a local pickup area", "Separate local pickup, Lower Mainland delivery and shipped orders. Show the available options early enough for a shopper to plan around a ferry or a trip into the city.", "Use test addresses from different zones and confirm the promised delivery methods carry into checkout."],
    },
  },
  {
    slug: "calgary", name: "Calgary", province: "Alberta",
    intro: "We help Calgary businesses turn service requests, estimates and orders into work their teams can schedule, track and complete.",
    theme: "Start with the request a crew can use.",
    focus: "For a service team working across Calgary’s quadrants, an address, type of job and preferred time can be more useful than a long description. We design the handoff around what dispatch needs next.",
    summaries: {
      "web-development": "We build mobile websites and quote forms for Calgary service businesses. Get the job details and location your team needs to prepare an estimate.",
      seo: "We help Calgary service teams separate seasonal search demand from changes in inquiry quality, then improve the pages that customers find.",
      "app-development": "We build apps that connect Calgary dispatchers and field crews. Assign work, see job history and keep a shared record of what was completed.",
      "ai-implementation": "We build AI tools for Calgary service teams that turn field notes into a draft job summary, with a technician reviewing it before it goes out.",
      wordpress: "We build WordPress sites that Calgary teams can update as seasons change. Manage service notices and availability from one place.",
      shopify: "We help Calgary retailers set up Shopify pickup and delivery for bulky goods, with clear collection windows and instructions for the store team.",
    },
    proof: {
      "web-development": ["nimbleneedle", "A repair request starts with what needs work. Organizing a page around that object helps a visitor describe the job before asking for a quote."],
      seo: ["klas-studio", "A private dinner inquiry and a class registration have different value to a venue. Separating them gives a better seasonal comparison than a single form total."],
      "app-development": ["highties-pos", "A technician and a cashier both need to know whether an update has gone through. Follow the decisions behind a checkout that staff use while serving customers."],
      "ai-implementation": ["spec-bot", "An estimate needs a clear list of assumptions. See how a request can become a set of tasks while keeping unresolved details visible."],
      wordpress: ["nimbleneedle", "A shop can revise the instructions for one repair without changing the others. The same structure helps a Calgary team update a seasonal service."],
      shopify: ["mariouomo", "An order that needs an appointment asks the shopper to make two choices. Look at how product selection and an in-person visit can fit together."],
    },
    examples: {
      "web-development": ["A quote request from a driveway", "Let a homeowner pick the job, add the address quadrant and describe the problem on a phone. Set a clear expectation for how the estimate will arrive.", "Test an incomplete address, a slow connection and a return visit to correct a detail."],
      seo: ["Service demand that changes with the weather", "A seasonal search spike can make an unchanged page look successful. Separate urgent repair searches from routine maintenance and compare like periods before choosing the next change.", "Review qualified requests and available appointment capacity alongside impressions and clicks."],
      "app-development": ["Work orders from dispatch to site", "A technician needs directions, job history and a way to record completion. Dispatch needs the same job’s current status across Calgary and nearby service areas.", "Reassign a job while a device is offline, then check that both people see the same final record."],
      "ai-implementation": ["Turn field notes into a draft summary", "A technician’s notes can supply the facts for a customer summary. Keep part numbers intact, highlight uncertain readings and send the result to the technician for approval.", "Compare drafts with completed work orders and count incorrect details alongside editing time."],
      wordpress: ["Keep seasonal service pages current", "Reusable service blocks can carry an editor’s seasonal notice onto each relevant page. Decide who owns the notice and when it should come down.", "Preview the page with a notice scheduled, published and expired."],
      shopify: ["Collection windows for bulky items", "For equipment sold online, show which store can prepare an order and what a customer needs for pickup. Separate items that require delivery.", "Test a mixed cart, pickup changes and the instructions staff see when an order arrives."],
    },
  },
];

export const getCityBySlug = (slug: string) => cities.find(c => c.slug === slug);
