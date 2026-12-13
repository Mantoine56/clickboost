import type { ReactNode } from "react";

export function Choice<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: readonly { id: T; name: string }[]; onChange: (value: T) => void;
}) {
  return <label className="lab-choice">{label}
    <select value={value} onChange={e => onChange(e.target.value as T)}>
      {options.map(({ id, name }) => <option value={id} key={id}>{name}</option>)}
    </select>
  </label>;
}

export function Toolbar({ label, children }: { label: string; children: ReactNode }) {
  return <div className="lab-toolbar" role="group" aria-label={label}>{children}</div>;
}
