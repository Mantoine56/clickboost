import { createHmac, randomUUID } from "node:crypto";
import { contact } from "./site";
import { contactEmail, type ContactData } from "./contact";
import { isPreview } from "./deployment";

export const recipient = () => process.env.CONTACT_TO_EMAIL || contact.email;

// A request token covers retries of one unchanged brief. A different submission
// or an edited brief gets a different key. Resend also enforces the key across
// workers. Locally retain only digests, expiry times and in-flight results.
const inFlight = new Map<string, Promise<boolean>>();
const accepted = new Map<string, number>();
const capacity = 5000;
const retryWindow = 24 * 60 * 60 * 1000;

export function mailEvent(event: string, fields: Record<string, string | number> = {}, failure = false) {
  if (isPreview() || !(process.env.VERCEL || process.env.CLICKBOOST_OBSERVABILITY === "1")) return;
  const log = JSON.stringify({ component: "clickboost-mail", event, ...fields });
  if (failure) console.error(log);
  else console.info(log);
}

async function send(key: string, token: string, body: string) {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + key, "Content-Type": "application/json", "Idempotency-Key": token },
      signal: AbortSignal.timeout(12_000), body,
    });
    if (response.ok) {
      const result = await response.json();
      if (typeof result?.id === "string" && result.id) return true;
    }
    mailEvent("rejected", { status: response.status }, true);
  } catch {
    mailEvent("unconfirmed", {}, true);
  }
  return false;
}

export async function submitMail(data: ContactData, requestId: unknown, source: string, reference?: string) {
  if (isPreview()) return "preview";
  const key = process.env.RESEND_API_KEY || process.env.resend_api_key;
  if (!key) {
    mailEvent("missing-configuration", {}, true);
    return "unconfigured";
  }
  const id = typeof requestId === "string" && /^[0-9a-f-]{36}$/i.test(requestId) ? requestId : randomUUID();
  const body = JSON.stringify({
    from: process.env.RESEND_FROM_EMAIL || "ClickBoost <" + contact.email + ">",
    to: [recipient()], reply_to: data.email, ...contactEmail(data, reference),
    tags: [{ name: "origin", value: "clickboost-form" }],
  });
  const token = "cb-v1-" + createHmac("sha256", key).update(id + "\n" + body).digest("hex");
  const now = Date.now();
  if ((accepted.get(token) ?? 0) > now) return "duplicate";
  const pending = inFlight.get(token);
  if (pending) return (await pending) ? "duplicate" : "failed";
  const attempt = send(key, token, body);
  inFlight.set(token, attempt);
  try {
    if (!await attempt) return "failed";
    while (accepted.size >= capacity) accepted.delete(accepted.keys().next().value!);
    accepted.set(token, now + retryWindow);
    mailEvent("accepted", { service: data.service, source });
    return "accepted";
  } finally {
    inFlight.delete(token);
  }
}
