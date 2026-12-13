export type Comparison = {
  slug: string;
  names: [string,string];
  summary: string;
  question: string;
  choices: [string,string,string][];
  rows: [string,string,string][];
  test: [string,string];
  ourTake: string;
  faqs: [string,string][];
  service: [string, string];
};

export const comparisons: Comparison[] = [
  {
    slug: "wordpress-vs-nextjs", names: ["WordPress","Next.js"],
    summary: "Compare editing, design flexibility, hosting and ongoing maintenance for a publishing site or a custom web application.",
    question: "Who needs to change the site?",
    choices: [
      ["Our editors","Start with WordPress", "Try publishing a service page using a small set of reusable blocks. Check whether staff can preview, schedule and reverse a change without asking a developer."],
      ["Our product team","Investigate Next.js", "A React team can use the same components and data sources for a public website and a custom application. Plan a separate way for non-developers to edit the content."],
      ["Both teams","Consider a shared approach", "WordPress can manage articles while Next.js presents them alongside application data. Prove that previews, redirects and updates work across the two systems before taking on the extra maintenance."],
    ],
    rows: [
      ["Core job","A content management system with publishing tools and themes.","A React framework for building interfaces and applications."],
      ["Editing","Includes a block editor, drafts, roles and a media library.","Connect a CMS, use files or build an editing workflow."],
      ["Design","Use a theme, custom blocks or a fully bespoke theme.","Build components around your own content and application logic."],
      ["Performance","Caching, media sizes, plugins and theme design all matter.","Rendering choices, browser JavaScript and data fetching all matter."],
      ["Upkeep","Maintain hosting, core, themes, plugins and backups.","Maintain the runtime, dependencies, deployment pipeline and content tools."],
      ["Cost drivers","Theme work, hosting, licences, integrations and support.","Development, CMS access, hosting usage and specialist support."],
    ],
    ourTake: "If your team mostly publishes pages and posts, WordPress with a tight set of custom blocks is hard to beat. If the site is really a product, with logins, live data or custom tools, Next.js is the stronger foundation. Choose for the people who will change the site next year, not for whichever sounds more modern.",
    test: ["Move an event", "Change its date in one place, preview it, publish and check every listing from a fresh browser. Then restore the old date. Ask who fixes a stale page and what access they need."],
    faqs: [
      ["Can we keep WordPress and change the design?", "Yes. A new theme or a smaller set of custom blocks can solve many visual and editing issues without moving your content."],
      ["Does Next.js rank higher by default?", "No. Search engines evaluate what they can crawl and understand. Relevant content, working links, performance and technical details matter on either platform."],
      ["Can the two work together?", "Yes. WordPress can provide content through an API. A Next.js frontend then displays it. Include live previews, cache updates and failure handling when comparing that arrangement with a single platform."],
    ],
    service: ["Read the editor’s guide","/blog/wordpress-vs-nextjs"],
  },
  {
    slug: "shopify-vs-woocommerce", names: ["Shopify","WooCommerce"],
    summary: "Choose how your store will handle products, checkout, hosting, inventory, shipping and the work behind a return.",
    question: "Where does your store need the most help?",
    choices: [
      ["Running the shop","Try a hosted Shopify store", "A managed storefront and checkout can reduce the infrastructure work your team owns. Check the apps and plan features you need for inventory, shipping and returns."],
      ["Publishing and selling","Try WooCommerce on WordPress", "If staff already manage a content-heavy WordPress site, selling from the same dashboard may simplify daily work. Choose a maintenance owner for the store, hosting and extensions."],
      ["Unusual order rules","Test the hardest order first", "A split shipment, deposit or pickup across stores can change the decision. Build a small test with each platform’s supported tools and ask staff to reverse it."],
    ],
    rows: [
      ["Hosting","Shopify runs the hosted platform and core checkout.","Choose your WordPress host and arrange maintenance."],
      ["Catalogue","Manage products, collections and channels in Shopify.","Combine product pages with the WordPress content model."],
      ["Checkout","Use Shopify’s supported checkout options. Some extensions depend on your plan.","Control the checkout through supported blocks, extensions or custom development."],
      ["Payments","Check country availability, supported providers and any applicable fees.","Choose a supported gateway and account for its terms and maintenance."],
      ["Integrations","Review app subscriptions, sync frequency and platform limits.","Check plugin compatibility, data ownership and update support."],
      ["Operations","The merchant manages permissions, fulfilment, installed apps and content.","The merchant also arranges updates, backups and infrastructure support."],
    ],
    ourTake: "For retailers who want to sell rather than run servers, Shopify is the safer default. WooCommerce earns its place when content drives the sale and your team already lives in WordPress. Either way, run your hardest order through it before you commit.",
    test: ["Return half an order", "In a test store, buy two variants with a discount, return one at a different location and check inventory, refund and receipt. Ask the people who work the counter to do it themselves."],
    faqs: [
      ["Which platform costs less?", "Add up the platform or hosting, payment fees, apps or extensions, development, maintenance and the time staff spend correcting orders. Your order mix and existing systems change the answer."],
      ["Can we move an existing catalogue?", "Often, yes. Start with a sample of products, variants, images and customer records you’re permitted to move. Check account access, order history and redirects before migrating the rest."],
      ["Can we keep a separate point of sale?", "It depends on the integration. Verify which system controls stock, how adjustments sync and what happens to returns if a connection drops."],
    ],
    service: ["Explore Shopify development","/services/shopify"],
  },
  {
    slug: "custom-vs-template-websites", names: ["Custom websites","Templates"],
    summary: "Decide how much of a new website needs a custom design, and which familiar patterns can safely do the rest.",
    question: "What makes the site difficult?",
    choices: [
      ["Mostly the content","Try a template with real copy", "Load the longest title, a dense service page and your own photographs before deciding. A well-chosen theme can be enough for a straightforward site."],
      ["A customer task","Design that task from scratch", "A complicated quote, fitting or booking may need a custom flow. Test the interaction on a phone before spending time on the surrounding pages."],
      ["A mix of both","Combine a system with custom parts", "Reuse shared navigation, article layouts and forms. Spend the design effort on the pages and interactions where a familiar template makes the customer work harder."],
    ],
    rows: [
      ["Starting point","A content model and layouts shaped around your business.","Existing page layouts and components with a styling system."],
      ["Brand","Control typography, photography, interactions and the smallest states.","Work inside the theme’s choices or budget for targeted changes."],
      ["Editing","Define exactly which parts editors can rearrange.","Use the controls supplied by the theme and platform."],
      ["Accessibility","Include keyboard and assistive technology checks in design and development.","Test the theme, installed plugins and any changes with real content."],
      ["Maintenance","Keep reusable components documented and tested as the site grows.","Follow theme updates and check that customizations survive each one."],
      ["Cost drivers","Research, design, implementation, integrations and support.","Theme licences, content fitting, modifications and upgrade compatibility."],
    ],
    ourTake: "Use proven patterns for the pages that work the same everywhere, and spend custom design on the one or two tasks that win you business: the quote, the booking, the product choice. That mix gets you a distinctive site without paying bespoke rates where they don’t change the outcome.",
    test: ["Break one layout", "Try a long service name, a portrait photo, larger text and a translated button. If a routine edit repeatedly needs a developer, compare the workaround with a custom component."],
    faqs: [
      ["Can a template perform well in search?", "Yes. Check the rendered pages, important headings, internal links, load time and controls for metadata. A custom design alone doesn’t earn a ranking."],
      ["Can we customize a template later?", "Usually. Keep changes separate from vendor files where the platform allows and check how upgrades work. Heavy structural changes can justify replacing a template."],
      ["Does custom work require a custom CMS?", "No. You can pair a custom interface and content model with an established editor such as WordPress."],
    ],
    service: ["Explore web design and development","/services/web-development"],
  },
  {
    slug: "seo-vs-paid-advertising", names: ["SEO","Paid advertising"],
    summary: "Compare organic search and paid campaigns by intent, timing, measurement and the quality of the inquiries each brings.",
    question: "What do you need to learn?",
    choices: [
      ["Can people find us?","Investigate organic search first", "Look at the questions people ask, the pages search engines show and the gaps in your service information. A durable, findable page is the foundation for either channel."],
      ["Will an offer appeal?","Consider a controlled paid test", "For a specific audience and offer, a paid campaign tests a message fast with a hard spending limit. Set the audience, landing page, target action and stopping rule before the first dollar goes out."],
      ["Why aren’t they booking?","Check the destination first", "Look for the wrong service page, unavailable times or a broken form. Both channels can send people to a dead end. Confirm a completed inquiry works before buying more traffic."],
    ],
    rows: [
      ["How visitors arrive","People choose an unpaid result that the search engine shows.","Ads compete for placements based on campaign settings and platform rules."],
      ["Timing","Discovery, crawling and ranking take time and vary by search.","A campaign starts serving once it’s approved and funded."],
      ["Control","Improve content and technical signals. Search engines choose the results.","Set budgets, targeting, messages and destinations within platform limits."],
      ["Ongoing effort","Maintain strong pages, accurate listings and reliable measurement.","Manage spend, creative, targeting, landing pages and tracking."],
      ["When work pauses","Strong pages keep earning visits, though rankings shift over time.","Paid placements stop when campaigns stop. Customers may still return later."],
      ["What to compare","Cost of content and implementation per relevant outcome.","Media, management and creative costs per comparable outcome."],
    ],
    ourTake: "Paid ads rent attention; SEO builds an asset you keep. For most local service businesses, we fix the pages and the path to an inquiry first, because every ad dollar lands there too. Then paid campaigns test offers and cover the gaps while organic search builds.",
    test: ["Follow one high-value search", "Pick a service and area, then compare the organic result and the ad destination. Can a customer get to the right location and complete the same action? Compare inquiry quality and total channel costs over equivalent periods."],
    faqs: [
      ["Does paying for ads improve organic rankings?", "No. Buying ads doesn’t buy a higher organic position. But campaign tests show which messages visitors respond to, and that sharpens your service pages."],
      ["Can we use both?", "Yes, and it’s often the strongest setup. Improve the service page and run a focused campaign for a particular offer. Keep the reporting separate and stop paying for clicks on terms where customers already find you."],
      ["What if we can only count booking clicks?", "Report clicks as their own action and ask the provider whether it can confirm bookings or share aggregate totals. Never estimate completed bookings from clicks alone."],
    ],
    service: ["Explore the search review","/search-review"],
  },
  {
    slug: "ai-chatbots-vs-traditional-support", names: ["AI chatbots","Human support"],
    summary: "Decide which customer questions an AI assistant can answer and how to hand sensitive, unusual or unresolved cases to a person.",
    question: "What kind of question keeps coming up?",
    choices: [
      ["A common fact","Improve the source, then test an assistant", "For repeated questions about hours or returns, start with clear published information. If people still miss it, add an assistant that answers from that source and links back to it."],
      ["A judgement call","Give a person the decision", "A refund exception or a complaint needs context, authority and empathy. If AI helps organize the case, show the original message beside the draft and let a person approve the reply."],
      ["An unclear request","Design a handoff", "Offer a direct route to a person. With the customer’s permission, pass along the relevant question and any steps already attempted so they can continue without starting over."],
    ],
    rows: [
      ["Strength","Retrieving or summarizing answers from a defined set of materials.","Understanding unusual circumstances and taking responsibility for decisions."],
      ["Availability","Answers outside staff hours, as long as the service is up.","Depends on staffing, channels and the promised response window."],
      ["Common failure","An answer sounds plausible despite a missing or outdated source.","A long wait, an inconsistent response or a handoff without context."],
      ["Privacy","Limit the information shared with the provider and the actions a tool can take.","Restrict access to records and give staff a secure way to verify identity."],
      ["Upkeep","Maintain approved sources, test exceptions and review escalations.","Train the team, update procedures and manage coverage."],
      ["Measurement","Check correctness, repeat contacts, abandoned chats and successful transfers.","Check resolution, repeat contacts, wait time and quality of response."],
    ],
    ourTake: "Let AI handle the questions your team already answers the same way every day, and keep people on anything that needs judgement or authority. The setups we build hand the customer to a person with the full context, so nobody repeats themselves. A chatbot that can’t hand off is a liability, not a feature.",
    test: ["Ask for an exception", "Try a late return with a missing receipt. Then ask to speak to someone. Check what the assistant promised, which details reached the human queue and whether the customer had to repeat the request."],
    faqs: [
      ["Do we need a public chatbot to use AI?", "No. A staff-facing tool can find a policy, classify a question or draft a reply. A reviewer can check the result before a customer sees it."],
      ["Can an assistant handle sensitive information?", "Not by default. We start by keeping it out, then review the purpose, permissions, provider terms, security and privacy requirements with the responsible people before any sensitive data goes near the system."],
      ["How do we know the assistant helped?", "Review sample conversations for accuracy and compare resolved requests, repeat contacts and human review time. An ended chat isn’t a resolved issue."],
    ],
    service: ["Explore AI implementation","/services/ai-implementation"],
  },
];
