import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import nextConfig from "../next.config.ts";
import {
  attributionEventParams,
  buildContentSecurityPolicy,
  buildPageView,
  captureAttribution,
  gaMeasurementId,
  parseAttribution,
  readAttribution,
  resetAttribution,
  sanitizeEventParams,
  trackEvent,
} from "../src/lib/analytics.ts";

const BASELINE_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const originalWindow = globalThis.window;
const originalEnv = { ...process.env };

beforeEach(() => {
  resetAttribution();
  delete globalThis.window;
});

afterEach(() => {
  resetAttribution();
  if (originalWindow === undefined) {
    delete globalThis.window;
  } else {
    globalThis.window = originalWindow;
  }
  for (const key of ["NODE_ENV", "NEXT_PUBLIC_GA_MEASUREMENT_ID", "CLICKBOOST_PREVIEW", "VERCEL_ENV"]) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});

test("gaMeasurementId accepts valid GA4 IDs with trimmed whitespace and fails closed on invalid inputs", () => {
  assert.equal(gaMeasurementId("G-ABCDEF1234"), "G-ABCDEF1234");
  assert.equal(gaMeasurementId("  G-123456  "), "G-123456");
  assert.equal(gaMeasurementId("G-" + "A1".repeat(10)), "G-" + "A1".repeat(10));

  for (const invalid of [
    undefined,
    null,
    123456,
    "",
    "   ",
    "G-12345",
    "G-" + "A".repeat(21),
    "g-abcdef1234",
    "UA-123456-1",
    "GTM-ABCDEF1",
    "AW-123456789",
    "G-ABCDEF12';alert(1)//",
    "G-ABCDEF12<script>",
    "G-ABCDEF12&foo=bar",
    "G-ABCDEF12\nX-Injected: 1",
    "G-ABCD EF12",
  ]) {
    assert.equal(gaMeasurementId(invalid), undefined, String(invalid));
  }
});

test("buildContentSecurityPolicy stays byte-for-byte identical when disabled and adds only minimal GA4 origins when enabled", () => {
  assert.equal(buildContentSecurityPolicy(false), BASELINE_CSP);

  const gaCsp = buildContentSecurityPolicy(true);
  const directives = Object.fromEntries(
    gaCsp.split("; ").map((part) => {
      const idx = part.indexOf(" ");
      return [part.slice(0, idx), part.slice(idx + 1)];
    }),
  );

  assert.equal(directives["default-src"], "'self'");
  assert.equal(
    directives["script-src"],
    "'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com",
  );
  assert.equal(
    directives["img-src"],
    "'self' data: blob: https://www.google-analytics.com https://region1.google-analytics.com",
  );
  assert.equal(
    directives["connect-src"],
    "'self' blob: data: https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com",
  );
  assert.equal(directives["object-src"], "'none'");
  assert.equal(directives["base-uri"], "'none'");
  assert.equal(directives["form-action"], "'self'");
  assert.equal(directives["frame-ancestors"], "'none'");
  assert.doesNotMatch(gaCsp, /doubleclick|googleadservices|googlesyndication|facebook/i);
});

test("next.config.ts headers gate GA4 CSP origins on valid measurement ID and non-preview mode", async () => {
  process.env.NODE_ENV = "production";
  delete process.env.CLICKBOOST_PREVIEW;
  delete process.env.VERCEL_ENV;

  async function cspHeader() {
    const config = nextConfig.default ?? nextConfig;
    const entries = await config.headers();
    return entries[0].headers.find((h) => h.key === "Content-Security-Policy")?.value;
  }

  delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  assert.equal(await cspHeader(), BASELINE_CSP);

  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-BAD';alert(1)";
  assert.equal(await cspHeader(), BASELINE_CSP);

  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TEST123456";
  process.env.CLICKBOOST_PREVIEW = "1";
  assert.equal(await cspHeader(), BASELINE_CSP);

  delete process.env.CLICKBOOST_PREVIEW;
  process.env.VERCEL_ENV = "preview";
  assert.equal(await cspHeader(), BASELINE_CSP);

  process.env.VERCEL_ENV = "production";
  assert.equal(await cspHeader(), buildContentSecurityPolicy(true));
});

test("attribution helpers read only allowlisted marketing params in memory, strip PII and preserve across navigation", () => {
  // SSR-safe when window is undefined
  assert.deepEqual(captureAttribution(), {});
  assert.deepEqual(readAttribution(), {});

  // Only allowlisted keys are parsed; non-allowlisted or PII-bearing values are dropped
  assert.deepEqual(
    parseAttribution(
      "?utm_source=google&utm_medium=cpc&utm_campaign=ottawa_seo&utm_term=seo%20montr%C3%A9al&utm_content=hero_cta&gclid=Cj0KCQiA_test-123&email=visitor@example.com&name=Jane&service=seo",
    ),
    {
      utm_source: "google",
      utm_medium: "cpc",
      utm_campaign: "ottawa_seo",
      utm_term: "seo montréal",
      utm_content: "hero_cta",
      gclid: "Cj0KCQiA_test-123",
    },
  );

  assert.deepEqual(
    parseAttribution(
      "?utm_source=person@example.com&utm_medium=https://evil.example&utm_campaign=<script>&gclid=bad%20gclid!",
    ),
    {},
  );

  // Capture landing attribution into module memory
  const landed = captureAttribution("?utm_source=google&utm_medium=cpc&utm_campaign=ottawa_web&gclid=EAIaIQobChMI12345");
  assert.deepEqual(landed, {
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "ottawa_web",
    gclid: "EAIaIQobChMI12345",
  });

  // Navigating to a page with no marketing params preserves landing attribution
  captureAttribution("?service=search-review&from=lab-taycan");
  assert.deepEqual(readAttribution(), landed);

  // Returned object is a copy and cannot mutate module state
  const copy = readAttribution();
  copy.utm_source = "mutated";
  assert.equal(readAttribution().utm_source, "google");

  // Event params keep clean UTMs and replace raw gclid with boolean presence flag
  assert.deepEqual(attributionEventParams(), {
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "ottawa_web",
    has_gclid: true,
  });

  // A subsequent campaign landing replaces stale values cleanly
  captureAttribution("?utm_source=linkedin&utm_medium=paid_social");
  assert.deepEqual(readAttribution(), {
    utm_source: "linkedin",
    utm_medium: "paid_social",
  });
  assert.deepEqual(attributionEventParams(), {
    utm_source: "linkedin",
    utm_medium: "paid_social",
  });
});

test("buildPageView rejects 404/unknown paths and strips non-allowlisted query params and fragments", () => {
  const paths = ["/", "/contact", "/ottawa/seo", "/lab/taycan"];

  assert.equal(buildPageView("https://clickboost.ca", "/unknown-404", "?utm_source=google", paths, "Not found"), null);
  assert.equal(buildPageView("javascript:alert(1)", "/", "", paths, "Home"), null);

  assert.deepEqual(
    buildPageView(
      "https://clickboost.ca",
      "/ottawa/seo",
      "?utm_source=google&utm_medium=cpc&gclid=Cj0KCQiA123456&email=secret@example.com&service=seo",
      paths,
      "Ottawa SEO | ClickBoost",
    ),
    {
      page_path: "/ottawa/seo",
      page_location: "https://clickboost.ca/ottawa/seo?utm_source=google&utm_medium=cpc&gclid=Cj0KCQiA123456",
      page_title: "Ottawa SEO | ClickBoost",
    },
  );

  assert.deepEqual(
    buildPageView("https://clickboost.ca", "/contact", "?service=search-review&private=secret", paths, "Contact | ClickBoost"),
    {
      page_path: "/contact",
      page_location: "https://clickboost.ca/contact",
      page_title: "Contact | ClickBoost",
    },
  );
});

test("trackEvent no-ops without gtag and strips PII keys, emails, and arbitrary URLs before forwarding", () => {
  // No-op in SSR / when gtag is missing
  assert.equal(trackEvent("click_email", { page_path: "/contact" }), false);

  const gtag = mock.fn();
  globalThis.window = { gtag };

  // Invalid event names are ignored
  assert.equal(trackEvent("Invalid Event!"), false);
  assert.equal(gtag.mock.callCount(), 0);

  // Sanitized conversion event with PII defense-in-depth
  const sent = trackEvent("generate_lead", {
    service: "search-review",
    source_page: "/ottawa/seo",
    form_kind: "project",
    utm_source: "google",
    has_gclid: true,
    name: "Sample Visitor",
    email: "visitor@example.invalid",
    phone: "613-555-0100",
    url: "https://client.example.ca/private",
    message: "Sensitive brief text",
    custom_email_leak: "leak@example.com",
    custom_url_leak: "https://submitted.example.ca",
    bad_number: Number.NaN,
  });

  assert.equal(sent, true);
  assert.equal(gtag.mock.callCount(), 1);
  assert.deepEqual(gtag.mock.calls[0].arguments, [
    "event",
    "generate_lead",
    {
      service: "search-review",
      source_page: "/ottawa/seo",
      form_kind: "project",
      utm_source: "google",
      has_gclid: true,
    },
  ]);

  // sanitizeEventParams preserves valid page_location while rejecting query-bearing paths
  assert.deepEqual(
    sanitizeEventParams({
      page_path: "/contact?leak=1",
      demo_path: "/lab/taycan",
      page_location: "https://clickboost.ca/ottawa/seo?utm_source=google",
    }),
    {
      demo_path: "/lab/taycan",
      page_location: "https://clickboost.ca/ottawa/seo?utm_source=google",
    },
  );

  // Throwing gtag is swallowed safely
  globalThis.window = {
    gtag() {
      throw new Error("blocked");
    },
  };
  assert.equal(trackEvent("click_phone", { page_path: "/contact" }), false);
});
