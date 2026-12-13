import { serviceLinks, type ServiceSlug } from "./site";

type Service = {
  name: string;
  slug: ServiceSlug;
  art: string;
  title: [string, string];
  summary: string;
  scope: [string, string][];
  proof: string[];
  questions: [string, string][];
  related: [string, string];
};

const details: Record<ServiceSlug, Omit<Service, "name" | "slug">> = {
  "web-development": {
    art: "code", title: ["Websites built", "to convert."],
    summary: "Custom websites, booking flows and online stores. We design the pages, write the code and give your team an easy way to keep things current.",
    scope: [
      ["Find the shortest path to yes", "We map what someone needs to see before booking, requesting a quote or buying. That shapes the navigation, page content and first mobile layouts."],
      ["Design with real content", "The hardest pages often have long service names, several locations or a complicated choice. We prototype those pages first and check them with a keyboard and on a phone."],
      ["Build for the people who edit it", "We choose the platform around your publishing habits, integrations and maintenance needs. That might be WordPress, Shopify or a custom React and Next.js build."],
      ["Move without losing the map", "We inventory current pages and links, map changes to redirects, check forms and measurement, and test the production build. Your team gets a walkthrough and a record of what changed."],
    ],
    proof: ["ribers-suits", "klas-studio"],
    questions: [
      ["Can you work with our current website?", "Yes. If a booking flow, page template or mobile layout is the real issue, we can work on that part first. We’ll explain when a rebuild would be easier to maintain."],
      ["Who updates the content?", "We can set up editing for the pages your team changes, with sensible defaults for images and layout. We’ll also identify which changes still call for a developer."],
      ["What happens to our search rankings?", "We keep the URLs that earn traffic, map redirects where addresses change and watch crawl and search data after launch, so any dip is caught and fixed early."],
    ],
    related: ["WordPress or Next.js?", "/compare/wordpress-vs-nextjs"],
  },
  seo: {
    art: "search", title: ["Get found for", "the right work."],
    summary: "Technical SEO, local search and content that wins the searches for the services you actually sell. We follow every visit through to the call, quote or booking that pays the bills.",
    scope: [
      ["See where people land", "Search Console can show which terms bring people to different pages. We group them by intent, then make sure the page answers the question and offers a clear next step."],
      ["Repair the foundations", "We check indexing, page speed, internal links, duplicate addresses, structured data and redirects. A strong page needs a clear route from search and from the rest of the site."],
      ["Write for a real service area", "Service pages, location details and your Google Business Profile should agree on what you offer and where. We build local content from customer questions, availability and genuine differences between locations."],
      ["Check inquiry quality", "We measure past visits to completed actions and your team’s read on fit. Where tracking stops at a phone link or an external booking site, we close the gap or report clicks and confirmed bookings separately."],
    ],
    proof: ["klas-studio", "nimbleneedle"],
    questions: [
      ["What’s the difference between the review and SEO?", "The Search & Conversion Review follows an existing search journey and checks agreed fixes. Broader SEO can involve technical work across the site, new content and ongoing local visibility."],
      ["How do you handle local search across multiple locations?", "We check service areas, listings, local queries and the route from a map result to the right booking page. A separate location page makes sense when visitors need different information there."],
      ["Do you guarantee a particular position?", "Nobody can honestly promise a ranking. We guarantee the work we control: crawl access, content, page experience and inquiry tracking, each changed and verified."],
    ],
    related: ["SEO or paid advertising?", "/compare/seo-vs-paid-advertising"],
  },
  "app-development": {
    art: "phone", title: ["Apps your team", "will actually use."],
    summary: "Web and mobile apps for the work a spreadsheet can’t quite handle. Think retail checkout, event registration and the tools your staff use every day.",
    scope: [
      ["Start on the floor", "We follow one task with the person who does it. A cashier’s scan, a manager’s correction and an owner’s report call for different controls and permissions."],
      ["Prototype the awkward cases", "We design around duplicate taps, slow connections, interrupted payments and unexpected inputs. We agree on what a safe retry looks like before connecting live systems."],
      ["Connect the systems you rely on", "We build APIs, connect payments and inventory, and choose web or cross-platform mobile tooling to match the devices your team uses."],
      ["Plan the release together", "We test the critical paths with realistic fixtures, agree on a rollout and recovery plan, and document how support can investigate a problem without exposing customer data."],
    ],
    proof: ["highties-pos", "eventzy"],
    questions: [
      ["Do we need a native app?", "If customers use a tool occasionally, a responsive web app can be the simplest way in. Device hardware, offline work or frequent daily use can favour a mobile app."],
      ["Can you integrate with our point of sale?", "We’ll check the vendor’s API, access requirements and test environment. Then we can confirm what can be read, what can be updated and how to handle failed syncs."],
      ["Can we start with a single workflow?", "Yes. A working path from input to a real result lets your team try the software before committing to more screens or integrations."],
    ],
    related: ["How to choose a development partner", "/blog/how-to-choose-web-development-agency"],
  },
  "ai-implementation": {
    art: "ai", title: ["AI with a", "specific job."],
    summary: "Assistants, document tools and workflow automation that take repetitive work off your team’s plate. You choose the sources, the approval steps and the limits.",
    scope: [
      ["Name the task", "We look for work with a repeatable input and a result someone can judge. Sorting inquiries, drafting a brief or grouping related reports are strong places to start."],
      ["Set boundaries on data", "Together we identify approved sources, remove unnecessary personal information and decide who can see the outputs. Pilots start on sample or anonymized cases before any private data comes into play."],
      ["Give people a way to intervene", "An assistant can retrieve a source, suggest a response and flag missing context. We identify which actions require approval and how a person takes over."],
      ["Test the exceptions", "We compare the tool with the current process using ordinary cases, incomplete requests and examples it should decline. We record corrections, review time and mistakes before widening access."],
    ],
    proof: ["spec-bot", "darksec"],
    questions: [
      ["Do we need to train our own model?", "Often a model paired with the right source documents and a well-defined workflow is enough. We test that approach against representative examples before recommending anything heavier."],
      ["Can AI send replies for us?", "It can draft them. For customer-facing or consequential actions, we recommend starting with human approval and recording edits so the team can learn where it is reliable."],
      ["How will we know it helps?", "We set a baseline such as review time and correction rate, then compare similar cases, counting the time spent checking output. If it isn’t saving time, the numbers will show it."],
    ],
    related: ["Chatbots or human support?", "/compare/ai-chatbots-vs-traditional-support"],
  },
  wordpress: {
    art: "stack", title: ["WordPress your", "team can edit."],
    summary: "Custom themes, block libraries, WooCommerce and repairs for existing sites. Publish an update without rebuilding a page by hand.",
    scope: [
      ["Audit the editing experience", "Show us how a new service, practitioner or product goes live. We check the plugins, page builder, templates and integrations involved."],
      ["Build a reliable set of blocks", "We create reusable sections with sensible image sizes, heading levels and spacing. Editors can change the content while keeping the site consistent."],
      ["Test changes away from customers", "A staging copy gives us a place to check plugin changes, checkout, forms and third-party connections. We agree on backup and restore steps before release."],
      ["Document upkeep", "We leave an inventory of dependencies, instructions for common edits and a maintenance plan shaped around what the team can handle."],
    ],
    proof: ["elysian-wellness", "nimbleneedle"],
    questions: [
      ["Can we keep our current theme?", "If the theme still supports the pages you need, we can work with it. We check maintainability, accessibility and performance before suggesting a change."],
      ["Can you help with WooCommerce?", "Yes. We can work on catalogue structure, product pages, shipping rules, payment integrations and the handoff to your fulfilment process."],
    ],
    related: ["WordPress or Next.js?", "/compare/wordpress-vs-nextjs"],
  },
  shopify: {
    art: "bag", title: ["A Shopify store", "that sells."],
    summary: "Storefronts for the way your customers shop, with a catalogue, product pages and checkout your staff can manage.",
    scope: [
      ["Organize the catalogue", "We map products, variants, filters and collections to the choices customers make. Sizing, stock and pickup information belong near the decision."],
      ["Build a flexible theme", "Reusable Liquid sections let your team change a campaign or launch a collection. We check how new sections behave on mobile and with a keyboard."],
      ["Connect the back office", "We review the apps and APIs behind inventory, fulfilment and email. For a migration, we map product URLs and collections before moving the catalogue."],
      ["Rehearse an order", "We follow a test order from product selection to confirmation. We include the store team’s view of the order, plus common cases such as an unavailable size or a pickup change."],
    ],
    proof: ["mariouomo", "high-ties"],
    questions: [
      ["Do you work with existing stores?", "Yes. We can focus on a template, collection, app integration or mobile issue and work in a copy of the current theme."],
      ["Will we need a paid app?", "We check native Shopify features first. If a third-party tool is worth it, we discuss its permissions, limitations and ongoing costs before you decide."],
    ],
    related: ["Shopify or WooCommerce?", "/compare/shopify-vs-woocommerce"],
  },
};

export const services: Service[] = serviceLinks.map(link => ({ ...link, ...details[link.slug] }));
export const findService = (slug: string) => services.find(s => s.slug === slug);
