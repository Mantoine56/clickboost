import { NextResponse } from "next/server";
import { isPreview } from "@/lib/deployment";

// Staging may run from exactly the same build as production. Keep the
// no-index instruction at request time, including static pages and feeds.
export function proxy() {
  const response = NextResponse.next();
  if (isPreview()) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|_vercel|.*\\.(?:png|webp|avif|jpg|mp4|glb|woff2|wasm|js|css)$).*)"],
};
