import { industryLinks, type ServiceSlug } from "./site";

type Industry = {
  name: string;
  slug: string;
  title: [string, string];
  summary: string;
  art: string;
  example: [string, string];
  needs: [string, string, ServiceSlug][];
  relevant?: string[];
  next: [string, string];
};

const details: Record<(typeof industryLinks)[number]["slug"], Omit<Industry,"name"|"slug">> = {
  healthcare: {
    title: ["A clearer path", "to care."], art: "phone",
    summary: "Clinic websites, local search and booking integrations that help people choose a treatment, find a practitioner and get to the right calendar.",
    example: ["Try booking as a first-time patient.", "Can you tell which location offers a service, what to bring, and how an initial visit differs from a follow-up? We check every step, including the point where a third-party scheduler takes over."],
    needs: [
      ["Treatment pages", "Explain services in plain language. Keep practitioners, locations and booking options connected as schedules change.", "wordpress"],
      ["Local discovery", "Match location pages and business listings to the services available at each clinic.", "seo"],
      ["Booking handoffs", "Carry the service choice into a scheduling system where supported. Keep medical details within the clinic’s approved intake tools.", "web-development"],
    ],
    relevant: ["elysian-wellness"], next: ["Compare two booking paths", "/lab/page-redesign?step=booking"],
  },
  legal: {
    title: ["A first call that", "starts well."], art: "stack",
    summary: "Websites, search visibility and intake tools for law firms. Help a potential client find the relevant practice area and understand how to request a consultation.",
    example: ["Think about the first form.", "A person may be unsure how to describe a legal problem. Offer a concise practice-area choice, explain when to expect a reply and make it clear what confidential information they should leave out."],
    needs: [
      ["Practice-area pages", "Describe who the firm helps, where it works and how a consultation begins. Give each lawyer an easy way to review the wording.", "web-development"],
      ["Local search", "Check that location, jurisdiction and language are clear before someone requests a call.", "seo"],
      ["Internal routing", "Route general inquiries to the appropriate team with a human review step. Keep conflict screening and legal advice with the firm.", "app-development"],
    ],
    next: ["Review a search journey", "/search-review"],
  },
  ecommerce: {
    title: ["From the shelf", "to checkout."], art: "bag",
    summary: "Online stores and retail apps that keep customers and staff working from the same product, location and order information.",
    example: ["Try buying the last one.", "A customer chooses a size online while a cashier sells the last one in store. We map how the systems reserve inventory, how staff resolve an exception and what the shopper sees."],
    needs: [
      ["Product discovery", "Make the catalogue easy to shop on a phone with filters that match real shopping decisions, detailed product pages and clear pickup options.", "shopify"],
      ["Inventory and checkout", "Connect orders, point of sale and fulfilment. Rehearse cancellations, refunds and stock changes as carefully as the successful checkout.", "app-development"],
      ["Search for collections", "Give important categories stable URLs and descriptive copy. Keep filters from generating a maze of duplicate pages.", "seo"],
    ],
    relevant: ["high-ties", "mariouomo"], next: ["Compare commerce platforms", "/compare/shopify-vs-woocommerce"],
  },
  "real-estate": {
    title: ["From a listing", "to a showing."], art: "search",
    summary: "Searchable property websites and inquiry tools for agents and brokerages, built around neighbourhoods and the details buyers need before asking for a viewing.",
    example: ["Keep the property attached.", "A buyer asks about a listing from a mobile browser. Carry the listing reference and preferred viewing time through to the right agent, even when the buyer returns to a saved property later."],
    needs: [
      ["Listing experience", "Plan filtering, map alternatives and accessible viewing requests around the data your brokerage is licensed to display.", "web-development"],
      ["Neighbourhood guides", "Connect local knowledge to current listings and clear next steps. Decide what happens to a property URL when its status changes.", "seo"],
      ["Inquiry routing", "Connect the form to the team’s CRM. Send the property reference and requested action to the right person and make duplicates visible.", "app-development"],
    ],
    next: ["Check your inquiry path", "/search-review"],
  },
};

export const industries: Industry[] = industryLinks.map(link => ({ ...link, ...details[link.slug] }));
