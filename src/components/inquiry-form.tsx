"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef, useEffect } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { track } from "@vercel/analytics";
import { attributionEventParams, readAttribution, trackEvent } from "@/lib/analytics";
import { contact } from "@/lib/site";
import { topics, readContact, contactIssues, type Field, type Issues, limits, websiteUrl } from "@/lib/contact";
import { newRequestId, useStudio, type Draft, type Reference } from "./studio-session";

export function InquiryForm({ initialService, requestId, reference, failed = false, preview }: {
  initialService: string; requestId: string; reference?: Reference; failed?: boolean; preview: boolean;
}) {
  const { drafts, setDrafts, source, analytics, report } = useStudio();
  const journal = initialService === "journal";
  const kind = journal ? "journal" : "project";
  const draft = drafts[kind];
  const topic = draft?.values.service ?? initialService;
  const context = draft ? draft.reference : reference;
  const intent = reference?.id ?? initialService;
  const suggested = reference?.label ?? topics.find(item => item.slug === initialService)?.name;
  const suggestSwitch = !journal && draft && suggested && draft.intent !== intent
    && (topic !== initialService || reference?.id !== context?.id);
  const review = topic === "search-review";
  const [id, setId] = useState(requestId);
  const [errors, setErrors] = useState<Issues>({});
  const sending = Boolean(draft?.sending);
  const [expanded, setExpanded] = useState(false);
  const [sent, setSent] = useState<"preview" | "sent" | null>(null);
  const [failure, setFailure] = useState(failed ? "We couldn’t send that request. Please check your answers and try again." : "");
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const focusIssue = useRef(false);

  useEffect(() => {
    if (sent) confirmation.current?.focus();
    // Native constraints remain active until the richer field errors are ready.
    if (form.current) form.current.noValidate = true;
  }, [sent]);

  // The provider may report field errors while the form is still disabled.
  // Wait until React has committed the messages and unlocked the controls.
  useEffect(() => {
    if (!focusIssue.current || sending) return;
    focusIssue.current = false;
    const field = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    const section = field?.closest("details");
    if (section) section.open = true;
    field?.focus();
  }, [errors, sending]);

  function current(): Draft {
    return draft ?? {
      values: { service: initialService }, requestId: id, reference, intent, opened: expanded,
      source: journal ? "/blog" : reference?.path ?? source(),
    };
  }

  function edit(changes: Partial<Draft>) {
    const entry = { ...current(), ...changes };
    setDrafts(all => ({ ...all, [kind]: entry }));
  }

  function change(field: Field, value: string) {
    edit({ values: { ...current().values, [field]: value } });
    if (errors[field]) setErrors(all => ({ ...all, [field]: undefined }));
    if (field === "service") {
      setErrors({});
      setFailure("");
    }
    setConfirmDiscard(false);
  }

  function clear() {
    report(kind);
    const token = current().requestId;
    setDrafts(all => all[kind]?.requestId === token ? { ...all, [kind]: undefined } : all);
    setConfirmDiscard(false);
    setExpanded(false);
    setId(newRequestId());
    setErrors({});
    setFailure("");
  }

  function chooseContext(useNew: boolean) {
    if (useNew) {
      edit({ intent, values: { ...current().values, service: initialService || topic },
        reference, includeReference: true, source: reference?.path ?? source() });
      setErrors({});
      setFailure("");
    } else {
      edit({ intent });
    }
    setConfirmDiscard(false);
    form.current?.querySelector("select")?.focus();
  }

  function showErrors(issues: Issues) {
    focusIssue.current = Object.keys(issues).length > 0;
    setErrors(issues);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || sending) return;
    const submitted = event.currentTarget;
    const input = Object.fromEntries(new FormData(submitted));
    const fields = readContact(input);
    const issues = contactIssues(fields);
    setFailure("");
    showErrors(issues);
    if (Object.keys(issues).length) return;
    if (review) input.url = websiteUrl(fields.url)!;
    const entry = { ...current(), sending: true };
    pending.current = true;
    report(kind);
    let outcome: "unconfirmed" | "sent" | "preview" = "unconfirmed";
    setDrafts(all => ({ ...all, [kind]: entry }));
    try {
      const response = await fetch("/api/contact", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...input, source: entry.source }), signal: AbortSignal.timeout(18000),
      });
      const data = await response.json();
      if (!response.ok || !["accepted", "duplicate", "preview"].includes(data.outcome)) {
        if (data.errors) showErrors(data.errors);
        else setFailure(data.message || "We couldn’t send your request. Please try again.");
        return;
      }
      setDrafts(all => all[kind] === entry ? { ...all, [kind]: undefined } : all);
      setId(newRequestId());
      setExpanded(false);
      setConfirmDiscard(false);
      outcome = preview || data.outcome === "preview" ? "preview" : "sent";
      setSent(outcome);
      if (analytics && !preview && data.outcome === "accepted") {
        track(journal ? "Journal request accepted" : "Inquiry accepted", {
          service: topic, source: entry.source,
        });
        trackEvent("generate_lead", {
          service: topic,
          source_page: entry.source,
          form_kind: kind,
          ...attributionEventParams(readAttribution()),
        });
      }
    } catch {
      setFailure("We couldn’t confirm delivery. You can retry with the same answers or email us directly.");
    } finally {
      pending.current = false;
      if (form.current !== submitted || !submitted.isConnected) report(kind, outcome);
      setDrafts(all => all[kind] === entry ? { ...all, [kind]: { ...entry, sending: false } } : all);
    }
  }

  if (sent) return (
    <div ref={confirmation} className="form-success" role="status" tabIndex={-1}>
      <Image alt="" src="/studio/delivered.webp" width={100} height={100} unoptimized />
      <h2>{sent === "preview" ? "Preview complete." : journal ? "Request received." : "Thanks for getting in touch."}</h2>
      <p>{sent === "preview" ? "Your answers passed validation. No email was sent." : journal ? "We’ll confirm your email before adding you to the journal list." : "We’ll read your brief and reply by email to discuss the next step."}</p>
      <button type="button" className="text-link" onClick={() => {
        setSent(null);
        requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(journal ? "#email" : "#service")?.focus());
      }}>
        {journal ? "Use a different address" : "Send another message"}
      </button>
    </div>
  );

  function fieldProps(name: Field) {
    return {
      name, id: name, maxLength: limits[name], value: draft?.values[name] ?? "",
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change(name, event.target.value),
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? "error-" + name : undefined,
    };
  }

  function field(name: Field, label: string, required = true, autoComplete = "off", placeholder = "") {
    return (
      <div className={"field field-" + name}>
        <label htmlFor={name}>{label} {!required && <span>(optional)</span>}</label>
        <input {...fieldProps(name)} type={name === "email" ? "email" : name === "phone" ? "tel" : "text"}
          inputMode={name === "url" ? "url" : undefined} autoCapitalize={name === "url" || name === "email" ? "none" : undefined}
          autoComplete={autoComplete} required={required} placeholder={placeholder}
          spellCheck={name === "url" || name === "email" ? false : undefined}/>
        {errors[name] && <p className="field-issue" id={"error-" + name}>{errors[name]}</p>}
      </div>
    );
  }

  return (
    <form id={journal ? undefined : "brief"} className={journal ? "journal-form" : "inquiry"} ref={form}
      action="/api/contact" method="post" onSubmit={submit}>
      {preview && <p className="form-preview">Private preview · Try the form with sample details. No email will be sent.</p>}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden aria-hidden="true" />
      <input type="hidden" name="requestId" value={draft?.requestId ?? id} />
      <fieldset disabled={sending}>
        {journal ? (
          <>
            <input type="hidden" name="service" value="journal" />
            {field("email", "Email address", true, "email", "you@example.ca…")}
          </>
        ) : (
          <>
            <noscript>
              <p className="form-note">Switch to the <a className="text-link" href={review ? "/contact" : "/contact?service=search-review"}>
                {review ? "general project form" : "search review form"}
              </a> before entering your details.</p>
            </noscript>
            {suggestSwitch && <div className="switch-brief">
              <p>You have a draft. Switch it to <strong>{suggested}</strong> and keep your answers?</p>
              <button type="button" className="text-link" onClick={() => chooseContext(true)}>Switch brief</button>
              <button type="button" className="text-link" onClick={() => chooseContext(false)}>Keep my draft</button>
            </div>}
            <div className="field topic-field">
              <label htmlFor="service">How can we help?</label>
              <select id="service" name="service" data-topic={review ? "review" : "project"} aria-invalid={errors.service ? true : undefined} aria-describedby={errors.service ? "error-service" : undefined} value={topic} required
                onChange={e => change("service", e.target.value)}>
                <option disabled value="">Choose a service…</option>
                {topics.map(({ slug, name }) => <option value={slug} key={slug}>{name}</option>)}
              </select>
              {errors.service && <p className="field-issue" id="error-service">{errors.service}</p>}
            </div>
            {context && <label className="brief-reference">
              <input type="checkbox" name="reference" value={context.id} checked={draft?.includeReference ?? true}
                onChange={e => edit({ includeReference: e.target.checked })}/>
              <span>Include this reference<strong>{context.label}</strong></span>
            </label>}
            <div className="field-pair">
              {field("name", "Your name", true, "name")}
              {field("email", "Email address", true, "email")}
            </div>
            <fieldset className="review-fields" hidden={!review} disabled={!review}>
                <legend className="sr-only">Search review details</legend>
                {field("url", "Website or page URL", true, "url", "example.ca/services…")}
                <div className="field-pair">
                  {field("priority", "Priority service", true, "off", "Suit alterations…")}
                  {field("market", "Target market", true, "off", "Ottawa, ON…")}
                </div>
                {field("action", "What should visitors do?", true, "off", "Request a fitting…")}
            </fieldset>
            <div className="field">
              <label htmlFor="message">{review ? <>Other details <span>(optional)</span></> : "Tell us about your project"}</label>
              <textarea {...fieldProps("message")} rows={review ? 3 : 5} minLength={review ? undefined : 10} required={!review}
                placeholder={review ? "A confusing booking step…" : "We’d like to make it easier to book a visit…"} />
              {errors.message && <p className="field-issue" id="error-message">{errors.message}</p>}
            </div>
            <details className="optional-details" open={draft?.opened ?? expanded}
              onToggle={e => {
                const open = e.currentTarget.open;
                if (draft && !draft.sending && open !== Boolean(draft.opened)) edit({ opened: open });
                if (!draft) setExpanded(open);
              }}>
              <summary>Company, phone &amp; budget <span>(optional)</span></summary>
              <div className="field-pair">
                {field("company", "Company", false, "organization")}
                {field("phone", "Phone", false, "tel")}
              </div>
              {field("budget", "Budget in mind", false)}
            </details>
            <p className="form-note">We’ll use your details to respond to this inquiry. <Link href="/privacy" target="_blank" rel="noopener" className="text-link">Privacy policy<span className="sr-only"> (opens in a new tab)</span></Link></p>
          </>
        )}
        <button type="submit" className="action action-blue" disabled={sending}>
          {sending ? <>Sending…<LoaderCircle className="spinner" aria-hidden="true" /></>
            : <>{journal ? "Get updates" : review ? "Request a review" : "Send message"}<ArrowUpRight aria-hidden="true" /></>}
        </button>
      </fieldset>
      <div role="alert">
        {failure && <p className="form-error">{failure} <a className="text-link" href={"mailto:" + contact.email}>{contact.email}</a></p>}
      </div>
      {draft && !sending && <div className="draft-note">
        <span>{confirmDiscard ? "Clear your answers?" : "Draft saved in this tab."}</span>
        <button type="button" className="text-link" onClick={() => {
          if (!confirmDiscard) return setConfirmDiscard(true);
          clear();
          form.current?.querySelector<HTMLElement>(journal ? "#email" : "#service")?.focus();
        }}>{confirmDiscard ? "Yes, clear" : "Discard draft"}</button>
        {confirmDiscard && <button type="button" className="text-link" onClick={() => setConfirmDiscard(false)}>Keep editing</button>}
      </div>}
    </form>
  );
}
