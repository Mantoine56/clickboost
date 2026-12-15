import type { NextConfig } from "next";
import { buildContentSecurityPolicy, gaMeasurementId } from "./src/lib/analytics";
import { isPreview } from "./src/lib/deployment";

// Static pages need Next's inline bootstrap. Shaders and the local mesh
// decoders use WebAssembly and blob workers, without a third-party CDN.
// When a valid GA4 measurement ID is configured outside preview mode,
// allow only the minimal Google Analytics origins.
function productionPolicy() {
  const enableGa4 = Boolean(gaMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID)) && !isPreview();
  return buildContentSecurityPolicy(enableGa4);
}

const nextConfig: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  experimental: { cpus: 2 },
  async redirects() {
    return [
      { source: "/icon", destination: "/icon.png", permanent: true },
      { source: "/favicon.ico", destination: "/icon.png", permanent: true },
      { source: "/lab/space-tour", destination: "/lab", permanent: true },
      { source: "/lab/motion", destination: "/lab/product-viewer", permanent: true },
      { source: "/lab/booking-path", destination: "/lab/page-redesign", permanent: true },
      { source: "/work", destination: "/portfolio", permanent: true },
      { source: "/work/:project([a-z0-9-]+)", destination: "/portfolio/:project", permanent: true },
      { source: "/services/search-review", destination: "/search-review", permanent: true },
      { source: "/portfolio/high-ties-pos", destination: "/portfolio/highties-pos", permanent: true },
    ];
  },
  images: {
    formats: ["image/webp"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: productionPolicy() }] : []),
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
