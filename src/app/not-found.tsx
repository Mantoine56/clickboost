import { Action, Intro } from "@/components/shared";
import Image from "next/image";

export const metadata = {
  title: "Page not found | ClickBoost",
  description: "This address is unavailable. Return to the studio homepage or explore ClickBoost projects.",
};

export default function NotFound() {
  return (
    <Intro label="404 / Page not found" title={<>A wrong <em>turn.</em></>}
      art={<Image src="/studio/lost.webp" alt="" width={420} height={420} unoptimized />}
      actions={<><Action href="/">Back home</Action><Action href="/portfolio" kind="link">Explore our work</Action></>}>
      <p>This page moved or the address is incomplete. Let’s get you back to familiar ground.</p>
    </Intro>
  );
}
