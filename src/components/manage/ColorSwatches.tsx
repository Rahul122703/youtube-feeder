"use client";

import { Check } from "lucide-react";
import { CATEGORY_COLORS, CATEGORY_COLOR_KEYS, type CategoryColor } from "@/lib/categoryColors";

type Props = { value: CategoryColor; onChange: (c: CategoryColor) => void; label?: string };

export default function ColorSwatches({ value, onChange, label = "Category colour" }: Props) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1">
      {CATEGORY_COLOR_KEYS.map((c) => {
        const active = c === value;
        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={c}
            title={c}
            onClick={() => onChange(c)}
            className="grid size-11 place-items-center rounded-full transition-transform duration-150 hover:scale-110 sm:size-9"
          >
            <span
              className={`grid size-7 place-items-center rounded-full ring-offset-2 ring-offset-bg sm:size-6 ${active ? "ring-2 ring-fg" : ""}`}
              style={{ background: CATEGORY_COLORS[c] }}
            >
              {active && <Check size={14} strokeWidth={3} className="text-white" aria-hidden />}
            </span>
          </button>
        );
      })}
    </div>
  );
}
