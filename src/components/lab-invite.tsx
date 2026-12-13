import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Action, Label } from "./shared";

const demos = [
  ["taycan", "Take the Taycan for a spin", "/lab/taycan/cover.webp"],
  ["suit-studio", "Style a suit in real cloth", "/lab/suit-studio/studio-default.webp"],
  ["store-pickup", "Run a pickup order", "/lab/lamp-pair.webp"],
];

export function LabInvite() {
  return (
    <section className="lab-invite" id="lab">
      <div className="wrap section" id="capabilities-lab">
        <div className="invite-copy">
          <Label>ClickBoost Lab</Label>
          <h2>Try it <em>yourself.</em></h2>
          <div className="invite-links">
            {demos.map(([slug,title,image]) => (
              <Link href={"/lab/" + slug} key={slug} prefetch={false}>
                <span className="invite-mini"><Image src={image} alt="" fill sizes={slug === "taycan" ? "(max-width: 740px) 90vw, 1px" : "76px"}/></span>
                {title}<ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Action href="/lab" kind="light">All experiments</Action>
        </div>
        <div className="invite-pile" aria-hidden="true">
          {demos.map(([slug,,image]) => (
            <div key={slug}><Image src={image} alt="" fill sizes="(max-width: 740px) 1px, 42vw" /></div>
          ))}
        </div>
      </div>
    </section>
  );
}
