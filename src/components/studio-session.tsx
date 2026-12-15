"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState,
  type Dispatch, type ReactNode, type SetStateAction } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { X } from "lucide-react";
import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { GoogleAnalytics } from "./google-analytics";
import { trackEvent } from "@/lib/analytics";
import type { ContactData } from "@/lib/contact";

export type Reference = { id: string; label: string; path: string };
export type Draft = {
  values: Partial<ContactData>;
  requestId: string;
  intent: string;
  source: string;
  reference?: Reference;
  includeReference?: boolean;
  opened?: boolean;
  sending?: boolean;
};
type Drafts = { project?: Draft; journal?: Draft };
type Outcome = "preview" | "sent" | "unconfirmed";
type Updates = Partial<Record<keyof Drafts, Outcome>>;
type Session = {
  drafts: Drafts;
  setDrafts: Dispatch<SetStateAction<Drafts>>;
  source: () => string;
  analytics: boolean;
  updates: Updates;
  report: (kind: keyof Drafts, outcome?: Outcome) => void;
};

const Context = createContext<Session | null>(null);

// Some in-house HTTP previews only expose the basic Web Crypto interface.
export function newRequestId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join("-");
}

export function useStudio() {
  const session = useContext(Context);
  if (!session) throw new Error("Studio session is missing");
  return session;
}

// A response may arrive after a visitor has followed a link. Keep a
// dismissible, non-identifying status in the shared layout in that case.
export function SubmissionUpdates() {
  const { updates, report } = useStudio();
  return (
    <div role="status" aria-live="polite">
      {(["project", "journal"] as const).map(kind => {
        const result = updates[kind];
        if (!result) return null;
        const journal = kind === "journal";
        const title = journal ? "Journal request" : "Project inquiry";
        return (
          <div className="wrap submission-update" key={kind}>
            <p><strong>{title}</strong> · {result === "preview" ? "Preview complete. No email was sent."
              : result === "sent" ? journal ? "Received. We’ll confirm your email before adding you." : "Received. We’ll reply by email."
              : <>We couldn’t confirm delivery. <Link className="text-link" href={journal ? "/blog#updates" : "/contact#brief"}
                onClick={() => report(kind)}>Return to your draft</Link></>}</p>
            <button type="button" aria-label={"Dismiss " + title.toLowerCase() + " update"} onClick={() => {
              report(kind);
              document.getElementById("main-content")?.focus({ preventScroll: true });
            }}><X aria-hidden="true" size={18}/></button>
          </div>
        );
      })}
    </div>
  );
}

// This provider lives as long as the open document. It never serializes a
// draft to the URL, browser storage, a cookie or a server component.
export function StudioSession({ paths, analytics, gaId, children }: {
  paths: string[]; analytics: boolean; gaId?: string; children: ReactNode;
}) {
  const [drafts, setDrafts] = useState<Drafts>({});
  const [updates, setUpdates] = useState<Updates>({});
  const report = useCallback((kind: keyof Drafts, result?: Outcome) => {
    setUpdates(all => all[kind] === result ? all : { ...all, [kind]: result });
  }, []);
  const pathname = usePathname();
  const referrer = useRef("");
  const previous = useRef(pathname);
  const hasDraft = Boolean(drafts.project || drafts.journal);

  useEffect(() => {
    if (!hasDraft) return;
    function confirmLeave(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", confirmLeave);
    return () => window.removeEventListener("beforeunload", confirmLeave);
  }, [hasDraft]);

  // Next preserves some shared layout scroll positions. Only reset for a
  // deliberate, unfragmented link to a different page. History restoration,
  // skip links, in-page anchors and search filters keep their own behaviour.
  const forwardPath = useRef("");
  useLayoutEffect(() => {
    const old = previous.current;
    if (old === pathname) return;
    previous.current = pathname;
    if (pathname === "/contact") referrer.current = paths.includes(old) ? old : "";
    if (forwardPath.current === pathname && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    forwardPath.current = "";
  }, [pathname, paths]);

  useEffect(() => {
    let explored = false;
    const cancel = () => { forwardPath.current = ""; };
    function visit(e: MouseEvent) {
      if (!(e.target instanceof Element) || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const link = e.target.closest("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin === location.origin && !url.hash && url.pathname !== pathname) {
        forwardPath.current = url.pathname;
      }
      if (!analytics || !paths.includes(pathname)) return;
      if (url.protocol === "mailto:") {
        track("Email intent", { page: pathname });
        trackEvent("click_email", { page_path: pathname });
      }
      if (url.protocol === "tel:") {
        track("Phone intent", { page: pathname });
        trackEvent("click_phone", { page_path: pathname });
      }
    }
    function interact(e: Event) {
      if (!analytics || explored || !paths.includes(pathname) || !pathname.startsWith("/lab/")) return;
      if (!(e.target instanceof Element) || !e.target.closest("[data-experiment]")) return;
      if (e instanceof KeyboardEvent && !["Enter", " ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      explored = true;
      track("Lab interaction", { demo: pathname });
      trackEvent("lab_interaction", { demo_path: pathname });
    }
    document.addEventListener("click", visit, true);
    document.addEventListener("pointerdown", interact, true);
    document.addEventListener("keydown", interact, true);
    window.addEventListener("popstate", cancel);
    return () => {
      document.removeEventListener("click", visit, true);
      document.removeEventListener("pointerdown", interact, true);
      document.removeEventListener("keydown", interact, true);
      window.removeEventListener("popstate", cancel);
    };
  }, [analytics, pathname, paths]);

  // A malformed URL or a 404 might contain private data. Keep only known
  // page paths, even when an external link included a query or a fragment.
  const beforeSend = useCallback((event: BeforeSendEvent) => {
    if (!URL.canParse(event.url, location.origin)) return null;
    const url = new URL(event.url, location.origin);
    if (url.origin !== location.origin || !paths.includes(url.pathname)) return null;
    return { ...event, url: location.origin + url.pathname };
  }, [paths]);

  return (
    <Context.Provider value={{ drafts, setDrafts, analytics, updates, report, source: () => referrer.current || "/contact" }}>
      {children}
      {analytics && <Analytics beforeSend={beforeSend} />}
      {analytics && gaId && <GoogleAnalytics measurementId={gaId} paths={paths} enabled={analytics} />}
    </Context.Provider>
  );
}
