"use client";

import { Check, Link2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CopyArticle({ url }: { url: string }) {
  const [state,setState] = useState<"ready" | "copied" | "manual">("ready");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if(state === "manual") input.current?.select();
    if(state !== "copied") return;
    const timer = setTimeout(() => setState("ready"),3000);
    return () => clearTimeout(timer);
  },[state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <div className="article-share">
      <button onClick={copy}>
        {state === "copied" ? <Check aria-hidden="true" size={18}/> : <Link2 aria-hidden="true" size={18}/>}
        <span aria-live="polite">{state === "copied" ? "Link copied" : "Copy article link"}</span>
      </button>
      {state === "manual" && <label>Copy this address<input ref={input} type="text" value={url} readOnly onFocus={e => e.target.select()} /></label>}
    </div>
  );
}
