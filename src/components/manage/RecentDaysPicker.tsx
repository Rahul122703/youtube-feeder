"use client";

import { RECENT_DAY_OPTIONS } from "@/lib/display";

type Props = { value: number; onChange: (days: number) => void };

/** Picks how old a channel's latest video can be before it moves to "No recent uploads". */
export default function RecentDaysPicker({ value, onChange }: Props) {
  return (
    <fieldset className="rounded-xl border border-line p-3">
      <legend className="px-1 text-sm font-semibold">Show as recent</legend>
      <p className="mb-2 text-xs text-muted">
        Channels with nothing newer than this move to &ldquo;No recent uploads&rdquo; on the homepage.
      </p>
      <div role="radiogroup" aria-label="Recent window" className="flex flex-wrap gap-1.5">
        {RECENT_DAY_OPTIONS.map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={value === d}
            onClick={() => onChange(d)}
            className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              value === d ? "bg-fg text-bg" : "bg-surface text-muted hover:text-fg"
            }`}
          >
            {d} days
          </button>
        ))}
      </div>
    </fieldset>
  );
}
