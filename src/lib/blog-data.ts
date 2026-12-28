export const articleTopics = {
  ai: "AI", business: "Business", seo: "SEO", web: "Web development",
};

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  topic: keyof typeof articleTopics;
  publishDate: string;
  art: string;
  opening: string;
  sections: {
    id: string;
    heading: string;
    copy: string[];
    list?: string[];
  }[];
  links: [string,string][];
  next: [string, string];
};

export const articles: Article[] = [
  {
    slug: "bilingual-seo-canada-hreflang-and-french-search-intent", topic: "seo", publishDate: "2026-12-28", art: "search",
    title: "Bilingual SEO in Canada: hreflang, URLs and French search intent",
    excerpt: "Bilingual SEO for Montréal, Ottawa–Gatineau and Québec businesses: separate URLs, reciprocal en-CA and fr-CA hreflang, local French phrasing and forms.",
    opening: "Consider a worked example: a clinic or B2B firm serving Montréal and Ottawa–Gatineau wants more French search inquiries, so it adds a translation overlay to its English site and waits. Months later, French queries barely appear in Search Console, and visitors who do click get dropped into an English contact form. Across Québec, Montréal and Ottawa–Gatineau, bilingual SEO only works when English and French each have separate crawlable URLs, clean hreflang signals, real local phrasing and end-to-end bilingual handoffs.",
    sections: [
      {
        id: "why-widgets-and-mixed-pages-fail", heading: "Why translation widgets and mixed pages fail in Canadian search",
        copy: [
          "Client-side translation widgets look convenient during a launch, yet they leave search engines with little to index. When French copy only renders in the browser after someone taps a switcher—or shares the exact same URL as the English page—Googlebot crawls one English document and rarely indexes a stable French equivalent for Montréal or Québec queries. Even when overlays output crawlable text, machine phrasing misses how local buyers actually search.",
          "Mixing both languages on a single page creates a similar visibility ceiling. Dropping one French paragraph beneath English copy, or combining English and French inside one title tag, muddies relevance for both audiences. Crawlers struggle to classify the page’s language, AI summaries pull mismatched snippets and a searcher in Gatineau has to scan past English sections just to inquire. Give each language its own URL whenever you actively market in both.",
        ],
      },
      {
        id: "clean-bilingual-url-structure", heading: "Build clean, crawlable URLs without auto-redirect traps",
        copy: [
          "Dependable bilingual SEO starts with distinct, permanent URLs for every language pair. For most Canadian businesses, dedicated subdirectories such as /services/seo paired with /fr/services/referencement—or clean ASCII French slugs under /fr/*—keep authority consolidated on one domain while letting Search Console and editors segment each language cleanly. Avoid storing language choice only in cookies or unindexed parameters, and use lowercase ASCII slugs without accented characters that break when shared across tools.",
          "Just as critical: never auto-redirect visitors based on IP address or browser Accept-Language headers. Search crawlers routinely fetch Canadian sites from US servers with English defaults, so forced redirects can trap Googlebot on English URLs, block verification of French pages or trigger redirect loops. Keep every English and French URL directly accessible with HTTP 200, link each page to its exact partner via a visible language switcher and publish a self-referencing canonical tag on both versions.",
        ],
      },
      {
        id: "reciprocal-hreflang-and-canonicals", heading: "Implement reciprocal en-CA, fr-CA and x-default hreflang cleanly",
        copy: [
          "Once both versions live on clean URLs, hreflang tells Google which page belongs in front of Canadian English and French searchers. Pair every translated URL with reciprocal en-CA and fr-CA annotations—including a self-referencing tag for the current page—plus an x-default fallback pointing to your default version or language chooser. Output those references in server-rendered HTML head links or your XML sitemap, keeping both sources completely aligned.",
          "Most hreflang implementations break during routine edits rather than initial setup. Imagine a Montréal company that translates its core service pages while leaving older articles English-only: if a template outputs a French hreflang link pointing to a 404, a redirected URL or a page canonicalized back to English, Google ignores the signal. Never canonicalize a French URL to its English counterpart—every hreflang target must return HTTP 200, self-canonicalize and point reciprocally back.",
        ],
      },
      {
        id: "canadian-french-search-intent", heading: "Match real Canadian French phrasing instead of literal translation",
        copy: [
          "Word-for-word translation of English agency copy is one of the quickest ways to miss real demand in Québec and Ottawa–Gatineau. Local customers rarely search using awkward literal copies of English slogans. Depending on the sector, Canadian French buyers reach for everyday local phrasing—terms such as référencement local for local search, conception de site web for web builds, prise de rendez-vous for online booking and succursales when checking multi-branch stores.",
          "Treat French search research as its own brief before locking page layouts. Review real Canadian French queries in Search Console, check Québec phrasing against European French habits and listen to how your bilingual staff describe services by phone. Test responsive headers, comparison tables and buttons with real French titles and labels—French text routinely runs longer than English, so clean layout planning avoids awkward wrapping or clipped navigation.",
        ],
      },
      {
        id: "bilingual-forms-and-checkout-continuity", heading: "Keep bilingual continuity through forms, bookings and emails",
        copy: [
          "Earning a French click in Montréal or Orléans accomplishes little if the conversion path snaps back to English after the landing page. Audit the whole journey end to end: contact forms, inline validation prompts, external booking calendars, Shopify cart and local pickup notices, receipts and confirmation emails. Third-party WordPress plugins, schedulers and Shopify apps frequently inject untranslated English errors or date formats unless each template is verified directly.",
          "Carry language context into your internal workflow as well. Pass the visitor’s selected language alongside inquiry and booking records so staff reply immediately in French or English without making the customer repeat details. Keep branch hours, pickup cutoffs and cancellation policies synchronized across both languages so French visitors never encounter stale operational notices.",
        ],
      },
      {
        id: "bilingual-seo-checklist", heading: "Six checks before launching a bilingual Canadian site",
        copy: [
          "Before publishing a French section—or repairing an existing bilingual site—verify six structural checks across both languages in raw HTML and on a phone.",
        ],
        list: [
          "Confirm every localized page lives on its own crawlable URL returning HTTP 200 with zero IP or Accept-Language auto-redirects.",
          "Verify reciprocal en-CA, fr-CA and x-default hreflang links paired with matching self-referencing canonical tags on every translated pair.",
          "Check that the language switcher moves visitors between equivalent English and French pages instead of resetting them to the homepage.",
          "Review French titles, H1s, headings and button labels for natural Canadian French phrasing rather than literal translations of English jargon.",
          "Test every form validation state, booking calendar, Shopify pickup notice and confirmation email in French from start to finish.",
          "Map retired or renamed bilingual slugs with permanent 308 redirects straight to their matching language equivalent to preserve link equity.",
        ],
      },
      {
        id: "separate-language-measurement", heading: "Measure English and French search and inquiries separately",
        copy: [
          "Site-wide totals easily hide when steady English traffic in Ottawa masks unindexed French pages or a broken French form in Montréal. Filter Google Search Console by URL prefix—comparing /fr/ routes directly against English counterparts—to monitor indexed counts, impressions and real French queries separately. Pair landing-page trends with language-segmented conversion milestones so you can spot whether French visitors convert reliably once they arrive.",
          "Keep privacy boundaries clean while comparing both languages. Record structural milestones—such as which language page started the session and whether a qualified inquiry or confirmed booking completed—without sending names, emails or private message details into analytics parameters. Date every structural release and review both languages alongside your team’s real inbox outcomes.",
        ],
      },
    ],
    links: [
      ["Montréal SEO services", "/montreal/seo"],
      ["Montréal bilingual web development", "/montreal/web-development"],
      ["Ottawa SEO services", "/ottawa/seo"],
      ["Technical & local SEO approach", "/services/seo"],
      ["Search & Conversion Review", "/search-review"],
    ],
    next: ["Request a Search & Conversion Review", "/search-review"],
  },
  {
    slug: "clinic-website-seo-and-booking-audit-walkthrough", topic: "web", publishDate: "2026-12-28", art: "notebook",
    title: "Clinic website SEO and booking audit walkthrough",
    excerpt: "A worked SEO and booking audit for Canadian physiotherapy, dental and wellness clinics: treatment intent, mobile scheduler handoffs and clean tracking.",
    opening: "Consider a worked conceptual walkthrough, built on the same method behind our sample Ottawa search audit: imagine an Ottawa physiotherapy and dental clinic with offices in Kanata and Westboro. Patients searching on their phones for a specific treatment in Kanata land on a generic homepage instead of a matching service and branch page, then stall inside an external calendar. Before paying for a redesign, a disciplined clinic audit traces one real patient search from Google straight to a confirmed booking.",
    sections: [
      {
        id: "start-with-one-patient-search", heading: "Start the audit with one real patient search",
        copy: [
          "Automated SEO scorecards rarely show why a clinic’s calendar stays quieter than its search impressions. Start instead in a private mobile browser with one specific patient query—for example, pelvic floor physiotherapy in Kanata or an emergency dental exam in Westboro. Check which URL Google actually serves, what appears on the first screen before scrolling and how many taps separate that search result from an open appointment slot.",
          "This conceptual walkthrough mirrors the evidence-first process in our interactive sample Ottawa audit: rank real search-to-booking bottlenecks by inquiry impact, define concrete page and handoff fixes and establish how the clinic will verify whether booked visits improve once changes go live.",
        ],
      },
      {
        id: "treatment-intent-and-local-pack", heading: "Finding 1: Treatment-page intent and local pack alignment",
        copy: [
          "In our conceptual clinic audit, the first gap appears before a patient ever reaches the scheduler. Both the Kanata and Westboro Google Business Profiles send website and appointment clicks to one general homepage, while individual treatments sit buried inside collapsed accordion tabs without dedicated URLs, unique titles or clear headings. Searchers comparing physiotherapy or dental options have to guess which office provides that care.",
          "Fixing local intent starts with focused, server-rendered treatment and branch pages. Give each core treatment clear scope, preparation notes and direct branch availability; give each real office its own page with neighbourhood cues, OC Transpo or parking details, step-free access notes and matching LocalBusiness structured data. Then point each branch’s Google Business Profile website and booking links directly to its own page.",
        ],
      },
      {
        id: "mobile-scheduler-handoff-leak", heading: "Finding 2: The mobile scheduler handoff leak",
        copy: [
          "Even when a clinic ranks cleanly, qualified patients routinely drop off at the jump into third-party booking software such as Juvonno or Jane. Imagine a Westboro visitor reading a detailed physiotherapy page and tapping “Book now,” only to land on a chain-wide portal listing forty treatments across two clinics under unfamiliar clinical codes. Asking someone on a phone to re-choose branch, discipline and visit type from scratch breaks momentum immediately.",
          "Public architectural work shows how cleanly that handoff can be tightened. On our work with Elysian Wellness in Ottawa, we mapped clinic treatment pages directly into Juvonno so visitors reading about physiotherapy pick up inside the booking system without starting over, tested the mobile route back to the site for hours or directions and brought critical homepage media into the clinic’s own publishing workflow for reliable loading and fallbacks.",
        ],
      },
      {
        id: "bilingual-accessibility-and-forms", heading: "Finding 3: Bilingual continuity, accessibility and mobile form errors",
        copy: [
          "Across Ottawa, Gatineau, Orléans and Montréal, language breaks and mobile form bugs often surface right when a patient is ready to commit. Our conceptual audit checks for French treatment pages routing patients into English-only booking screens, English error prompts or English appointment reminders—subtle breaks that make bilingual patients doubt whether care carries through in French.",
          "Test accessibility and form recovery on a real narrow phone with enlarged text and keyboard navigation. Verify that tap targets work comfortably one-handed, contrast holds cleanly across buttons and labels, and submitting an incomplete intake form preserves entered details while moving focus straight to the first error with plain correction instructions. Keep the clinic phone link and branch address beside the main action for patients who need to confirm an accessibility question first.",
        ],
      },
      {
        id: "prioritize-repairs-before-redesign", heading: "Prioritize high-impact repairs before funding a redesign",
        copy: [
          "Clinics rarely need a full visual rebuild to plug their biggest booking leaks. Whether the website runs on WordPress or Next.js, order fixes by qualified inquiry impact first: launch clear treatment pages, update Google Business Profile links, connect deep scheduler URLs by branch and service, repair mobile form errors and optimize heavy hero media before spending months on new brand layouts.",
          "Guard existing organic visibility throughout every update. Before merging overlapping pages or retiring legacy treatment slugs, inventory every live URL earning impressions or local directory links and map each retired path with a single permanent 308 redirect straight to its closest live treatment or branch page—avoiding redirect chains and soft 404s.",
        ],
      },
      {
        id: "clinic-audit-checklist", heading: "Six checks for a clinic SEO and booking audit",
        copy: [
          "Before approving a clinic redesign or increasing ad spend, walk through six practical checks in a private mobile browser.",
        ],
        list: [
          "Run one real neighbourhood-and-treatment search on a phone and verify Google opens a focused treatment or branch page instead of a generic homepage.",
          "Check every branch’s Google Business Profile links and confirm visible hours, addresses and LocalBusiness structured data agree exactly.",
          "Tap the main booking link from a treatment page to verify branch, treatment and practitioner filters carry cleanly into Juvonno, Jane or your scheduler.",
          "Test the back button, enlarged text, one-handed tap targets and an incomplete form submission to confirm errors preserve typed details.",
          "Follow a French booking journey from landing page through scheduler screens, validation prompts and reminders wherever your clinic serves bilingual patients.",
          "Map retired or consolidated treatment URLs with permanent 308 redirects straight to their live equivalents so returning patients never hit broken links.",
        ],
      },
      {
        id: "privacy-safe-booking-verification", heading: "Verify before-and-after bookings while protecting patient privacy",
        copy: [
          "Never count a tap on “Book now” as a finished clinic booking. Clicking out to a third-party calendar only shows initial intent on your website, whereas confirmed appointments inside your scheduling system show real business impact. Keeping outgoing scheduler clicks separate from confirmed visits tells you immediately whether a remaining leak lives on your treatment page or inside appointment availability.",
          "Protect patient privacy strictly during every verification pass. Names, contact details, symptoms, insurance notes and clinical requests belong exclusively inside your approved scheduling system—never inside marketing analytics events, pixels or URL parameters. Log every dated site change, compare equivalent seasonal windows alongside Search Console landing-page trends and measure success by booked appointments.",
        ],
      },
    ],
    links: [
      ["Ottawa SEO services", "/ottawa/seo"],
      ["Healthcare & wellness websites", "/industries/healthcare"],
      ["Sample Ottawa search audit", "/search-review/sample"],
      ["Where clinic booking flows lose inquiries", "/blog/booking-flow-leaks-canadian-clinics-and-venues"],
      ["Search & Conversion Review", "/search-review"],
    ],
    next: ["Preview our sample search audit", "/search-review/sample"],
  },
  {
    slug: "toronto-gta-multi-location-local-seo-architecture", topic: "seo", publishDate: "2026-12-22", art: "stack",
    title: "Multi-location local SEO architecture for Toronto and GTA businesses",
    excerpt: "Multi-location SEO for Toronto, Etobicoke, North York, Scarborough and the GTA: distinct branch pages, GBP alignment, internal links and inquiry tracking.",
    opening: "Consider an example: a healthcare group runs clinics in Downtown Toronto, North York and Etobicoke, while a mobile restoration company dispatches crews across Scarborough, Mississauga and Markham from one depot. Both want stronger visibility across the Greater Toronto Area, yet many copy the same flawed blueprint—publishing fifteen near-identical neighbourhood pages that swap only the suburb name. In a crowded market, local Toronto SEO depends less on page count and more on clean architecture proving where branches exist, where crews travel and how visitors take the next step.",
    sections: [
      {
        id: "branches-vs-service-areas", heading: "Separate real physical branches from GTA service-area hubs",
        copy: [
          "Start by deciding which locations genuinely earn separate URLs. Staffed storefronts, clinics or showrooms with distinct addresses, local phone numbers, hours, practitioners or booking calendars across Downtown Toronto, North York, Etobicoke, Scarborough, Mississauga or Markham justify dedicated branch pages. Someone booking near Etobicoke faces different transit and scheduling constraints than someone downtown, so giving each real branch its own page matches local search intent.",
          "Single-base GTA operators—such as a mobile trades or commercial maintenance team working from one Scarborough or Mississauga yard—face the opposite risk. Spinning up fifteen thin suburb doorway pages where only the municipality name changes creates near-duplicate content Google often leaves unindexed or parks deep in results. Build one strong Toronto and GTA service-area hub paired with focused service pages stating coverage boundaries and response expectations plainly.",
        ],
      },
      {
        id: "borough-page-differentiation", heading: "Differentiate borough and GTA pages with real operational facts",
        copy: [
          "Effective on-page optimization across Toronto relies on operational facts that cannot be cloned across addresses. Imagine a multi-branch Toronto clinic with offices in Midtown, Etobicoke and Scarborough: each page should explain what actually changes at that door—nearest TTC stations, streetcar stops or GO Transit links, parking notes, step-free entrances, local practitioners and any treatments or hours unique to that office.",
          "Multi-store retailers and hybrid e-commerce brands have equally concrete facts to publish. Showing branch-level local pickup availability, same-day pickup cutoffs, in-store consultations and real storefront photographs gives shoppers clarity before crossing the city. When every borough page reflects real operations rather than find-and-replace city swaps, visitors and crawlers both see why the URL deserves to exist.",
        ],
      },
      {
        id: "gbp-and-nap-alignment", heading: "Align multi-location Google Business Profiles and NAP records",
        copy: [
          "Local business optimization in Toronto breaks down quickly when Google Business Profiles and website pages contradict each other. Link every physical branch’s Google Business Profile website and booking buttons directly to its matching branch page—never send five GTA profiles to one generic homepage. Align primary and secondary categories with the services delivered at that door, maintain branch-specific holiday hours and keep public names faithful to real signage without keyword stuffing.",
          "Keep one canonical source of truth for name, address and phone details (NAP) inside your site’s data model so each location page outputs matching visible facts and branch-level LocalBusiness JSON-LD structured data. When your website, Google Maps, Apple Business Connect and Canadian directories corroborate identical suite numbers, hours and booking links, search engines and AI tools extract accurate branch facts reliably.",
        ],
      },
      {
        id: "internal-links-and-urls", heading: "Structure internal links and URLs to prevent cannibalization",
        copy: [
          "Multi-location sites often cannibalize their own rankings when URL structure and internal links grow ad hoc. Build a clean hierarchy from a central /locations hub to each branch page and onward to core service pages, with reciprocal links from services back to the branches delivering them. Use descriptive city-and-service anchor text—linking directly to North York services or Etobicoke pickup details—rather than repeating identical bare links across boilerplate footers.",
          "Watch URL hygiene closely for e-commerce SEO in Toronto when running multi-branch catalogues on Shopify or custom storefronts. Store-filter query strings, pickup toggles and sorted collection parameters can spawn thousands of near-duplicate crawlable URLs that dilute signals across identical products. Keep canonical product and collection URLs stable, handle store availability without indexing filter combinations and anchor local intent to dedicated store pages.",
        ],
      },
      {
        id: "mobile-speed-and-handoffs", heading: "Protect on-page speed, mobile conversion and redirect hygiene",
        copy: [
          "Many Toronto and GTA local searches start on a phone—on transit, during a lunch break or directly from Google Maps. Deliver branch titles, addresses, hours, service links and JSON-LD in fast, server-rendered HTML rather than hiding details behind heavy client-side scripts or map embeds that slow mobile rendering. Test each branch page on a narrow phone with enlarged text and keyboard navigation so accessibility holds across locations.",
          "Thoughtful custom web development pays off at the handoff: keep a visitor’s chosen Downtown Toronto, North York or Scarborough branch pre-selected as they enter an appointment calendar, quote form or pickup selector instead of resetting them to a chain-wide picker. Whenever you merge or retire old suburb doorway pages, map each retired URL with a single permanent 308 redirect straight to its closest live equivalent.",
        ],
      },
      {
        id: "gta-location-audit-checklist", heading: "Six checks before publishing a new GTA location page",
        copy: [
          "Before adding another Toronto borough or GTA suburb URL—or restructuring an existing multi-branch site—verify each location against six practical checks.",
        ],
        list: [
          "Confirm the location has a staffed address, distinct hours or materially different services—otherwise strengthen a shared Toronto and GTA service-area hub.",
          "Verify that each branch page includes real local facts—TTC or GO Transit notes, parking access, branch practitioners or pickup cutoffs—not city-swapped boilerplate.",
          "Check that every Google Business Profile website and booking link opens its matching branch page and preserves that branch inside the scheduler or form.",
          "Inspect raw server-rendered HTML to confirm a unique title, H1, self-referencing canonical URL, crawlable internal links and matching LocalBusiness structured data.",
          "Audit e-commerce store pickers and pickup filter parameters so inventory updates cleanly without creating duplicate indexed product or collection URLs.",
          "Map retired or merged suburb URLs with permanent 308 redirects straight to their closest live destination instead of leaving redirect chains or soft 404s.",
        ],
      },
      {
        id: "branch-inquiry-measurement", heading: "Measure qualified local inquiries branch by branch",
        copy: [
          "Site-wide totals easily hide whether strong demand in North York is masking a broken booking link in Etobicoke or Scarborough. Segment Google Search Console landing pages by branch URL, pair them with per-location Google Business Profile call and direction trends and review both alongside real branch outcomes—booked appointments, fulfilled pickups and scoped quotes.",
          "Separate generic clicks from completed work: tapping a phone link or opening a third-party calendar records intent, while confirmed bookings and qualified inquiries measure business impact. Keep personal customer details—names, contact info, health notes or private quote requests—out of analytics parameters, and log every structural or redirect update so seasonal GTA swings aren’t misread as SEO shifts.",
        ],
      },
    ],
    links: [
      ["Toronto SEO services", "/toronto/seo"],
      ["Toronto web design & development", "/toronto/web-development"],
      ["Toronto Shopify development", "/toronto/shopify"],
      ["Technical & local SEO approach", "/services/seo"],
      ["Search & Conversion Review", "/search-review"],
    ],
    next: ["Request a Search & Conversion Review", "/search-review"],
  },
  {
    slug: "booking-flow-leaks-canadian-clinics-and-venues", topic: "web", publishDate: "2026-12-19", art: "mail",
    title: "Where Canadian clinic and venue booking flows lose inquiries",
    excerpt: "How Canadian wellness clinics and event venues fix booking handoffs, mobile friction, bilingual EN/FR continuity and search-to-appointment leaks.",
    opening: "Consider an example: a patient in Ottawa searches on their phone for physiotherapy near Kanata, reads a detailed treatment page and taps “Book now.” Instead of opening a physiotherapy schedule, the link drops them onto a generic third-party portal listing forty services across three clinics under unfamiliar clinical labels. Meanwhile, an event planner in Toronto looks for a private room for a twenty-person team dinner and finds only a single contact box that asks neither for the date nor the occasion. Both websites earned the right search visitor—and both quietly lost the booking before anyone saw an inquiry.",
    sections: [
      {
        id: "search-to-handoff", heading: "Trace the path from search result to calendar",
        copy: [
          "Most clinic and venue websites treat search landing pages and booking as two separate systems. Service copy lives on WordPress or Next.js, while appointment calendars, intake forms or private-event requests live inside an outside tool. When those two halves don’t share context, visitors have to repeat decisions they already made—re-selecting a treatment, guessing which practitioner handles an initial assessment or hunting for the right branch address.",
          "Look at how public architectural choices close that gap. On our work with Elysian Wellness in Ottawa, we mapped treatment pages directly into Juvonno so someone reading about physiotherapy enters the scheduler with that choice intact rather than starting from a blank menu. We also check the route back on mobile, because visitors routinely jump back from a calendar to confirm parking, hours or preparation notes before committing.",
        ],
      },
      {
        id: "occasion-and-intake", heading: "Match the intake path to the occasion",
        copy: [
          "Event venues and culinary studios face a different version of the same leak. A couple signing up for a Friday cooking class wants a live schedule and a waitlist link; an office planner arranging a private dinner or wedding needs room photographs, capacity cues and a direct way to check a date. Routing both guests through one generic contact form creates slow email ping-pong for staff and stalls visitors who are ready to commit.",
          "With Klas Studio in Ottawa, we organized classes, weddings and team events into distinct paths where the page title, photographs and next action match the occasion the guest searched for. Private-event inquiries start directly with the date and group size—the two operational facts a coordinator needs first—while public classes route straight to the schedule and waitlist.",
        ],
      },
      {
        id: "third-party-schedulers", heading: "Keep context across third-party schedulers",
        copy: [
          "Third-party schedulers save clinic and venue staff hours of manual administration, yet the cross-domain handoff is where qualified leads quietly disappear. Imagine a multi-branch Toronto wellness practice with offices in North York and Midtown: if every booking button points to one top-level portal URL, a searcher who intentionally opened the North York page can land on an availability view for the wrong office and leave.",
          "Treat external booking links as part of your website architecture. Use deep links by branch and service wherever the scheduler supports them, align service labels between your website headings and calendar menus, and test what happens when a treatment changes or a practitioner updates hours. Keep key homepage and service media inside your own publishing workflow rather than pulling heavy third-party widgets onto the initial load, so mobile visitors reach the booking control cleanly.",
        ],
      },
      {
        id: "mobile-friction", heading: "Eliminate mobile friction before the final tap",
        copy: [
          "Many Canadian clinic and venue inquiries start on a phone—on transit, during a lunch break or directly from Google Maps. Desktop previews routinely miss real mobile friction: floating chat widgets covering the submit button, banners shifting layout mid-tap, cramped date pickers or validation errors that wipe entered details when someone mistypes a phone number.",
          "Test the full booking path with one hand on a phone. Enlarge the text size, rotate the screen and deliberately submit an incomplete form to verify focus moves straight to the first error with clear instructions. Place the branch address and phone link beside the primary action so visitors who want to confirm an accessibility detail or room question don’t have to hunt through the footer.",
        ],
      },
      {
        id: "bilingual-continuity", heading: "Preserve English and French continuity end to end",
        copy: [
          "Across Ottawa, Gatineau, Orléans and bilingual communities in Toronto and Montréal, sudden language switches break trust right at the finish line. A clinic may publish polished French treatment pages only to send visitors into an English-only booking portal, English validation prompts or an English confirmation email. Even when a visitor reads both languages, a broken handoff signals that service may not carry through in French.",
          "Check bilingual booking paths as complete loops rather than isolated page translations. Confirm that French service pages link to French scheduler screens where supported, review error messages, reminder emails and cancellation notices in both languages, and pass the visitor’s chosen language with venue inquiries so staff reply cleanly without making the guest repeat themselves.",
        ],
      },
      {
        id: "booking-audit-checklist", heading: "Six booking-flow checks to run before redesigning",
        copy: [
          "Before funding a visual redesign or increasing ad spend, walk through your live booking path in a private mobile browser as a first-time visitor.",
        ],
        list: [
          "Open a real Google search for one specific treatment or event type and confirm the landing page matches that exact service and city.",
          "Tap the primary booking button and verify that your chosen branch, service and language survive the handoff into the calendar or form.",
          "Use the browser back button from the scheduler to check whether visitors can review hours, parking or preparation steps without losing their place.",
          "Submit an intentionally incomplete form on a narrow phone screen to confirm errors keep entered text intact and point clearly to what needs fixing.",
          "Run a clearly labelled test inquiry or sandbox booking to inspect confirmation wording, expected reply timing and internal staff routing.",
          "Audit booking links across your Google Business Profile, location pages and older articles to replace outdated or generic portal URLs.",
        ],
      },
      {
        id: "measuring-bookings", heading: "Measure confirmed bookings without exposing private data",
        copy: [
          "Many clinic and venue dashboards count a tap on “Book now” as a finished conversion. Opening a calendar only signals intent; someone who encounters an unfamiliar portal or no clear next slot still leaves unbooked. Tracking outgoing scheduler clicks separately from confirmed appointments—or scoped, qualified event inquiries—shows whether a leak lives on the landing page or inside the booking tool.",
          "Keep privacy boundaries strict while improving measurement. Patient names, health concerns, contact details and private event notes belong inside your clinic’s approved scheduling system or inbox, never in marketing analytics parameters. Pair Google Search Console landing-page trends with clean conversion milestones and regular check-ins with your front desk or event coordinator so every website fix is judged by booked work.",
        ],
      },
    ],
    links: [
      ["Ottawa web design & development", "/ottawa/web-development"],
      ["Toronto web design & development", "/toronto/web-development"],
      ["Healthcare & wellness websites", "/industries/healthcare"],
      ["Sample Ottawa search audit", "/search-review/sample"],
      ["Ottawa local SEO guide", "/blog/ottawa-local-seo-google-maps-and-ai-search"],
    ],
    next: ["Request a Search & Conversion Review", "/search-review"],
  },
  {
    slug: "shopify-local-pickup-and-pos-inventory-sync-canada", topic: "business", publishDate: "2026-12-19", art: "bag",
    title: "Shopify local pickup and POS inventory sync for Canadian retail",
    excerpt: "How Canadian multi-location retailers align Shopify online pickup, POS inventory sync, peak-hour stock reservations, bilingual notices and local search.",
    opening: "Consider an example: a shopper in Toronto checks a retailer’s Shopify store on a Saturday morning, sees a jacket marked in stock and chooses local pickup at the downtown branch. Ten minutes earlier, a cashier rang up the last medium at the counter, yet the point-of-sale system only syncs stock every half hour. Now a store associate has to call the customer, cancel the pickup and explain why the storefront disagreed with the shelf. Across Ottawa, Toronto and Montréal, multi-location retail works online only when the website and the counter read from the same stock picture.",
    sections: [
      {
        id: "store-first-catalogue", heading: "Make store location a first-class part of the catalogue",
        copy: [
          "Too many Canadian stores treat local pickup as a checkbox buried inside Shopify checkout. A shopper picks a size, fills a cart and only learns on the payment screen that their preferred branch is out of stock—or that the item only ships from a central stockroom. When pickup drives local visits, store selection and branch-level availability belong right beside the variant controls on the product page.",
          "Keep shelf stock clearly separated from warehouse stock and in-person appointments. On Mario Uomo’s Shopify menswear storefront in Ottawa, shoppers can purchase an accessory directly while booking an in-person fitting for a suit where cloth and tailoring happen in store. Separating immediate pickup, shipped delivery and booked visits on the product page prevents wasted trips and reduces repetitive phone calls to the counter.",
        ],
      },
      {
        id: "shared-inventory-ledger", heading: "Unify Shopify and point-of-sale inventory around one ledger",
        copy: [
          "Delayed batch syncs, manual SKU spreadsheets and stacked third-party inventory plugins are the main cause of phantom availability. When an e-commerce store and in-store tills hold separate counts and reconcile on a timer, busy afternoons turn every low-stock variant into an overselling trap.",
          "Look at how shared retail architecture removes that gap. On our work with High Ties and High Ties POS for a multi-location Ottawa retailer, store location shapes the catalogue from the first screen: the storefront and Flutter point-of-sale app share inventory information so every product carries a place as well as a name. Staff scan barcodes, verify stock and complete sales inside one counter interface without switching tools, while managers review branch inventory and daily reporting from the same underlying transaction record.",
        ],
      },
      {
        id: "peak-hour-overselling", heading: "Handle peak-hour race conditions without overselling",
        copy: [
          "Peak retail windows—holiday weekends, Friday evenings and seasonal sales—test every weak link in an inventory sync. Imagine one unit left on the shelf in Ottawa’s Glebe neighbourhood: an online shopper reserves it for pickup at the exact moment a walk-in customer carries it to the register. Without explicit states separating on-hand stock, reserved pickup stock and available-to-sell stock, both orders go through and staff inherit an avoidable conflict.",
          "Dependable pickup flows make every stock transition explicit. Ringing up a counter sale deducts available stock immediately; reserving an online pickup moves the unit into a held state until staff pack and release it; cancelling a pickup or letting an uncollected hold expire puts the unit back on the shelf automatically. When one branch hits zero, the product page should point calmly to another nearby location with stock—or offer shipping. You can test that exact shared-ledger behaviour, including last-unit counter sales and cancelled holds, in our Store Pickup demo in the ClickBoost Lab.",
        ],
      },
      {
        id: "split-orders-and-exceptions", heading: "Design for split carts, cancellations and cross-branch returns",
        copy: [
          "A single-item pickup order is the easy path. Multi-location Canadian retailers quickly hit operational exceptions: a Toronto shopper puts one in-stock branch item and one warehouse-only item into the same cart, calls to switch pickup branches an hour later or brings an online pickup purchase back to a different store for a refund.",
          "Resolve those exceptions before customizing a Shopify theme or choosing a POS integration. Decide whether mixed carts split into pickup plus shipping or ask the customer to choose one fulfilment option, define per-branch pickup holding windows and daily cutoff times, and verify how a return at Store B updates stock so Store A doesn’t publish a phantom unit. Rehearse every exception on a staging store with the floor staff who actually pack pickups and work the register.",
        ],
      },
      {
        id: "bilingual-pickup-experience", heading: "Carry English and French across pickup flows and notices",
        copy: [
          "For Montréal retailers and Ottawa–Gatineau shops serving both languages, local pickup creates more customer messages than a shipped order—and every message needs consistent language. Translating product titles and collection navigation is only the start.",
          "Walk through a complete French test order from product selection to store handoff. Inspect the branch picker, variant availability labels, cart warnings, Shopify checkout pickup instructions, “ready for pickup” emails, cancellation notices and printed counter slips. Third-party Shopify pickup apps frequently inject untranslated English phrases or awkward date formats into French checkout flows unless each template is checked end to end before launch.",
        ],
      },
      {
        id: "pos-sync-checklist", heading: "A six-point launch check for Canadian local pickup",
        copy: [
          "Before turning on Shopify local pickup across multiple branches—or repairing an unreliable POS sync—walk through a disciplined pre-launch rehearsal on both sides of the counter.",
        ],
        list: [
          "Confirm SKU and barcode parity across every Shopify location and POS terminal so variants map cleanly without duplicate inventory records.",
          "Run the last-unit test: ring up the final item at the register and verify that the storefront removes pickup availability for that branch immediately.",
          "Place and cancel a test pickup order to confirm reserved stock returns automatically to available inventory without manual edits.",
          "Test a mixed cart with one local-pickup item and one ship-only item so checkout messaging matches what store staff can fulfil.",
          "Set branch-specific hours, holiday exceptions, pickup cutoff times and arrival instructions rather than relying on one chain-wide note.",
          "Audit every English and French notification template, pickup reminder and error message—including copy injected by third-party Shopify apps.",
        ],
      },
      {
        id: "local-search-and-pickup", heading: "Connect local pickup inventory to Canadian local search",
        copy: [
          "Clean pickup sync does more than prevent overselling; it reinforces how local shoppers discover your stores in search. Customers searching across Ottawa, Toronto and Montréal want immediate clarity on which branch is nearest, when it is open and whether an item can be picked up today.",
          "Give each physical store its own crawlable location page with verified address details, hours, parking or transit notes, pickup instructions and matching LocalBusiness structured data—and link each store’s Google Business Profile directly to that location page. Keep collection and product URLs stable so store-filter parameters don’t spawn duplicate indexed pages, helping local searchers move cleanly from Google straight to an accurate Canadian storefront.",
        ],
      },
    ],
    links: [
      ["Ottawa Shopify development", "/ottawa/shopify"],
      ["Toronto Shopify development", "/toronto/shopify"],
      ["Montréal SEO services", "/montreal/seo"],
      ["Shopify development services", "/services/shopify"],
      ["Try the store pickup & POS demo", "/lab/store-pickup"],
    ],
    next: ["Explore our Shopify services", "/services/shopify"],
  },
  {
    slug: "ottawa-local-seo-google-maps-and-ai-search", topic: "seo", publishDate: "2026-12-14", art: "ottawa",
    title: "Ottawa local SEO for Google Maps and AI search",
    excerpt: "A practical guide for Ottawa service businesses on Google Business Profile, local service pages, bilingual EN/FR signals, structured data and AI search.",
    opening: "Consider an example: a resident in Westboro opens Google Maps to find a dental clinic, while a business owner in Kanata asks ChatGPT or Google AI Overviews to recommend an Ottawa accounting firm that works in both English and French. Both people skip generic homepages. They want clear proof of what you offer, which neighbourhood or service area you cover, whether staff can help in their language and how to book.",
    sections: [
      {
        id: "google-maps", heading: "Align Google Business Profile with your site",
        copy: [
          "Google Maps and the local pack start with your Google Business Profile, yet many Ottawa service businesses treat the profile as a one-time setup. Your primary category carries the strongest relevance signal, followed by accurate secondary categories, itemized services, current hours and genuine photographs of your space or work. Keep the business name faithful to your real-world signage rather than stuffing extra city or service keywords that can trigger a profile suspension.",
          "Check where the profile’s website and appointment buttons actually land. As an example, a physiotherapy clinic with one office in the Glebe and another in Orléans should link each profile to its dedicated location page rather than sending everyone to a general homepage. Pair that accuracy with a steady, policy-compliant review habit: ask customers consistently after completed visits without incentives or selective gating, and answer recurring questions from reviews—such as parking, OC Transpo access or a side-street entrance—directly on your location page.",
        ],
      },
      {
        id: "bilingual-signals", heading: "Handle Ottawa and Gatineau bilingual signals cleanly",
        copy: [
          "Across Ottawa, Orléans, Vanier and Gatineau, potential customers search in English, French or a mix of both. Combining both languages inside one mixed heading or dropping a single translated paragraph at the bottom of an English page makes it harder for search engines and visitors to tell which language the page serves. If you market actively in both languages, give French service pages their own clean, crawlable URLs, pair equivalent English and French pages with reciprocal hreflang tags for en-CA and fr-CA, and ensure each language version carries its own self-referencing canonical.",
          "Carry the chosen language through the whole conversion path. A French search result that hands a Gatineau visitor to an English-only intake form, validation error or booking confirmation creates immediate friction. Review how local residents actually phrase queries in each language instead of relying on word-for-word machine translation, and make bilingual availability explicit on both your website and your Google Business Profile attributes.",
        ],
      },
      {
        id: "service-pages", heading: "Build distinct local service pages",
        copy: [
          "A single catch-all “Services” page rarely competes against local businesses that give each core offering its own focused landing page. In a local service market, someone searching for emergency furnace repair in Barrhaven has different intent from someone comparing annual maintenance plans. Separate high-intent services into dedicated pages that explain scope, what happens at a first visit, realistic preparation steps and how to request a quote or appointment.",
          "Be honest about location structure. Create separate location pages only when a business operates distinct branches with different addresses, hours, practitioners or booking calendars. If you operate from one Ottawa base and travel to surrounding neighbourhoods, a single well-structured Ottawa service page that states your coverage area plainly performs better—and avoids doorway-page duplication—than ten thin pages where only the suburb name changes.",
        ],
      },
      {
        id: "nap-consistency", heading: "Keep NAP and local citations consistent",
        copy: [
          "Consistent name, address and phone details (NAP) still matter because both local map algorithms and AI retrieval pipelines cross-check facts across multiple sources. Audit your website footer, contact page, Google Business Profile, Apple Business Connect, Bing Places, local business associations and industry directories for mismatches.",
          "Pay special attention to retired phone numbers, old suite numbers after an office move and outdated booking links left on third-party listings. Store canonical business details in one place inside your website’s data model so a change to holiday hours or a suite number updates the visible page and its metadata together.",
        ],
      },
      {
        id: "structured-data", heading: "Publish verifiable structured data",
        copy: [
          "Structured data in JSON-LD helps Google and automated answer engines interpret who you are, where you operate and which services you sell without guessing. Use the most specific accurate LocalBusiness subtype for your company—paired with Service, BreadcrumbList and FAQPage markup where visible questions and answers exist on the page.",
          "Every field in structured data must match the visible page copy. Include verified address or service-area details, phone numbers, languages supported through knowsLanguage or availableLanguage, and links to your primary service pages. Clean, validated markup never guarantees a specific search feature, but it removes ambiguity when machines extract business facts.",
        ],
      },
      {
        id: "ai-search", heading: "Make your facts legible to AI search engines",
        copy: [
          "Tools such as ChatGPT, Gemini, Perplexity and Google AI Overviews assemble local recommendations from live search indexes, business directories, customer reviews and crawlable pages on your own domain. You can’t force an AI system to cite your business, but you can remove the technical and editorial blockers that keep your site out of the candidate set.",
        ],
        list: [
          "Allow reputable search and AI crawlers to fetch public service pages in robots.txt while keeping private forms, staging sites and admin tools restricted.",
          "Place clear, direct answers near the top of every core service page—what the service covers, where in Ottawa or Gatineau it is delivered, languages offered and how to book—in server-rendered HTML rather than hidden tabs or image-only graphics.",
          "State practical boundaries plainly, such as which garment alterations, clinical treatments or commercial project sizes you accept, so AI summaries match you with qualified inquiries instead of poor-fit requests.",
          "Corroborate key facts across your site, Google Business Profile and trusted local directories so answer engines encounter consistent details rather than conflicting addresses or hours.",
          "Maintain an up-to-date XML sitemap and consider a concise Markdown overview such as /llms.txt so automated systems can locate flagship services, worked examples and comparison guides directly.",
        ],
      },
      {
        id: "measurement", heading: "Measure qualified inquiries, not just clicks",
        copy: [
          "Impressions, map views and click-through rates tell you whether people saw your listing, not whether your team earned useful work. Pair Google Search Console query and landing-page data with Google Business Profile call and direction trends, then review those alongside actual qualified requests in your inbox, phone log or booking system.",
          "Separate outgoing clicks—such as opening a third-party scheduler or tapping a phone link—from confirmed appointments and scoped quotes. Keep personal customer details out of analytics tools, log the date of each profile or page update, and compare equivalent time windows so Ottawa’s seasonal shifts—like winter weather spikes or summer slowdowns—don’t get mistaken for SEO gains or losses.",
        ],
      },
    ],
    links: [
      ["Ottawa SEO services", "/ottawa/seo"],
      ["Search & Conversion Review", "/search-review"],
      ["Sample Ottawa search audit", "/search-review/sample"],
      ["Technical & local SEO approach", "/services/seo"],
      ["Compare SEO and paid advertising", "/compare/seo-vs-paid-advertising"],
    ],
    next: ["Request a Search & Conversion Review", "/search-review"],
  },
  {
    slug: "why-canadian-business-websites-stay-unindexed-in-google", topic: "web", publishDate: "2026-12-14", art: "search",
    title: "Why Canadian business websites stay unindexed in Google",
    excerpt: "How to diagnose Canadian sites stuck in “Discovered – currently not indexed” or deep page rankings: internal links, city pages, 308 redirects and rendering.",
    opening: "Imagine a Canadian service business that launches a redesigned website with dedicated pages for Ottawa, Toronto and Montréal. Two weeks later, the XML sitemap reports zero errors in Google Search Console, yet dozens of URLs sit in “Discovered – currently not indexed” and key service pages stall back on page six or seven. A valid sitemap tells Google a page exists; it doesn’t prove the page deserves crawl priority or index space.",
    sections: [
      {
        id: "crawl-vs-index", heading: "Read what Search Console is really telling you",
        copy: [
          "Start by separating the two most common exclusion buckets in Search Console. “Discovered – currently not indexed” means Google knows the URL—usually from a sitemap or a link—but chose not to crawl it yet because of perceived priority, weak internal signals or site-wide crawl pacing. “Crawled – currently not indexed” means Googlebot fetched the page, evaluated its content and decided it didn’t add enough unique value to keep in the index right now.",
          "Timing matters after a launch or structural rebuild. Google’s discovery, recrawl and re-ranking cycle commonly takes two to three weeks per batch of changes, and Search Console reporting itself lags by a few days. Rewriting titles, headings and body copy every couple of days resets that evaluation window and makes it nearly impossible to isolate which fix actually helped.",
        ],
      },
      {
        id: "internal-links", heading: "Audit crawl depth and internal linking",
        copy: [
          "An XML sitemap is a fallback discovery mechanism, not a substitute for internal architecture. When a high-intent service or city page sits three or four clicks away from the homepage—reachable only through a nested dropdown, a footer index or a closed loop of sibling links—crawlers treat it as secondary compared with pages surfaced prominently across your site.",
          "Inspect both link count and anchor context. In many multi-service builds, city pages receive only boilerplate navigation links labelled with a bare city name or generic service title, while zero editorial guides, case studies or comparison pages ever link to them. Adding relevant contextual links with descriptive phrasing from authoritative hub pages and practical articles shortens crawl depth and clarifies which queries each destination is meant to answer.",
        ],
      },
      {
        id: "city-pages", heading: "Differentiate multi-city pages without doorway duplication",
        copy: [
          "One of the fastest ways for a Canadian business website to stall in Google’s index is cloning a single service template across Ottawa, Toronto, Montréal, Vancouver and Calgary and swapping only the city name and headline. Search engines recognize thin location swaps as near-duplicate doorway pages—either refusing to index the variants or parking them deep in the results where searchers rarely look.",
          "Earn separate city URLs with genuine local differentiation. As an example, a website serving multiple Canadian markets should reflect real operational differences: bilingual English and French continuity in Montréal and the Ottawa–Gatineau region, multi-branch or GTA service-area boundaries in Toronto, Pacific time scheduling and regional delivery zones in Vancouver, or quadrant-based dispatch and seasonal demand in Calgary. Tie each page to relevant project proof and the right local intake step—and when two markets require identical information, consolidate them into one stronger regional page rather than multiplying thin URLs.",
        ],
      },
      {
        id: "redirects-canonicals", heading: "Check 308 redirects and canonical hygiene",
        copy: [
          "Redesigns and domain cleanups frequently leave behind subtle routing friction that dilutes crawl budget and splits historical link equity. Watch for multi-hop redirect chains, temporary 307 or 302 redirects where a permanent redirect belongs—such as a www subdomain redirecting temporarily instead of using a permanent 308—or retired service and portfolio slugs returning soft 404 errors.",
          "Map every retired URL with a single permanent 308 or 301 redirect straight to its closest live equivalent while preserving useful query parameters. Confirm that every indexable route returns HTTP 200, emits exactly one absolute self-referencing canonical tag matching the URL listed in sitemap.xml, and carries no leftover preview noindex header in production.",
        ],
      },
      {
        id: "rendering-speed", heading: "Deliver fast, server-rendered HTML",
        copy: [
          "Google can execute JavaScript, but client-side rendering still adds crawl cost and delay compared with clean server-rendered HTML. When primary headings, service copy, internal links or structured data only appear after heavy scripts hydrate—or when slow server responses force Googlebot to throttle crawl rate—newer pages stay queued behind faster, clearer competitors.",
          "Verify what Google actually receives using Search Console’s URL Inspection tool. Check the raw HTML response for your title, unique H1, core copy, JSON-LD and crawlable anchor tags, then review mobile Core Web Vitals so large unoptimized hero assets or layout shifts aren’t degrading the mobile experience that Google primarily evaluates.",
        ],
      },
      {
        id: "diagnostic-checklist", heading: "A six-step indexation audit before rewriting copy",
        copy: [
          "Before tearing up page copy on URLs that haven’t even been crawled yet, work through a structured diagnostic pass so every fix addresses a verified bottleneck.",
        ],
        list: [
          "Export all unindexed URLs from Search Console and group them by template—city pages, articles, case studies or comparison guides—to reveal systemic architecture gaps rather than isolated glitches.",
          "Inspect five representative URLs in URL Inspection to confirm HTTP 200 status, clean response headers, matching self-canonical tags and complete server-rendered content.",
          "Count contextual inbound links and click depth from the homepage to every stalled cluster, prioritizing commercial pages that already earn impressions on pages five through eight.",
          "Compare overlapping city and service pages side by side; merge thin near-duplicates or expand deserving pages with concrete local context, proof and a clear inquiry path.",
          "Audit legacy URLs, apex versus www redirects and sitemap last-modified dates so crawlers spend effort on canonical live pages instead of temporary redirects or chains.",
          "Ship fixes in clean, dated batches and allow two to three weeks between edits on the same URL so Search Console reflects cause and effect reliably.",
        ],
      },
    ],
    links: [
      ["Ottawa web design & development", "/ottawa/web-development"],
      ["Toronto web design & development", "/toronto/web-development"],
      ["Toronto SEO services", "/toronto/seo"],
      ["Montréal SEO services", "/montreal/seo"],
      ["Search & Conversion Review", "/search-review"],
    ],
    next: ["Explore our Search & Conversion Review", "/search-review"],
  },
  {
    slug: "enterprise-ai-for-small-business-playbook-2026", topic: "ai", publishDate: "2026-03-20", art: "ai",
    title: "Enterprise AI for small business, one workflow at a time",
    excerpt: "How a small team can test an AI assistant, check the cost of corrections and decide who gets the final say.",
    opening: "Imagine a venue that handles bookings over email. One person wants to host a team dinner, another needs to move a date and a third wants a refund. All three messages mention a party of twelve. Treating them alike would be an expensive mistake.",
    sections: [
      {
        id: "problem", heading: "Borrow the discipline",
        copy: [
          "A smaller business can borrow a smart habit from a large one. Give every automated task an owner, a clear boundary and a way to stop it. A booking coordinator might welcome a draft summary at the top of each message. The venue manager still controls refunds and dates.",
          "Write the task down in a sentence. For the venue, the job is to extract the event type, proposed date and group size from a new inquiry, then flag anything that needs a person. That sentence gives you something to test.",
        ],
      },
      {
        id: "system", heading: "Trace the whole handoff",
        copy: [
          "Draw the route from the public form to the shared inbox, the calendar and the reply. Mark the source of truth for each fact. The calendar holds availability. The signed agreement holds cancellation terms. A previous email might contain an outdated version of either.",
          "An assistant that can read the inquiry and suggest a summary needs very little access. Keep the original beside the summary. Protect the calendar from edits and give staff a plain way to ignore an unhelpful suggestion.",
        ],
      },
      {
        id: "process", heading: "Five steps for a pilot",
        copy: ["Start with sample cases or properly anonymized examples. Have the people who normally handle the requests decide what counts as a correct answer."],
        list: [
          "Write a baseline using the existing process, including corrections and follow-up.",
          "Assemble examples of ordinary inquiries, cancellations, mixed languages and missing details.",
          "Write down the expected action for each one before trying a tool.",
          "Compare the assistant’s draft with the expected answer and record the severity of errors.",
          "Run alongside the existing process with a reviewer, a stop switch and a named owner.",
        ],
      },
      {
        id: "applications", heading: "Choose what to automate",
        copy: [
          "An event described as “next Friday” is a useful test. If the message was forwarded, the date may refer to the original send time. A good assistant can preserve the phrase, identify the ambiguity and suggest a question. Quietly picking a date could put a booking in the wrong week.",
          "Use a regular rule for a known field such as a selected venue. Let the model help where language varies. Put an accountable person between a suggestion and any commitment to a customer.",
        ],
      },
      {
        id: "cost", heading: "Count the cost of checking",
        copy: [
          "Track the time from opening a message to finishing a usable reply. Include reading the draft, checking the source, correcting mistakes and reopening cases. Compare similar requests in each group. Include software, integration, support and training in the expense column.",
          "A draft that saves time on routine messages can still create work for senior staff. Count how often they intervene and why. A rare but serious mistake deserves its own review instead of disappearing into the average.",
        ],
      },
      {
        id: "privacy", heading: "Keep control of the information",
        copy: [
          "List the exact fields sent to each provider, where processing occurs and what happens to stored copies. Confirm permitted uses, retention, deletion and access with the provider and your privacy lead. Keep payment details and sensitive records outside the test.",
          "Treat text from customers as content. A customer can ask for a refund in an email. That request alone should never give an assistant permission to issue one.",
        ],
      },
      {
        id: "website", heading: "Fix the form, too",
        copy: [
          "If every draft has to ask for a head count, add a guest range to the inquiry form. Review whether the event page explains capacity and whether search visitors reach the right room. You may be able to remove the need for a follow-up before an assistant gets involved.",
        ],
      },
      {
        id: "launch", heading: "Roll out by decision",
        copy: [
          "Move from internal examples to reviewed drafts only after the team agrees on acceptable errors. Start with one request type. Keep an ordinary inbox view and a documented way to disable the assistant if the source changes or the results deteriorate.",
          "Run the same examples after any model, prompt or policy change. Add a test whenever a reviewer catches a new mistake.",
        ],
      },
      {
        id: "decision", heading: "Decide what earns a place",
        copy: ["Keep the parts that save staff time without making customers repeat themselves. If the summary helps but the reply needs a full rewrite, ship the summary alone. Revisit the decision when the pattern of inquiries changes."],
      },
    ],
    links: [["NIST AI Risk Management Framework","https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-ai-rmf-10"],["Compare chatbots and human support","/compare/ai-chatbots-vs-traditional-support"]],
    next: ["Plan an AI pilot","/services/ai-implementation"],
  },
  {
    slug: "how-to-choose-web-development-company-canada-2026", topic: "business", publishDate: "2026-03-08", art: "ottawa",
    title: "Choosing a web development company in Canada",
    excerpt: "A Canadian buyer’s checklist for bilingual publishing, accessibility, privacy, migration and ownership after launch.",
    opening: "Ask two agencies to quote on a bilingual booking site. One includes a French homepage. The other includes translated errors, confirmations, reminders and an editor who can see when translations fall behind. The proposals might use the same two words, “bilingual website”.",
    sections: [
      {
        id: "canada", heading: "Start with your obligations",
        copy: [
          "Your province, sector, audience and size can affect which rules apply. Ask your legal or privacy lead to identify language, accessibility and data requirements before you compare proposals. A Canadian address on an agency’s invoice doesn’t tell you where a booking provider processes customer data.",
          "Turn each requirement into a visitor task or a document the agency can demonstrate. For an Ottawa business serving Gatineau, that could mean following a French search result through a completed request and a confirmation from the scheduling provider.",
        ],
      },
      {
        id: "checklist", heading: "Twelve checks for the shortlist",
        copy: ["For each check, write down who owns the decision and what proof you’d accept. Leave an open question wherever the proposal is silent."],
        list: [
          "A named outcome and a way to measure it.",
          "A working example from a project with similar complexity.",
          "The people doing the design, development and quality checks.",
          "A list of content to keep, rewrite, translate or retire.",
          "A French and English publishing process, if you need both.",
          "A stated accessibility target and manual checks with assistive technology.",
          "A map of data, storage locations, permissions and deletion responsibilities.",
          "A list of integrations, recurring licences, billing currency and applicable taxes.",
          "An inventory of public addresses and a redirect plan.",
          "Access to the domain, code, hosting and analytics accounts.",
          "A rehearsal covering form delivery, release and recovery.",
          "Staff training and a clear contact for support after launch.",
        ],
      },
      {
        id: "scoring", heading: "Score the evidence",
        copy: [
          "Separate essential conditions from preferences. A missing required language flow can rule out a proposal even if its other scores are strong. Give preferences a simple grade. Zero means unanswered, one means the agency described an approach, and two means it showed the approach working.",
          "For a booking business, language continuity and calendar integration may deserve extra weight. Agree on that weighting before the pitches. Keep a sentence beside each grade so a colleague can understand it without attending the meeting.",
        ],
      },
      {
        id: "finalists", heading: "Ask finalists to make an edit",
        copy: [
          "Choose one complicated update, such as moving a bilingual class to a different location. Ask a finalist to demonstrate where staff would change the address, how the translation gets flagged, which pages update and how the team would undo an error.",
          "Have your editor take the controls. Notice which changes need a developer and whether a preview behaves like the published page. Ask what additional software, accounts or permissions are involved.",
        ],
      },
      {
        id: "mistakes", heading: "Read the exclusions together",
        copy: [
          "Bring hosting, plugin renewals, third-party translation, maintenance and assisted content entry into the comparison. A proposal may assume you’ll provide accessibility-tested PDFs, final photography and complete French copy. Check that someone on your side can deliver each item.",
          "Review the transfer terms for custom code, themes and licensed material. Have your own organization control the domain and billing relationships wherever possible.",
        ],
      },
      {
        id: "selection", heading: "Leave with a release plan",
        copy: ["Before signing, ask who can pause a launch, what happens to outstanding bookings and how you’ll notice if a previously busy page stops receiving requests. Record the answers in the agreement. They’re more useful during launch week than a general promise of support."],
      },
    ],
    links: [["W3C accessibility guidelines","https://www.w3.org/TR/WCAG22/"],["Office of the Privacy Commissioner of Canada","https://www.priv.gc.ca/en/"],["Seven agency warning signs","/blog/red-flags-hiring-web-design-agency-ottawa"]],
    next: ["Explore web development","/services/web-development"],
  },
  {
    slug: "red-flags-hiring-web-design-agency-ottawa", topic: "business", publishDate: "2026-02-20", art: "flag",
    title: "Seven red flags when hiring an Ottawa web design agency",
    excerpt: "Questions that reveal what a proposal leaves out, who owns the site and how an agency handles a launch that needs a second look.",
    opening: "A polished proposal can leave a lot unsaid. Take one real customer task into the meeting. An Ottawa clinic, for example, might want a visitor to find the right branch, book in French and receive a useful confirmation.",
    sections: [
      {
        id: "scope", heading: "1. The scope arrives before the questions",
        copy: [
          "An agency can give an early estimate from a short brief. A firm scope should account for how the calendar works, how many locations exist, who translates the instructions and which pages already attract visitors. Ask the agency to name the assumption most likely to change its estimate.",
          "Take a phrase such as “calendar integration” and ask what it covers. A link to an outside provider, an embedded scheduler and a custom availability search require different work.",
        ],
      },
      {
        id: "own-work", heading: "2. Their own site gets in the way",
        copy: ["Open the agency’s site on your phone over a mobile connection. Read the work pages, navigate with a keyboard and try correcting a field in the contact form. A slow connection or a single bug needs context. Pay attention to whether the agency can explain the issue and how it would test a fix."],
      },
      {
        id: "rankings", heading: "3. A guaranteed place on Google",
        copy: ["An agency can commit to correcting broken links, preserving pages that already earn traffic and improving the relevance of local content. Search engines decide where pages appear. Ask what the team will measure when clicks rise but the calendar stays quiet."],
      },
      {
        id: "ownership", heading: "4. You can’t tell what you’ll own",
        copy: [
          "Find out who registers the domain, pays for hosting, controls the source code and holds the administrative accounts. Ask for a description of the handoff if you change agencies. Subscription tools and stock photography may carry licences that differ from the rest of the build.",
          "A good test is to ask whether another developer could restore the site from the files, accounts and instructions you receive.",
        ],
      },
      {
        id: "evidence", heading: "5. The portfolio ends at the screenshot",
        copy: ["Ask to follow one project from a relevant search page to the final action. Find out which parts the agency handled and what changed after delivery. Some client work is confidential, and live sites evolve. A dated walkthrough or a working demo can still show how the team thinks."],
      },
      {
        id: "omissions", heading: "6. The estimates cover different jobs",
        copy: ["Line up the proposals by deliverable. Look for missing content entry, translation, integration testing, redirects, staff training and licence renewals. If you’re supplying the copy, find out who will fit it to the design and check the final pages. A lean scope can be a good choice when both sides understand it."],
      },
      {
        id: "aftercare", heading: "7. Nobody owns the day after launch",
        copy: ["Suppose the clinic receives English inquiries but the French form stops delivering. Who checks the inbox, who can investigate and when would the team restore the old version? Ask which fixes are part of the original agreement and which need a separate approval."],
      },
      {
        id: "decision", heading: "Take one question home",
        copy: ["Could you explain the project to a colleague using the proposal alone? If the most reassuring answers are still in meeting notes, have the agency put them in the agreement before you decide."],
      },
    ],
    links: [["Canadian buyer’s checklist","/blog/how-to-choose-web-development-company-canada-2026"],["Try the booking walkthrough","/lab/page-redesign?step=booking"]],
    next: ["Meet the Ottawa studio","/about"],
  },
  {
    slug: "why-your-business-needs-a-modern-website-in-2026", topic: "web", publishDate: "2026-01-15", art: "phone",
    title: "Does your business need a new website in 2026?",
    excerpt: "Use a phone, real visitor data and a single customer task to decide which parts of an older website deserve a rebuild.",
    opening: "You open a restaurant’s menu on the bus. The page appears quickly. Then a banner drops in, the menu button moves under your thumb and you land on a catering form. The site might look beautiful in a presentation. On the bus, it’s broken.",
    sections: [
      {
        id: "speed", heading: "Measure the page people visit",
        copy: [
          "Start with the pages customers actually enter through, including service pages, listings and articles. Look for field data in Search Console or PageSpeed Insights. When traffic is too low for a report, use a lab test to investigate specific problems and label it as a simulation.",
          "Google’s Core Web Vitals give you three practical questions. How quickly does the main content appear? How promptly does the page respond to an interaction? How much does the layout shift unexpectedly? The recommended good thresholds apply at the 75th percentile, split by device.",
        ],
        list: [
          "Largest Contentful Paint (LCP) at or below 2.5 seconds.",
          "Interaction to Next Paint (INP) at or below 200 milliseconds.",
          "Cumulative Layout Shift (CLS) at or below 0.1.",
        ],
      },
      {
        id: "phone", heading: "Try the awkward parts on a phone",
        copy: [
          "Open a search result in a fresh browser. Accept or decline the cookie prompt, find a service and get as far as the final action. Rotate the phone, enlarge the text and make a mistake in the form. Can you reach the field, see the error and correct it without losing your work?",
          "Compare the main content, descriptive links and structured data with the desktop version. Google primarily indexes the mobile version of a site. Hiding the service details from mobile visitors can make them harder for a crawler to find as well.",
        ],
      },
      {
        id: "ai", heading: "Decide whether the job needs AI",
        copy: ["If visitors keep asking for your opening hours, put the hours beside the address. If an employee reads a long request to work out which location can help, a reviewed draft or intake assistant might be useful. Test a simple content change before adding a tool that needs maintenance."],
      },
      {
        id: "inquiries", heading: "Follow a qualified inquiry",
        copy: [
          "Choose the action that matters to the business. A clinic may need a first appointment with a specific practitioner. Check the branch, service, availability, form and confirmation. A working link to a scheduler tells you only that a visitor could leave your page.",
          "On a staging site, run a clearly marked test through a safe test inbox or scheduling sandbox. Confirm that someone can tell which service was requested and where the follow-up belongs. Keep the customer’s name and contact details out of analytics.",
        ],
      },
      {
        id: "cost", heading: "Compare a repair with a rebuild",
        copy: ["If the main issue is one large image, a broken form or a confusing label, price the repair first. A rebuild starts to make sense when each small change has to be repeated across many templates, the platform can’t be kept current or your staff can no longer publish safely."],
      },
      {
        id: "release", heading: "Protect the parts that work",
        copy: ["Save a list of public URLs, search entry pages and important actions before making changes. Keep useful addresses. Give each retired page a relevant destination where one exists. Repeat the same phone task after launch, then compare equivalent periods and check whether the quality of inquiries changed."],
      },
    ],
    links: [["Google’s guide to Web Vitals","https://web.dev/articles/vitals"],["Mobile-first indexing guidance","https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing"],["Custom site or template?","/compare/custom-vs-template-websites"]],
    next: ["See the search review","/search-review"],
  },
  {
    slug: "ai-implementation-for-small-business", topic: "ai", publishDate: "2026-01-08", art: "mail",
    title: "How to start using AI in a small business",
    excerpt: "Three everyday jobs where a draft can help, plus a small experiment to see whether the extra review is worth it.",
    opening: "Open your team’s sent folder with the people who use it. What did they write five times this morning? What needed a judgement call? The difference is a solid starting point for deciding where AI belongs.",
    sections: [
      {
        id: "task", heading: "Find a job with a clear finish",
        copy: [
          "Pick one frequent task, one person responsible for the result and one description of a good answer. “Help with customer service” is hard to test. “Draft an answer about pickup hours using the store’s current holiday schedule” gives a reviewer a specific thing to check.",
          "Write down the steps people take today, including the time they spend correcting mistakes. If a template or a better form would handle the common cases, test that first. It gives you an honest comparison.",
        ],
      },
      {
        id: "support", heading: "Draft an answer from approved information",
        copy: [
          "A shop’s regular hours, holiday exceptions and pickup cutoffs may live in three places. Give a draft assistant an approved reference for each, with a date and an owner. Show the reference beside the suggested reply so staff can check it quickly.",
          "Ask about a pickup on a holiday. If the relevant hours are missing, the right move is to ask the store. Test the handoff too. A customer should be able to speak to a person without repeating the whole question.",
        ],
      },
      {
        id: "routing", heading: "Send a request to the right queue",
        copy: ["An email that mentions a new project and an unpaid invoice may belong with two people. Let the tool suggest both categories. Have staff confirm the route and look for missed urgent cases. A request marked urgent by the customer still needs a clear escalation path."],
      },
      {
        id: "documents", heading: "Extract a few fields from a document",
        copy: [
          "For a supplier quote, ask for a reference number, currency, expiry date and total. Make sure each value points to a page or passage. A blank field can be more useful than a confident guess.",
          "Include quotes that show both a subtotal and a final amount, quotes in different currencies and a document with an illegible date. Use sample cases while evaluating tools. Keep approvals and payments with the designated person.",
        ],
      },
      {
        id: "cost", heading: "Put a value on the saved work",
        copy: ["Measure the minutes a person needs to finish a case with and without the draft. Multiply the difference by the number of comparable cases and the cost of staff time. Subtract software, setup, training and ongoing review. Time saved has value only if the team can use it."],
      },
      {
        id: "pilot", heading: "Run a small test",
        copy: ["Use the same examples for each approach. Have someone other than the builder review the results, then agree on the mistakes that would stop a release."],
        list: [
          "Choose a repeatable task and record the current process.",
          "Prepare examples that include exceptions and unknown answers.",
          "Check what the provider receives, keeps and can reuse.",
          "Have a staff member review every draft and record corrections.",
          "Decide whether to keep, narrow or retire the experiment.",
        ],
      },
      {
        id: "risks", heading: "Keep the way out obvious",
        copy: ["Document how to turn the assistant off and continue work manually. Recheck old examples when your policies change. If employees regularly rewrite a particular answer, fix the underlying reference or take that category out of the pilot."],
      },
    ],
    links: [["A deeper guide to oversight and cost","/blog/enterprise-ai-for-small-business-playbook-2026"],["Compare customer support options","/compare/ai-chatbots-vs-traditional-support"]],
    next: ["Explore AI implementation","/services/ai-implementation"],
  },
  {
    slug: "local-seo-strategies-that-actually-work", topic: "seo", publishDate: "2025-12-20", art: "search",
    title: "Local SEO that leads to a qualified inquiry",
    excerpt: "Connect your Google Business Profile, local service pages and booking links so people reach the right location and team.",
    opening: "Try searching for a service you sell in the neighbourhood where you offer it. Follow the result all the way to the appointment calendar. Does the address change? Does the service disappear? Those small disconnects are a good place to start a local SEO review.",
    sections: [
      {
        id: "profile", heading: "Check the public business profile",
        copy: [
          "Compare your Google Business Profile with the page it links to. Confirm the public name, primary category, phone number, regular hours and exceptions. For multiple branches, check each location individually. Use the right service area for a business that travels to customers.",
          "Open the appointment link in a private browser on a phone. A link that remembers a manager’s previous selection may start at a generic location picker for a customer. Record what an unfamiliar visitor sees.",
        ],
      },
      {
        id: "reviews", heading: "Invite honest feedback",
        copy: [
          "Give customers a straightforward way to review a completed visit when it’s appropriate to ask. Apply the same invitation consistently. Avoid incentives and screening people by whether you expect a positive review.",
          "Read the questions inside the reviews. Repeated mentions of a hard-to-find entrance are a reason to add a street photo and arrival instructions. In sensitive fields, take individual concerns to a private channel and avoid confirming a customer relationship in public.",
        ],
      },
      {
        id: "directories", heading: "Correct the places customers use",
        copy: ["List the maps, directories, associations and partner sites that refer people to you. Check for an old phone number, a former address or a retired booking provider. Start with the listings customers mention or that appear prominently for a brand search."],
      },
      {
        id: "business-data", heading: "Keep location facts in sync",
        copy: [
          "Store branch details in one place in your content system. Use those fields to populate the public page and relevant LocalBusiness structured data. When a manager changes the hours, the visible page and the markup should agree.",
          "Use the most specific accurate business type and only publish details you can support. Validate the markup after a change. A valid result makes the information easier to interpret but doesn’t guarantee any particular search feature.",
        ],
      },
      {
        id: "content", heading: "Give each page a reason to exist",
        copy: [
          "A page for alterations in Ottawa should help someone decide whether to bring a garment in. Explain what the tailor accepts, how a fitting works, where to go and how to ask about a deadline. Only promise a turnaround the shop can support.",
          "If two branches offer different services, describe the difference and link to the correct calendars. If the only difference between two proposed pages is the city name, a single service-area page may be more helpful.",
        ],
      },
      {
        id: "phone", heading: "Verify the route from a phone",
        copy: [
          "Use Search Console to identify queries and the pages they tend to reach. Review inquiries from those pages separately. You generally can’t match a particular person’s Google query to their booking, and some low-volume queries won’t appear in the report.",
          "Test the phone link, form and next screen. Record the change date and compare equivalent periods, paying attention to seasonality, staffing and availability. If your scheduler only reports a click, keep that count separate from visits it actually confirms.",
        ],
      },
    ],
    links: [["Google Business Profile guidelines","https://support.google.com/business/answer/3038177"],["Local business structured data","https://developers.google.com/search/docs/appearance/structured-data/local-business"],["Read a sample tailoring audit","/search-review/sample"]],
    next: ["Request a search review","/contact?service=search-review"],
  },
  {
    slug: "wordpress-vs-nextjs", topic: "web", publishDate: "2025-12-10", art: "code",
    title: "WordPress vs Next.js from the editor’s desk",
    excerpt: "Use a real content change to compare WordPress and Next.js, from the first draft through preview, publication and rollback.",
    opening: "A manager needs to move a cooking class to a different night. The old date appears on a landing page, in the calendar and in a French translation. Which website platform makes the change safer? Start by finding out where those dates are stored.",
    sections: [
      {
        id: "performance", heading: "Set up a fair speed test",
        copy: [
          "Compare pages with the same photographs, consent banner, booking provider and analytics. A blank starter theme will look quick beside a working website. Test the actual class page on a phone, including the step where the calendar loads.",
          "WordPress can serve a cached copy of a public page. Next.js can produce static pages or render them on request. In both setups, somebody needs to decide what happens when a date changes and an old copy still sits in a cache.",
        ],
      },
      {
        id: "editing", heading: "Separate publishing from presentation",
        copy: [
          "WordPress includes an editor, media library, user roles and a public site. Next.js is a React framework. A team choosing Next.js still needs to decide how staff will manage and preview content. It can even use WordPress as the editing system.",
          "Have the editor change a class once. Check whether the update reaches every listing and language. A single class record with a date field makes that possible on either platform. Pasting the date into several text blocks makes it easy to miss one.",
        ],
      },
      {
        id: "cost", heading: "Price the operating work",
        copy: ["List hosting, licences, content management, integrations, updates and specialist help. Include the time needed to maintain previews, translations, redirects and search. Ask for the cost of one common change and one larger change that affects every page."],
      },
      {
        id: "support", heading: "Identify the next maintainer",
        copy: ["A familiar platform helps only if someone can understand the particular build. Ask to see the documentation, accounts and release process. A heavily customized theme may need a specialist. A small Next.js site with a clear content model may be straightforward for another React team to inherit."],
      },
      {
        id: "maintenance", heading: "Look at the recovery plan",
        copy: ["A WordPress owner needs a process for core, theme and plugin updates, backups and restore tests. A Next.js owner needs a process for framework updates, hosting configuration, dependencies and any external CMS. In both cases, ask someone to demonstrate a rollback after a bad publication."],
      },
      {
        id: "wordpress", heading: "Where WordPress fits",
        copy: ["Put WordPress on the shortlist when staff publish frequently, want a familiar editor and can use a supported set of blocks and integrations. Check that the theme gives them enough flexibility without asking them to reconstruct every layout."],
      },
      {
        id: "nextjs", heading: "Where Next.js fits",
        copy: ["Consider Next.js when the public experience depends on custom interactions, shared product data or an application that serves several types of users. Include a live preview and publishing workflow in the brief if content changes often."],
      },
      {
        id: "test", heading: "Repeat the class change",
        copy: ["Return to the moved class. Ask an editor to preview it, publish it, find it in a new browser and restore the original. The platform that fits your business is the one your team can operate with confidence under those conditions."],
      },
    ],
    links: [["WordPress editing documentation","https://wordpress.org/documentation/"],["Next.js rendering and routing documentation","https://nextjs.org/docs/app"]],
    next: ["Compare both options side by side","/compare/wordpress-vs-nextjs"],
  },
  {
    slug: "how-to-choose-web-development-agency", topic: "business", publishDate: "2025-11-28", art: "notebook",
    title: "How to choose a web development agency",
    excerpt: "A practical brief and interview guide for comparing portfolios, project estimates, working relationships and handoffs.",
    opening: "Before asking an agency to show its best work, write a one-page brief for yours. It should describe who uses the site, what they’re trying to do, what gets in the way and who looks after the result.",
    sections: [
      {
        id: "portfolio", heading: "Start with one comparable project",
        copy: [
          "Look for a similar problem. A retailer with a complicated pickup process might learn more from a multi-location booking system than from another beautifully photographed shop. Both need to remember a location and show the right availability.",
          "Ask the agency to open a working example and explain one difficult decision. Find out what the client supplied, what the agency built and what changed after launch. A specific trade-off tells you more than a list of technologies.",
        ],
      },
      {
        id: "technical", heading: "Ask them to explain the hard part",
        copy: [
          "You can assess technical judgement without knowing the framework. Pick a dependency you rely on, such as stock levels, class availability or payments. Ask what a visitor sees if that system stops responding in the middle of a task.",
          "Follow up with a maintenance question. Who can update the integration, what information would they need and how would you know the fix worked? Look for an explanation you can repeat to a colleague.",
        ],
      },
      {
        id: "communication", heading: "Try a working conversation",
        copy: ["Bring the people who answer the phone or publish the content to a meeting. Notice whether the agency asks them how the business runs. Agree on how you’ll review unfinished work, who can approve a change and how a disagreement gets resolved."],
      },
      {
        id: "estimates", heading: "Put every proposal on the same page",
        copy: [
          "Make a row for each item you expect, including writing, image rights, design, migration, translations, integrations, testing and training. Mark each item as included, optional, supplied by you or unresolved.",
          "For a fixed proposal, ask how scope changes are approved. For time-based work, ask how the team reports progress and who decides when to stop. Keep recurring software and hosting commitments visible in both comparisons.",
        ],
      },
      {
        id: "warning-signs", heading: "Pause over vague promises",
        copy: ["If a proposal promises better search results, ask which pages the agency would investigate and how it would distinguish qualified inquiries from casual clicks. If it promises easy editing, ask to try the editor. If it promises full ownership, ask what the transfer includes."],
      },
      {
        id: "questions", heading: "Bring these questions to the final meeting",
        copy: ["Send the same questions to each finalist so you can compare the answers directly."],
        list: [
          "What’s the smallest change you think could solve the problem?",
          "Which assumption could change the scope most?",
          "Who will do the work and who will review it?",
          "How will you protect existing search traffic and important URLs?",
          "How can we verify the form or checkout without contacting real customers?",
          "Which accounts, files and instructions will our team receive?",
          "What happens if a critical feature stops working after launch?",
        ],
      },
      {
        id: "selection", heading: "Choose the team you can work with",
        copy: ["Write a short explanation of your choice. Include the strongest evidence, the main limitation and a plan for dealing with it. Put the commitments you rely on into the agreement, then share the brief with the people responsible for the launch."],
      },
    ],
    links: [["Seven warning signs to investigate","/blog/red-flags-hiring-web-design-agency-ottawa"],["Choosing a Canadian development partner","/blog/how-to-choose-web-development-company-canada-2026"]],
    next: ["Look through our work","/portfolio"],
  },
];

export function articleBySlug(slug: string) {
  return articles.find(article => article.slug === slug);
}

export function minutesToRead(article: Article) {
  const body = [article.opening, ...article.sections.flatMap(section =>
    [section.heading,...section.copy,...(section.list ?? [])])];
  return Math.max(1, Math.ceil(body.join(" ").trim().split(/\s+/).length / 215));
}
