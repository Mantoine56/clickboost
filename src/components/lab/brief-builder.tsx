"use client";

import { useRef, useState } from "react";
import { Check, CircleCheck, ClipboardCheck, Copy, Download, Inbox, LockKeyhole, Pencil } from "lucide-react";
import { inquiries, triage, type Decisions } from "@/lib/brief-model";
import styles from "./brief-builder.module.css";

type Review = NonNullable<ReturnType<typeof triage>>;

function download(brief: string) {
  const file = new Blob([brief], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ottawa-inbox-brief.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function Reply({ result }: { result: Review }) {
  const { language, reply, handoff, brief } = result;
  const [copy, setCopy] = useState<"draft" | "copying" | "copied" | "manual">("draft");
  const approval = useRef<HTMLButtonElement>(null);
  const confirmation = useRef<HTMLParagraphElement>(null);
  const fallback = useRef<HTMLTextAreaElement>(null);
  const approved = copy === "copied" || copy === "manual";

  async function approve() {
    if (!brief || copy === "copying") return;
    setCopy("copying");
    try {
      await navigator.clipboard.writeText(reply);
      setCopy("copied");
    } catch {
      setCopy("manual");
    }
    requestAnimationFrame(() => {
      if (document.activeElement !== approval.current) return;
      if (fallback.current) {
        fallback.current.focus();
        fallback.current.select();
      } else {
        confirmation.current?.focus();
      }
    });
  }

  return (
    <div className={styles.output}>
      <h3><span>3</span>{approved ? "Approved reply" : "Reply draft"}</h3>
      <div className={styles.draft}>
        <div className={styles.row}>
          <strong>{language === "FR" ? "French reply" : "English reply"}</strong>
          {approved && <span className={styles.ready}><CircleCheck size={17} aria-hidden="true"/>Approved</span>}
        </div>
        {copy === "manual" ? (
          <label>Copy the approved reply manually
            <textarea ref={fallback} readOnly rows={7} lang={language.toLowerCase()} value={reply}/>
          </label>
        ) : (
          <p lang={language.toLowerCase()} aria-live="polite" aria-atomic="true">{reply}</p>
        )}
      </div>

      <h4><ClipboardCheck size={20} aria-hidden="true"/>Staff handoff</h4>
      <dl className={styles.checklist}>
        <div><dt>Owner</dt><dd>{handoff.owner}</dd></div>
        <div><dt>Next step</dt><dd>{handoff.next}</dd></div>
        <div><dt>Verification check</dt><dd>{handoff.verify}</dd></div>
      </dl>

      <div className={styles.actions}>
        <button ref={approval} type="button" className={styles.approve} onClick={approve}
          disabled={!brief} aria-disabled={copy === "copying"} aria-describedby="review-status">
          {brief ? <Copy size={18} aria-hidden="true"/> : <LockKeyhole size={18} aria-hidden="true"/>}
          <span>{approved ? "Copy reply again" : "Approve & copy reply"}</span>
        </button>
        <button type="button" disabled={!approved} onClick={() => brief && approved && download(brief)}>
          <Download size={18} aria-hidden="true"/><span>Download brief (.txt)</span>
        </button>
      </div>
      <p className={styles.feedback} role="status" ref={confirmation} tabIndex={-1}>
        {copy === "copied" && "Approved and copied to your clipboard."}
        {copy === "manual" && "Approved. Select and copy the reply above or download the brief."}
        {copy === "copying" && "Copying reply…"}
        {copy === "draft" && (brief ? "Approve the reply to download the staff brief." : "Resolve the remaining decisions to approve the reply.")}
      </p>
    </div>
  );
}

function ApprovalGate({ result, choose }: { result: Review; choose: (rule: string, value: string) => void }) {
  const remaining = result.pending.length;
  return (
    <div className={styles.gate}>
      <div className={styles.row}>
        <h3><span>2</span>Human approval</h3>
        <span id="review-status" role="status" className={remaining ? styles.waiting : styles.ready}>
          {remaining ? <><LockKeyhole size={15} aria-hidden="true"/>{remaining} {remaining === 1 ? "decision" : "decisions"} left</>
            : <><CircleCheck size={17} aria-hidden="true"/>Both decisions set</>}
        </span>
      </div>
      {result.review.map(({ label, choices, reason, selected }, index) => (
        <fieldset key={label} aria-describedby={"decision-" + index}>
          <legend>
            {selected ? <Check size={17} aria-hidden="true"/> : <span className={styles.flag} aria-hidden="true"/>}
            {label}
          </legend>
          <p id={"decision-" + index}>{reason}</p>
          <div className={styles.choices}>
            {choices.map(choice => (
              <label key={choice.label}>
                <input type="radio" name={label} value={choice.label} checked={selected === choice}
                  onChange={() => choose(label, choice.label)}/>
                <span>{choice.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

export default function BriefBuilder() {
  const [message, setMessage] = useState(inquiries[0].message);
  const [editing, setEditing] = useState(false);
  const [decisions, setDecisions] = useState<Decisions>({});
  const editor = useRef<HTMLTextAreaElement>(null);
  const result = triage(message, decisions);

  function revise(value: string) {
    setMessage(value);
    setDecisions({});
  }

  function toggleEditor() {
    if (editing && !result) {
      editor.current?.focus();
      return;
    }
    setEditing(!editing);
    if (!editing) requestAnimationFrame(() => editor.current?.focus());
  }

  return (
    <section className={styles.board} data-lab="brief-builder">
      <div className={styles.header}>
        <h2><Inbox size={28} aria-hidden="true"/>Bilingual Ottawa inbox triage studio</h2>
        <p>Every reply needs your approval.</p>
      </div>
      <div className={styles.examples} role="group" aria-label="Ottawa inquiries">
        {inquiries.map(item => (
          <button key={item.name} type="button" aria-pressed={message === item.message} onClick={() => {
            revise(item.message);
            setEditing(false);
          }}>
            <span>{item.language}</span> {item.name}
          </button>
        ))}
      </div>

      <div className={styles.workspace}>
        <div className={styles.inbox}>
          <div className={styles.row}>
            <h3><span>1</span>Incoming message</h3>
            <button type="button" className={styles.edit} onClick={toggleEditor} aria-expanded={editing}>
              {editing ? <Check size={16} aria-hidden="true"/> : <Pencil size={16} aria-hidden="true"/>}
              {editing ? "Done editing" : "Edit message"}
            </button>
          </div>
          {editing ? (
            <div className={styles.editor}>
              <label htmlFor="demo-request">Type or paste an inquiry in English or French</label>
              <textarea id="demo-request" ref={editor} value={message} rows={5} maxLength={600}
                onChange={event => revise(event.target.value)} spellCheck={false} aria-describedby="message-count"/>
              <p id="message-count">{message.length} / 600</p>
            </div>
          ) : (
            <p className={styles.message} lang={result?.language.toLowerCase()}>
              {result?.highlights.map(({ text, kind }, index) => kind ?
                <mark className={styles[kind]} key={index}>{text}</mark> : text)}
            </p>
          )}
          {result ? (
            <>
              <dl className={styles.extracted}>
                <div><dt>Language</dt><dd>{result.language}</dd></div>
                <div><dt>Intent</dt><dd>{result.intent}</dd></div>
                <div><dt>Urgency</dt><dd>{result.urgency}</dd></div>
              </dl>
              <ApprovalGate result={result} choose={(rule, value) => setDecisions({ ...decisions, [rule]: value })}/>
            </>
          ) : <p role="status">Enter a message to start the review.</p>}
        </div>
        {/* Changing the draft also invalidates any in-flight clipboard result. */}
        {result && <Reply key={result.brief} result={result}/>}
      </div>
    </section>
  );
}
