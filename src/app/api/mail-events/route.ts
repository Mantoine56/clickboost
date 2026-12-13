import { createHmac, timingSafeEqual } from "node:crypto";
import { mailEvent, recipient } from "@/lib/mail";
import { readBody } from "@/lib/request-body";
import { isPreview } from "@/lib/deployment";

export const runtime = "nodejs";
const seen = new Set<string>();
const types = new Set(["email.delivered", "email.delivery_delayed", "email.bounced", "email.failed", "email.suppressed", "email.complained"]);

function status(code: number) {
  return new Response(null, { status: code, headers: { "Cache-Control": "no-store" } });
}

// Verify the exact signed body before parsing. Resend uses Svix v1 signatures
// and may send multiple space-separated signatures while rotating keys.
export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret || isPreview()) return status(404);
  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");
  if (!id || id.length > 160 || !timestamp || !signature || !/^\d{10}$/.test(timestamp)
    || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return status(401);
  const payload = await readBody(request, 64_000);
  if (payload.status !== 200) return status(payload.status);
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  if (key.length < 16) return status(503);
  const expected = createHmac("sha256", key).update([id, timestamp, payload.body].join(".")).digest();
  const valid = signature.split(" ").some(value => {
    if (!value.startsWith("v1,")) return false;
    const bytes = Buffer.from(value.slice(3), "base64");
    return bytes.length === expected.length && timingSafeEqual(bytes, expected);
  });
  if (!valid) return status(401);
  if (seen.has(id)) return status(204);

  let event;
  try { event = JSON.parse(payload.body); }
  catch { return status(400); }
  const data = event?.data;
  if (!types.has(event?.type) || data?.tags?.origin !== "clickboost-form" ||
    !Array.isArray(data.to) || !data.to.includes(recipient())) return status(204);

  if (seen.size >= 5000) seen.delete(seen.keys().next().value!);
  seen.add(id);
  // Never log the envelope, email ID, subject, provider explanation or body.
  mailEvent(event.type, {}, event.type !== "email.delivered");
  return status(204);
}
