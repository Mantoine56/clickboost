import { randomUUID } from "node:crypto";
import { Breadcrumbs } from "@/components/shared";
import { ContactBrief } from "@/components/contact-brief";
import { pageMeta } from "@/lib/site";
import { topics } from "@/lib/contact";
import { briefReference } from "@/lib/paths";
import { isPreview } from "@/lib/deployment";

export const metadata = pageMeta("/contact", "Contact the Ottawa studio", "Tell ClickBoost about a website, search review, app or AI project. Request a free strategy conversation or get in touch by phone or email.");

type Props = { searchParams: Promise<{ service?: string; status?: string; from?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { service, status, from } = await searchParams;
  const initial = topics.find(t => t.slug === service)?.slug ?? "";
  const reference = briefReference(from);
  return (
    <>
      <Breadcrumbs items={[["Contact", "/contact"]]}/>
      <ContactBrief key={initial + (reference?.id ?? "")} initialService={initial} failed={status === "failed"}
        requestId={randomUUID()} reference={reference} preview={isPreview()}/>
    </>
  );
}
