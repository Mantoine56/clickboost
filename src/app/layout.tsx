import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { StudioSession, SubmissionUpdates } from "@/components/studio-session";
import { gaMeasurementId } from "@/lib/analytics";
import { publicPaths } from "@/lib/paths";
import { isPreview } from "@/lib/deployment";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { JsonLd } from "@/components/json-ld";
import { businessSchema } from "@/lib/structured-data";
import { origin } from "@/lib/site";
import "./globals.css";

const sans = localFont({ src: "./fonts/sans.woff2", weight: "100 1000", variable: "--sans", display: "swap" });
const italic = localFont({ src: "./fonts/italic.woff2", weight: "450", style: "italic", variable: "--italic", display: "swap", adjustFontFallback: "Times New Roman" });
const note = localFont({ src: "./fonts/note.woff2", weight: "515", variable: "--note", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "ClickBoost | Ottawa Web Design, SEO, Apps & AI",
  description: "Independent digital studio in Ottawa. We design websites, build apps, improve search visibility and put AI to work for Canadian and US businesses.",
  authors: [{ name: "ClickBoost" }],
  creator: "ClickBoost",
};

export const viewport: Viewport = { themeColor: "#faf9f6" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const analytics = Boolean(process.env.VERCEL) && !isPreview();
  const gaId = analytics ? gaMeasurementId(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID) : undefined;
  return (
    <html lang="en-CA" data-scroll-behavior="smooth" className={`${sans.variable} ${italic.variable} ${note.variable}`}>
      <body id="top">
        <JsonLd data={businessSchema} />
        <StudioSession paths={publicPaths} analytics={analytics} gaId={gaId}>
          <Header />
          <main id="main-content" tabIndex={-1}><SubmissionUpdates/>{children}</main>
          <Footer />
        </StudioSession>
      </body>
    </html>
  );
}
