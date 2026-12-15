"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { buildPageView, captureAttribution, gaMeasurementId, trackEvent } from "@/lib/analytics";

export function GoogleAnalytics({
  measurementId,
  paths,
  enabled = true,
}: {
  measurementId?: string;
  paths: string[];
  enabled?: boolean;
}) {
  const validId = enabled ? gaMeasurementId(measurementId) : undefined;
  const pathname = usePathname();
  const configuredId = useRef<string | null>(null);
  const lastTracked = useRef<string | null>(null);

  useEffect(() => {
    if (!validId) return;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        // gtag.js requires the native Arguments object rather than a rest array.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }
    if (configuredId.current !== validId) {
      configuredId.current = validId;
      window.gtag("js", new Date());
      window.gtag("config", validId, {
        send_page_view: false,
        anonymize_ip: true,
      });
    }
  }, [validId]);

  useEffect(() => {
    if (!validId) return;
    const search = window.location.search;
    captureAttribution(search);
    const payload = buildPageView(window.location.origin, pathname, search, paths, document.title);
    if (!payload) {
      lastTracked.current = null;
      return;
    }
    if (lastTracked.current === payload.page_location) return;
    lastTracked.current = payload.page_location;
    trackEvent("page_view", payload);
  }, [validId, pathname, paths]);

  if (!validId) return null;

  return (
    <Script
      id="google-analytics-gtag"
      src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(validId)}`}
      strategy="afterInteractive"
    />
  );
}
