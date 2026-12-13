import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

// A short, signed, non-identifying flash cookie for the HTML-only POST.
// Never use a URL, client flag or the presence of a cookie alone as proof.
type Receipt = "project" | "review" | "journal" | "preview";
const lifetime = 90;
const localKey = randomBytes(32);
const cookie = "cb-receipt";
const consumed = new Map<string, number>();

function signature(payload: string) {
  const key = process.env.RESEND_API_KEY || process.env.resend_api_key || localKey;
  return createHmac("sha256", key).update("cb-receipt-v1:" + payload).digest("base64url");
}

function setCookie(request: Request, value: string) {
  const secure = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  return cookie + "=" + value + "; Path=/api/contact; Max-Age=" + (value ? lifetime : 0)
    + "; HttpOnly; SameSite=Lax" + (secure ? "; Secure" : "");
}

export function issueReceipt(request: Request, type: Receipt) {
  const payload = [type, Date.now() + lifetime * 1000, randomBytes(16).toString("hex")].join(".");
  return new Response(null, { status: 303, headers: {
    Location: "/api/contact", "Cache-Control": "no-store",
    "Set-Cookie": setCookie(request, payload + "." + signature(payload)),
  } });
}

function consume(request: Request) {
  const value = request.headers.get("cookie")?.split(/;\s*/).find(pair => pair.startsWith(cookie + "="));
  const parts = value?.slice(cookie.length + 1).split(".");
  if (!parts || parts.length !== 4) return;
  const [type, expiry, nonce, sig] = parts;
  const now = Date.now();
  const expected = signature([type, expiry, nonce].join("."));
  if (!Number.isFinite(+expiry) || +expiry < now || !/^[a-zA-Z0-9_-]{43}$/.test(sig)
    || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) || consumed.has(nonce)) return;
  if (consumed.size >= 5000) {
    for (const [key, until] of consumed) if (until < now) consumed.delete(key);
    if (consumed.size >= 5000) return;
  }
  consumed.set(nonce, +expiry);
  return type;
}

export function receiptPage(request: Request) {
  const type = consume(request);
  const headers = {
    "Set-Cookie": setCookie(request, ""), "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer",
  };
  if (!type) return new Response(null, { status: 303, headers: { ...headers, Location: "/contact" } });
  const preview = type === "preview";
  const journal = type === "journal";
  const heading = preview ? "Preview complete." : journal ? "Request received." : "Thanks for getting in touch.";
  const text = preview ? "Your answers passed validation. No email was sent."
    : journal ? "We’ll confirm your email before adding you to the journal list."
    : "We’ll read your brief and reply by email to discuss the next step.";
  const back = journal ? "/blog#updates" : type === "review" ? "/search-review" : "/contact";
  // The response contains fixed copy only. No client script, submitted data or tracking.
  const html = `<!doctype html><html lang="en-CA"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${heading} | ClickBoost</title><style>
    *{box-sizing:border-box}body{margin:0;padding:7vw;background:#faf9f6;color:#151516;font:1.2rem/1.5 system-ui,sans-serif}
    main{max-width:36rem;margin:6vh auto}a{color:#1836db;text-underline-offset:.2em}img{width:8rem}
    h1{font-size:clamp(2.1rem,6vw,4.4rem);line-height:1;letter-spacing:-.055em}nav{display:flex;flex-wrap:wrap;gap:1.5rem}
    </style></head><body><main class="form-success"><img src="/studio/delivered.webp" alt=""><h1>${heading}</h1>
    <p>${text}</p><nav><a href="/">ClickBoost home</a><a href="${back}">${journal ? "Journal" : type === "review" ? "Search review" : "Contact the studio"}</a></nav>
    </main></body></html>`;
  return new Response(html, { headers: {
    ...headers, "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  } });
}
