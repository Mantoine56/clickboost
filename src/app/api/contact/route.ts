import { createHash } from "node:crypto";
import { contactIssues, readContact, type Issues } from "@/lib/contact";
import { submitMail } from "@/lib/mail";
import { briefReference, publicSource } from "@/lib/paths";
import { issueReceipt, receiptPage } from "@/lib/receipt";
import { readBody } from "@/lib/request-body";
import { isPreview } from "@/lib/deployment";

export const runtime = "nodejs";

const submissions = new Map<string, { count: number; until: number }>();
const limit = 5;
const windowMs = 60_000;

function limited(request: Request) {
  const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const hash = createHash("sha256").update(ip).digest("hex");
  const now = Date.now();
  const entry = submissions.get(hash);
  if (entry && entry.until > now) return ++entry.count > limit;
  // Per-instance backstop. The trusted ingress must replace client IP headers.
  if (submissions.size >= 5000) {
    for (const [key, value] of submissions) if (value.until <= now) submissions.delete(key);
    if (submissions.size >= 5000) return true;
  }
  submissions.set(hash, { count: 1, until: now + windowMs });
  return false;
}

export function GET(request: Request) {
  return receiptPage(request);
}

export async function POST(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const native = type === "application/x-www-form-urlencoded";
  const preview = isPreview();
  let destination = "/contact";
  function respond(status: number, message: string, errors?: Issues, outcome?: string) {
    const headers = { "Cache-Control": "no-store", ...(status === 429 ? { "Retry-After": "60" } : {}) };
    if (native) {
      const url = new URL(destination, request.url);
      url.searchParams.set("status", "failed");
      return new Response(null, { status: 303, headers: { ...headers, Location: url.pathname + url.search + url.hash } });
    }
    return Response.json({ message, errors, preview, outcome }, { status, headers });
  }

  if (type !== "application/json" && !native) return respond(415, "Unsupported form format.");
  if (request.headers.get("sec-fetch-site") === "cross-site") return respond(403, "Please use the form on our website.");
  if (limited(request)) return respond(429, "Too many attempts. Please wait a minute and try again.");

  const parsed = await readBody(request, 48_000);
  if (parsed.status === 413) return respond(413, "Please shorten your message.");
  if (parsed.status !== 200) return respond(400, "Incomplete form.");
  let input: Record<string, unknown>;
  try {
    input = native ? Object.fromEntries(new URLSearchParams(parsed.body)) : JSON.parse(parsed.body);
    if (!input || typeof input !== "object" || Array.isArray(input)) return respond(400, "Incomplete form.");
  } catch {
    return respond(400, "We couldn’t read this form. Please try again.");
  }

  const data = readContact(input);
  const review = data.service === "search-review";
  const journal = data.service === "journal";
  if (review) destination += "?service=search-review";
  if (journal) destination = "/blog?updates=1#updates";
  // Keep the legacy honeypot separate from the legitimate public URL field.
  if (input.website) return respond(200, "Please check your answers.", undefined, "ignored");
  const errors = contactIssues(data);
  if (Object.keys(errors).length) return respond(400, "Check the highlighted fields.", errors);

  const reference = journal ? undefined : briefReference(input.reference);
  const source = journal ? "/blog" : publicSource(input.source) ?? reference?.path ?? "/contact";
  const result = preview ? "preview" : await submitMail(data, input.requestId, source, reference?.label);
  const unavailable = "We couldn’t send your request. Please try again or email us directly.";
  if (result === "unconfigured") return respond(503, unavailable);
  if (result === "failed") return respond(502, unavailable);
  if (native) return issueReceipt(request, preview ? "preview" : journal ? "journal" : review ? "review" : "project");
  return respond(200, preview ? "Preview only. No email was sent." : "Thanks. We’ve received your request.", undefined, result);
}
