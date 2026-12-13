import type { NextConfig } from "next";

// Static pages need Next's inline bootstrap. Shaders and the local mesh
// decoders use WebAssembly and blob workers, without a third-party CDN.
const productionPolicy = [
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
          ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: productionPolicy }] : []),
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
