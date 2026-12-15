declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{6,20}$/;
const EVENT_OR_PARAM_NAME_PATTERN = /^[a-z][a-z0-9_]{0,39}$/;
const GCLID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;
const UTM_VALUE_PATTERN = /^[\p{L}\p{N} _./+,-]{1,100}$/u;

const BLOCKED_PARAM_KEYS = new Set([
  "action",
  "address",
  "budget",
  "company",
  "email",
  "email_address",
  "first_name",
  "full_name",
  "ip",
  "ip_address",
  "last_name",
  "market",
  "message",
  "name",
  "phone",
  "phone_number",
  "postal_code",
  "priority",
  "street",
  "tel",
  "url",
  "user_id",
  "website",
]);

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Partial<Record<AttributionKey, string>>;
export type AnalyticsParamValue = string | number | boolean;
export type AnalyticsParams = Record<string, AnalyticsParamValue | undefined>;

let attributionState: Attribution = {};

export function gaMeasurementId(raw?: string): string | undefined {
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return GA_MEASUREMENT_ID_PATTERN.test(trimmed) ? trimmed : undefined;
}

export function buildContentSecurityPolicy(enableGa4: boolean): string {
  const scriptSrc = enableGa4
    ? "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com"
    : "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'";
  const imgSrc = enableGa4
    ? "img-src 'self' data: blob: https://www.google-analytics.com https://region1.google-analytics.com"
    : "img-src 'self' data: blob:";
  const connectSrc = enableGa4
    ? "connect-src 'self' blob: data: https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com"
    : "connect-src 'self' blob: data:";

  return [
    "default-src 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline'",
    imgSrc,
    "font-src 'self' data:",
    "media-src 'self' blob:",
    connectSrc,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

function sanitizeAttributionValue(key: AttributionKey, raw: string | null): string | undefined {
  if (typeof raw !== "string") return undefined;
  const normalized = raw.replace(/[\u0000-\u001f\u007f]/g, "").trim().replace(/\s+/g, " ");
  if (!normalized || normalized.includes("@") || normalized.includes("://")) return undefined;
  if (key === "gclid") {
    return GCLID_PATTERN.test(normalized) ? normalized : undefined;
  }
  return UTM_VALUE_PATTERN.test(normalized) ? normalized : undefined;
}

export function parseAttribution(search?: string | URLSearchParams): Attribution {
  if (search === undefined) return {};
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const captured: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const clean = sanitizeAttributionValue(key, params.get(key));
    if (clean) captured[key] = clean;
  }
  return captured;
}

// Keep marketing attribution strictly in module memory for the open tab.
// Never persist attribution to localStorage, sessionStorage, cookies or history state.
export function captureAttribution(search?: string | URLSearchParams): Attribution {
  const input = search !== undefined
    ? search
    : typeof window !== "undefined"
      ? window.location.search
      : undefined;
  if (input === undefined) return { ...attributionState };
  const next = parseAttribution(input);
  if (Object.keys(next).length > 0) {
    attributionState = next;
  }
  return { ...attributionState };
}

export function readAttribution(): Attribution {
  return { ...attributionState };
}

export function resetAttribution(): void {
  attributionState = {};
}

export function attributionEventParams(
  attribution: Attribution = readAttribution(),
): Record<string, string | boolean> {
  const result: Record<string, string | boolean> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = sanitizeAttributionValue(key, attribution[key] ?? null);
    if (!value) continue;
    if (key === "gclid") {
      result.has_gclid = true;
    } else {
      result[key] = value;
    }
  }
  return result;
}

function sanitizePageLocation(raw: string): string | undefined {
  const trimmed = raw.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!trimmed || trimmed.length > 1000 || trimmed.includes("@")) return undefined;
  if (!URL.canParse(trimmed)) return undefined;
  const parsed = new URL(trimmed);
  if (!["https:", "http:"].includes(parsed.protocol)) return undefined;
  if (parsed.username || parsed.password || parsed.hash) return undefined;
  return parsed.href;
}

function sanitizePathParam(raw: string): string | undefined {
  const trimmed = raw.replace(/[\u0000-\u001f\u007f]/g, "").trim();
  if (!trimmed || trimmed.length > 100 || !trimmed.startsWith("/")) return undefined;
  if (/[\s?#\\@]/.test(trimmed)) return undefined;
  return trimmed;
}

export function buildPageView(
  origin: string,
  pathname: string,
  search: string,
  paths: readonly string[],
  title?: string,
): { page_path: string; page_location: string; page_title?: string } | null {
  if (!paths.includes(pathname)) return null;
  if (!URL.canParse(origin)) return null;
  const base = new URL(origin);
  if (!["https:", "http:"].includes(base.protocol) || base.username || base.password) return null;

  const cleanParams = new URLSearchParams();
  const attribution = parseAttribution(search);
  for (const key of ATTRIBUTION_KEYS) {
    const value = attribution[key];
    if (value) cleanParams.set(key, value);
  }
  const query = cleanParams.toString();
  const pageLocation = sanitizePageLocation(base.origin + pathname + (query ? "?" + query : ""));
  if (!pageLocation) return null;

  const cleanTitle = typeof title === "string"
    ? title.replace(/[\u0000-\u001f\u007f]/g, "").trim().replace(/\s+/g, " ").slice(0, 300)
    : "";

  return {
    page_path: pathname,
    page_location: pageLocation,
    ...(cleanTitle && !cleanTitle.includes("@") ? { page_title: cleanTitle } : {}),
  };
}

export function sanitizeEventParams(
  params?: AnalyticsParams,
): Record<string, AnalyticsParamValue> {
  if (!params) return {};
  const clean: Record<string, AnalyticsParamValue> = {};
  for (const [key, value] of Object.entries(params)) {
    if (!EVENT_OR_PARAM_NAME_PATTERN.test(key) || BLOCKED_PARAM_KEYS.has(key)) continue;
    if (typeof value === "boolean") {
      clean[key] = value;
      continue;
    }
    if (typeof value === "number") {
      if (Number.isFinite(value)) clean[key] = value;
      continue;
    }
    if (typeof value !== "string") continue;

    if (key === "page_location") {
      const location = sanitizePageLocation(value);
      if (location) clean[key] = location;
      continue;
    }
    if (key === "page_path" || key === "source_page" || key === "demo_path") {
      const path = sanitizePathParam(value);
      if (path) clean[key] = path;
      continue;
    }

    const normalized = value.replace(/[\u0000-\u001f\u007f]/g, "").trim().replace(/\s+/g, " ");
    if (!normalized || normalized.includes("@") || normalized.includes("://")) continue;
    const limit = key === "page_title" ? 300 : 100;
    clean[key] = normalized.slice(0, limit);
  }
  return clean;
}

export function trackEvent(
  name: string,
  params?: AnalyticsParams,
): boolean {
  if (!EVENT_OR_PARAM_NAME_PATTERN.test(name)) return false;
  if (typeof window === "undefined" || typeof window.gtag !== "function") return false;
  const sanitized = sanitizeEventParams(params);
  try {
    if (Object.keys(sanitized).length > 0) {
      window.gtag("event", name, sanitized);
    } else {
      window.gtag("event", name);
    }
    return true;
  } catch {
    return false;
  }
}
