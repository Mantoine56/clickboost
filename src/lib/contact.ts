import { serviceLinks } from "./site";

export const topics = [
  { slug: "search-review", name: "Search & Conversion Review" },
  ...serviceLinks,
  { slug: "other", name: "Other / I’m not sure yet" },
];

export const limits = {
  name: 120, email: 254, service: 50, message: 4000,
  phone: 45, company: 160, budget: 100, url: 500, priority: 140, market: 120, action: 160,
};

export type Field = keyof typeof limits;
export type ContactData = Record<Field, string>;
export type Issues = Partial<ContactData>;

export function readContact(input: Record<string, unknown>) {
  const fields = {} as ContactData;
  for (const field of Object.keys(limits) as Field[]) {
    const value = input[field];
    fields[field] = typeof value === "string" ? value.trim() : "";
  }
  return fields;
}

export function websiteUrl(input: string) {
  try {
    if (/[\s\\]/.test(input) || /^(?:https?:)?\/{3,}/i.test(input)) return null;
    const url = new URL(/^https?:\/\//i.test(input) ? input : "https://" + input);
    const labels = url.hostname.split(".");
    if (url.hostname.length > 253 || labels.length < 2 ||
        labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) return null;
    if (!/^(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/.test(labels.at(-1)!) || url.username || url.password ||
        /\.(?:local|localhost|internal|home\.arpa|invalid|test)$/.test(url.hostname)) return null;
    // Never include query strings or fragments in the review email.
    const page = url.origin + url.pathname;
    return page.length <= limits.url ? page : null;
  } catch {
    return null;
  }
}

export function contactIssues(data: ContactData) {
  const issues: Issues = {};
  const review = data.service === "search-review";
  const updates = data.service === "journal";
  if (!updates && !data.name) issues.name = "Enter your name.";
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email) || data.email.includes("..")) {
    issues.email = "Enter a valid email address.";
  }
  if (!updates && !topics.some(t => t.slug === data.service)) issues.service = "Choose a service or select Other.";
  if (review) {
    if (!websiteUrl(data.url)) issues.url = "Enter a public website, such as example.ca.";
    if (!data.priority) issues.priority = "Tell us which service to look at.";
    if (!data.market) issues.market = "Enter a city, region or target market.";
    if (!data.action) issues.action = "Tell us what you’d like a visitor to do.";
  } else if (!updates && data.message.length < 10) {
    issues.message = "Please describe the project in at least 10 characters.";
  }
  for (const field of Object.keys(limits) as Field[]) {
    if (field !== "message" && data[field].split("").some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)) issues[field] = "Keep this answer on one line.";
    if (data[field].length > limits[field]) issues[field] = `Use at most ${limits[field]} characters.`;
  }
  return issues;
}

export function contactEmail(data: ContactData, reference?: string) {
  const { name, email, service, company, phone, budget, message } = data;
  if (service === "journal") {
    return { subject: "Journal updates requested", text: `${email} has requested ClickBoost journal updates by email.\nPlease confirm the address before adding it to a mailing list.` };
  }
  const review = service === "search-review";
  const topic = topics.find(t => t.slug === service)?.name;
  const brief = [
    `Name: ${name}`, `Email: ${email}`, `Service: ${topic}`,
    reference && `Reference: ${reference}`,
    phone && `Phone: ${phone}`, company && `Company: ${company}`, budget && `Budget: ${budget}`,
  ];
  if (review) brief.push(
    `Public page: ${websiteUrl(data.url)}`, `Priority service: ${data.priority}`,
    `Target market: ${data.market}`, `Desired action: ${data.action}`,
  );
  return {
    subject: (review ? "Search review request — " : "Project inquiry — ") + name,
    text: [...brief.filter(Boolean), "", message].join("\n"),
  };
}
