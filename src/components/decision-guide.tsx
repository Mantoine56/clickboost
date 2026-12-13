"use client";

import { useState } from "react";
import type { Comparison } from "@/lib/comparisons-data";

export function DecisionGuide({ choices, question }: Pick<Comparison,"choices"|"question">) {
  const [selection, setSelection] = useState(0);
  return (
    <section className="decision">
      <div className="wrap section split">
        <div>
          <h2 id="decision-question">{question}</h2>
          <div role="group" aria-labelledby="decision-question" className="decision-choices">
            {choices.map(([choice],i) => (
              <button key={choice} aria-pressed={selection === i} aria-controls="suggestion"
                onClick={() => setSelection(i)}>{choice}</button>
            ))}
          </div>
        </div>
        <div id="suggestion" aria-live="polite" aria-atomic="true">
          <h3>{choices[selection][1]}</h3>
          <p>{choices[selection][2]}</p>
        </div>
        <noscript>{choices.slice(1).map(([choice,action,body]) => <div key={choice}><h3>{action}</h3><p>{body}</p></div>)}</noscript>
      </div>
    </section>
  );
}
