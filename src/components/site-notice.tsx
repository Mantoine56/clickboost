import Link from "next/link";
import { Breadcrumbs, Label } from "./shared";
import { contact } from "@/lib/site";
import type { ReactNode } from "react";

export function SiteNotice({ title, path, children }: { title: string; path: string; children: ReactNode }) {
  return (
    <article className="wrap site-notice">
      <Breadcrumbs items={[[title, path]]} />
      <Label>ClickBoost / Ottawa, Canada</Label>
      <h1>{title}<em>.</em></h1>
      <div className="prose">
        {children}
        <h2>Questions or corrections</h2>
        <p>Write to <a className="text-link" href={"mailto:" + contact.email}>{contact.email}</a> or call <a className="text-link" href={"tel:" + contact.tel}>{contact.phone}</a>. If a page or form is difficult to use, tell us what happened and we’ll help you reach the right person.</p>
        <p><Link className="text-link" href={path === "/privacy" ? "/terms" : "/privacy"}>
          {path === "/privacy" ? "Website terms" : "Privacy policy"}
        </Link></p>
      </div>
    </article>
  );
}
