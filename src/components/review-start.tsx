"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { newRequestId, useStudio } from "./studio-session";
import { limits, websiteUrl } from "@/lib/contact";
import { reviewUrl } from "@/lib/site";

export function ReviewStart() {
  const input = useRef<HTMLInputElement>(null);
  const { drafts, setDrafts } = useStudio();
  const [invalid, setInvalid] = useState(false);
  const router = useRouter();
  const draft = drafts.project;

  function start(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft?.sending) return;
    const value = input.current?.value.trim() ?? "";
    const url = websiteUrl(value);
    if (!url) {
      setInvalid(true);
      input.current?.focus();
      return;
    }
    // The URL field intentionally has no name, so a native GET can never
    // forward what was typed. Only a normalized public path enters the draft.
    const project = {
      ...draft, values: { ...draft?.values, url, service: "search-review" },
      requestId: draft?.requestId ?? newRequestId(),
      source: "/", intent: "search-review", sending: false,
      reference: undefined, includeReference: undefined,
    };
    setDrafts(all => ({ ...all, project }));
    router.push(reviewUrl);
  }

  return (
    <form className="review-start" action="/contact" method="get" onSubmit={start}>
      <input type="hidden" name="service" value="search-review" />
      <label htmlFor="start-page">Which page should we look at?</label>
      <div>
        <input ref={input} id="start-page" type="text" inputMode="url" autoCapitalize="none" spellCheck="false"
          placeholder="yourbusiness.ca/services" autoComplete="off" maxLength={limits.url}
          defaultValue={draft?.values.url} aria-invalid={invalid || undefined}
          aria-describedby="start-hint" onChange={() => setInvalid(false)}/>
        <button className="action action-blue" type="submit" disabled={draft?.sending}>
          {draft?.sending ? "Sending your brief…" : "Review this page"} <ArrowRight aria-hidden="true" />
        </button>
      </div>
      <p id="start-hint" role={invalid ? "alert" : undefined}>{invalid
        ? "Enter a public website or page, like example.ca/repairs."
        : "You’ll add a few details before sending anything."}</p>
    </form>
  );
}
