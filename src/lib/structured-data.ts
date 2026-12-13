import { contact, origin, serviceLinks } from "./site";

export const siteUpdated = "2026-12-13";

const areaServed = [
  ...["Ottawa", "Toronto", "Montreal", "Vancouver", "Calgary"].map(name => ({ "@type": "City", name })),
  ...["Canada", "United States"].map(name => ({ "@type": "Country", name })),
];
const knowsAbout = [
  "Web design", "Web development", "Next.js", "Technical SEO", "Local SEO",
  "Conversion rate optimization", "Shopify development", "WordPress development",
  "Web and mobile app development", "AI workflow implementation",
  "Bilingual English-French business software", "Interactive 3D web configurators",
];
const provider = { "@id": origin + "/#organization" };
const publisher = {
  ...provider, "@type": "Organization", name: "ClickBoost", url: origin,
  slogan: "Make every click count.",
  logo: { "@type": "ImageObject", url: origin + "/logo.png", width: 512, height: 512 },
};

export const businessSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      ...publisher, foundingDate: "2020", areaServed, knowsAbout, knowsLanguage: ["en-CA", "fr-CA"],
      contactPoint: {
        "@type": "ContactPoint", contactType: "sales", email: contact.email,
        telephone: contact.tel, availableLanguage: ["English", "French"],
      },
    },
    {
      "@type": "ProfessionalService", "@id": origin + "/#studio", parentOrganization: provider,
      name: "ClickBoost", url: origin, email: contact.email, telephone: contact.tel,
      image: origin + "/opengraph-image", areaServed, knowsAbout, knowsLanguage: ["en-CA", "fr-CA"],
      address: { "@type": "PostalAddress", addressLocality: "Ottawa", addressRegion: "ON", addressCountry: "CA" },
      geo: { "@type": "GeoCoordinates", latitude: 45.4215, longitude: -75.6972 },
      description: "Independent Ottawa digital studio specializing in websites, technical and local SEO, Shopify and WordPress, custom apps, and practical AI workflows for Canadian and US businesses.",
      hasOfferCatalog: {
        "@type": "OfferCatalog", name: "Digital services",
        itemListElement: [...serviceLinks.map(({ slug, name }) => ({ path: "/services/" + slug, name })),
          { path: "/search-review", name: "Search & Conversion Review" }].map(({ name, path }) => ({
            "@type": "Offer", itemOffered: { "@type": "Service", name, url: origin + path },
          })),
      },
    },
    { "@type": "WebSite", name: "ClickBoost", url: origin, publisher: provider, inLanguage: "en-CA" },
  ],
};

export function serviceSchema(name: string, description: string, path: string, city?: string, audience?: string) {
  return {
    "@context": "https://schema.org", "@type": "Service", name, serviceType: name, description, provider,
    url: origin + path, inLanguage: "en-CA",
    areaServed: city ? { "@type": "City", name: city } : areaServed,
    ...(audience ? { audience: { "@type": "BusinessAudience", audienceType: audience } } : {}),
  };
}

export function itemListSchema(
  name: string,
  path: string,
  items: readonly { name: string; path: string; description?: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: origin + path,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: origin + item.path,
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function faqSchema(questions: readonly (readonly [string, string])[]) {
  return {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: questions.map(([name, text]) => ({
      "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text },
    })),
  };
}

export function postSchema(post: { title: string; excerpt: string; slug: string; publishDate: string; topic?: string }) {
  const url = origin + "/blog/" + post.slug;
  return {
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: post.title, description: post.excerpt, author: publisher, publisher,
    datePublished: post.publishDate, dateModified: post.publishDate, inLanguage: "en-CA",
    ...(post.topic ? { articleSection: post.topic } : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": url }, image: url + "/opengraph-image",
  };
}

export function breadcrumbSchema(items: [string, string][]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"], ...items].map(([name, path], i) => ({
      "@type": "ListItem", position: i + 1, name, item: origin + path,
    })),
  };
}
