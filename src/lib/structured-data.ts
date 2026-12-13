import { contact, origin, serviceLinks } from "./site";

const areaServed = ["Canada", "United States"].map(name => ({ "@type": "Country", name }));
const provider = { "@id": origin + "/#organization" };
const publisher = {
  ...provider, "@type": "Organization", name: "ClickBoost", url: origin,
  logo: { "@type": "ImageObject", url: origin + "/logo.png", width: 512, height: 512 },
};

export const businessSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      ...publisher, foundingDate: "2020", areaServed,
      contactPoint: {
        "@type": "ContactPoint", contactType: "sales", email: contact.email,
        telephone: contact.tel, availableLanguage: ["English", "French"],
      },
    },
    {
      "@type": "ProfessionalService", "@id": origin + "/#studio", parentOrganization: provider,
      name: "ClickBoost", url: origin, email: contact.email, telephone: contact.tel,
      image: origin + "/opengraph-image", areaServed,
      address: { "@type": "PostalAddress", addressLocality: "Ottawa", addressRegion: "ON", addressCountry: "CA" },
      description: "Ottawa digital studio specializing in websites, SEO, app development and AI implementation.",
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

export function serviceSchema(name: string, description: string, path: string, city?: string) {
  return {
    "@context": "https://schema.org", "@type": "Service", name, description, provider,
    url: origin + path, areaServed: city ? { "@type": "City", name: city } : areaServed,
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

export function postSchema(post: { title: string; excerpt: string; slug: string; publishDate: string }) {
  const url = origin + "/blog/" + post.slug;
  return {
    "@context": "https://schema.org", "@type": "BlogPosting",
    headline: post.title, description: post.excerpt, author: publisher, publisher,
    datePublished: post.publishDate, dateModified: "2026-12-12",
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
