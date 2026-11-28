"use client";

import { FolderPlus, LayoutGrid, Settings2 } from "lucide-react";
import CategoryDot from "../ui/CategoryDot";
import type { CategoryStats } from "@/lib/stats";
import type { Category } from "@/lib/types";

type Props = {
  categories: Category[];
  stats: Record<string, CategoryStats>;
  view: string;
  onView: (id: string) => void;
  onNewCategory: () => void;
  onSettings: () => void;
};

const item =
  "group flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition-colors duration-150";

function Count({ s }: { s?: CategoryStats }) {
  if (!s) return null;
  return (
    <span className="ml-auto flex items-center gap-1.5 text-xs text-muted tabular-nums">
      {s.today > 0 && (
        <span className="rounded-full bg-accent px-1.5 py-px font-semibold text-accent-fg" title="Uploaded today">
          {s.today} new
        </span>
      )}
      <span title={`${s.total} channels`}>{s.total}</span>
    </span>
  );
}

/** Desktop (lg+) category navigation. */
export default function Sidebar({ categories, stats, view, onView, onNewCategory, onSettings }: Props) {
  const totalChannels = categories.reduce((n, c) => n + c.channels.length, 0);
  const totalToday = Object.values(stats).reduce((n, s) => n + s.today, 0);

  return (
    <aside
      aria-label="Categories"
      className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 flex-col border-r border-line py-5 pr-3 pl-4 lg:flex xl:w-72"
    >
      <nav className="flex-1 overflow-y-auto">
        <button
          type="button"
          onClick={() => onView("all")}
          aria-current={view === "all" ? "page" : undefined}
          className={`${item} ${view === "all" ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface hover:text-fg"}`}
        >
          <LayoutGrid size={18} aria-hidden />
          All channels
          <Count s={{ total: totalChannels, recent: 0, today: totalToday, loading: false }} />
        </button>

        <p className="mt-6 mb-2 px-3 text-xs font-semibold tracking-wider text-muted uppercase">Categories</p>
        <ul className="space-y-0.5">
          {categories.map((c) => {
            const active = view === c.id;
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onView(c.id)}
                  aria-current={active ? "page" : undefined}
                  className={`${item} ${active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface hover:text-fg"}`}
                >
                  <CategoryDot color={c.color} />
                  <span className="truncate">{c.name}</span>
                  <Count s={stats[c.id]} />
                </button>
              </li>
            );
          })}
        </ul>

        <button type="button" onClick={onNewCategory} className={`${item} mt-2 text-muted hover:bg-surface hover:text-fg`}>
          <FolderPlus size={18} aria-hidden />
          New category
        </button>
      </nav>

      <div className="mt-3 border-t border-line pt-3">
        <button type="button" onClick={onSettings} className={`${item} text-muted hover:bg-surface hover:text-fg`}>
          <Settings2 size={18} aria-hidden />
          Settings
        </button>
      </div>
    </aside>
  );
}
