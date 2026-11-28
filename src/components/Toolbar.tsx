"use client";

import { ArrowDownWideNarrow, ListOrdered } from "lucide-react";
import Segmented from "./ui/Segmented";
import type { SortBy } from "@/lib/display";

type Props = {
  title: string;
  subtitle: string;
  sortBy: SortBy;
  onSortChange: (s: SortBy) => void;
};

/** Page title for the current view + sort control. */
export default function Toolbar({ title, subtitle, sortBy, onSortChange }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted tabular-nums">{subtitle}</p>
      </div>
      <Segmented
        label="Sort videos"
        size="sm"
        value={sortBy}
        onChange={onSortChange}
        options={[
          { value: "priority", label: "Priority", icon: <ListOrdered size={16} aria-hidden /> },
          { value: "newest", label: "Newest", icon: <ArrowDownWideNarrow size={16} aria-hidden /> },
        ]}
      />
    </div>
  );
}
