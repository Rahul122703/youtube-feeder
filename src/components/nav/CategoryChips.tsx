"use client";

import { Plus } from "lucide-react";
import CategoryDot from "../ui/CategoryDot";
import type { Category } from "@/lib/types";

type Props = {
  categories: Category[];
  view: string;
  onView: (id: string) => void;
  onNewCategory: () => void;
};

const chip =
  "inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150";

/** Mobile / tablet category filter (the sidebar takes over from lg). Chips wrap instead of side-scrolling. */
export default function CategoryChips({ categories, view, onView, onNewCategory }: Props) {
  const cls = (active: boolean) =>
    `${chip} ${active ? "border-fg bg-fg text-bg" : "border-line bg-surface text-fg hover:bg-surface-2"}`;

  return (
    <nav aria-label="Categories" className="flex flex-wrap gap-2 lg:hidden">
      <button
        type="button"
        onClick={() => onView("all")}
        aria-current={view === "all" ? "page" : undefined}
        className={cls(view === "all")}
      >
        All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onView(c.id)}
          aria-current={view === c.id ? "page" : undefined}
          className={cls(view === c.id)}
        >
          <CategoryDot color={c.color} size={8} />
          {c.name}
        </button>
      ))}
      <button
        type="button"
        onClick={onNewCategory}
        aria-label="New category"
        className={`${chip} border-dashed border-line text-muted hover:text-fg`}
      >
        <Plus size={16} aria-hidden />
        <span className="sr-only sm:not-sr-only">New</span>
      </button>
    </nav>
  );
}
