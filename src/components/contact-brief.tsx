"use client";

import Link from "next/link";
import Image from "next/image";
import { useStudio, type Reference } from "./studio-session";
import { ArrowUpRight } from "lucide-react";
import { Label } from "@/components/shared";
import { InquiryForm } from "@/components/inquiry-form";
import { contact } from "@/lib/site";

export function ContactBrief({ initialService, failed, preview, requestId, reference }: {
  initialService: string; failed: boolean; preview: boolean; requestId: string; reference?: Reference;
}) {
  const { drafts } = useStudio();
  const topic = drafts.project?.values.service ?? initialService;
  const review = topic === "search-review";
  return (
    <div className="wrap contact-page">
      <div className="contact-copy">
        <Label>Contact the studio</Label>
        <h1 className={review ? "review-title" : undefined}>{review ? <>Request a <em>search review.</em></> : <>Let’s <em>talk.</em></>}</h1>
        <p className="lede">
          {review
            ? "Show us the page, tell us who it’s for and describe a good inquiry. Our first reply names the first leak we’d fix."
            : "An idea, a stubborn problem or a full project brief. Tell us where you are and we’ll work out the next step together."}
        </p>
        {review ? <>
          <Link href="/search-review/sample" className="text-link sample-link">Read the sample audit</Link>
          <noscript><a href="/search-review/sample" target="_blank" rel="noopener" className="text-link">Read the sample audit in a new tab</a></noscript>
        </>
          : <p className="intro-call">Prefer a call? Ask for a free strategy session in your message.</p>}
        <div className="contact-details">
          <a href={"mailto:" + contact.email}>{contact.email} <ArrowUpRight aria-hidden="true" /></a>
          <a href={"tel:" + contact.tel}>{contact.phone} <ArrowUpRight aria-hidden="true" /></a>
          <p>Ottawa, Ontario<br/> Monday to Friday, 9 am – 6 pm Eastern<br/> English or French works.</p>
        </div>
        <Image className="contact-buddy" src="/studio/buddy.webp" alt="" width={163} height={163} unoptimized />
      </div>
      <div className="form-card">
        <InquiryForm initialService={initialService} failed={failed} requestId={requestId} reference={reference} preview={preview}/>
      </div>
    </div>
  );
}
