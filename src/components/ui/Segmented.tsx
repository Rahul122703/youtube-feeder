"use client";

import type { ReactNode } from "react";

type Option<T extends string | number> = { value: T; label: ReactNode; icon?: ReactNode };

type Props<T extends string | number> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  size?: "sm" | "md";
  wrap?: boolean;
};

/** Radio-group pill control (keyboard: Tab to the group, Space/Enter to pick). */
export default function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  size = "md",
  wrap = false,
}: Props<T>) {
  const pad = size === "sm" ? "px-3 py-1.5 text-sm" : "px-3.5 py-2 text-sm";
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`inline-flex gap-1 rounded-full bg-surface-2 p-1 ${wrap ? "flex-wrap" : ""}`}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full font-medium transition-colors duration-150 ${pad} ${
              active ? "bg-fg text-bg shadow-sm" : "text-muted hover:text-fg"
            }`}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
