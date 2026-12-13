"use client";

import Image from "next/image";
import { Action, Intro } from "@/components/shared";

export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <Intro label="Something went wrong" title={<>Let’s try <em>again.</em></>}
      art={<Image src="/studio/lost.webp" alt="" width={420} height={420} unoptimized />}
      actions={<><button type="button" className="action action-blue" onClick={reset}>Try again</button>
        <Action href="/contact" kind="link">Contact the studio</Action></>}>
      <p>We couldn’t load this part of the site. Try again or get in touch and we’ll help.</p>
    </Intro>
  );
}
