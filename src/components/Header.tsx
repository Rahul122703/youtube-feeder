"use client";

/* eslint-disable @next/next/no-img-element */
import { RefreshIcon, SlidersIcon } from "./icons";
import InstallButton from "./pwa/InstallButton";
import { timeAgo } from "@/lib/format";
import type { SortBy } from "@/lib/display";

type Props = {
  fetchedAt: string | null;
  refreshing: boolean;
  onRefresh: () => void;
  onManage: () => void;
  sortBy: SortBy;
  onSortChange: (s: SortBy) => void;
};

const SORTS: { value: SortBy; label: string }[] = [
  { value: "priority", label: "Priority" },
  { value: "newest", label: "Newest" },
];

export default function Header({ fetchedAt, refreshing, onRefresh, onManage, sortBy, onSortChange }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <div className="mr-auto flex items-center gap-2.5">
          <img src="/icons/icon-192.png" alt="" width={32} height={32} className="size-8" />
          <div className="leading-tight">
            <h1 className="text-lg font-bold tracking-tight">FavVideos</h1>
            <p className="text-xs text-muted" suppressHydrationWarning>
              {fetchedAt ? `Updated ${timeAgo(fetchedAt)}` : "Fetching latest uploads…"}
            </p>
          </div>
        </div>

        <div role="radiogroup" aria-label="Sort videos" className="flex rounded-full bg-surface p-1 text-sm">
          {SORTS.map((s) => (
            <button
              key={s.value}
              role="radio"
              aria-checked={sortBy === s.value}
              onClick={() => onSortChange(s.value)}
              className={`rounded-full px-3 py-1 font-medium transition-colors ${
                sortBy === s.value ? "bg-fg text-bg" : "text-muted hover:text-fg"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <InstallButton />

        <button
          onClick={onRefresh}
          disabled={refreshing}
          aria-label="Refresh latest videos"
          title="Refresh"
          className="grid size-9 place-items-center rounded-full bg-surface text-fg transition-colors hover:bg-surface-2 disabled:opacity-60"
        >
          <RefreshIcon width={18} height={18} className={refreshing ? "animate-spin" : ""} />
        </button>

        <button
          onClick={onManage}
          className="flex items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-semibold text-bg transition-opacity hover:opacity-90"
        >
          <SlidersIcon width={16} height={16} />
          <span className="hidden sm:inline">Manage channels</span>
          <span className="sm:hidden">Manage</span>
        </button>
      </div>
    </header>
  );
}
