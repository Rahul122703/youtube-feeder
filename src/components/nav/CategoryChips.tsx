"use client";

import { useEffect, type CSSProperties } from "react";
import { Plus } from "lucide-react";
import CategoryDot from "../ui/CategoryDot";
import { useScrollEdges } from "@/hooks/useScrollEdges";
import type { Category } from "@/lib/types";

type Props = {
  categories: Category[];
  view: string;
  onView: (id: string) => void;
  onNewCategory: () => void;
};

const chip =
  "inline-flex min-h-10 shrink-0 snap-start items-center gap-2 rounded-full border px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-150";

const FADE = "40px";

/**
 * Mobile / tablet category filter (the sidebar takes over from lg).
 * One swipeable row; each edge fades only while there are more chips hidden on that side.
 */
export default function CategoryChips({ categories, view, onView, onNewCategory }: Props) {
  const { ref, canScrollLeft, canScrollRight } = useScrollEdges<HTMLDivElement>();

  // Keep the selected chip visible by scrolling only the chip row (scrollIntoView would also move the page).
  useEffect(() => {
    const row = ref.current;
    const chip = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !chip) return;
    const pad = 24;
    const left = chip.offsetLeft - pad;
    const right = chip.offsetLeft + chip.offsetWidth + pad;
    if (left < row.scrollLeft) row.scrollTo({ left, behavior: "smooth" });
    else if (right > row.scrollLeft + row.clientWidth) row.scrollTo({ left: right - row.clientWidth, behavior: "smooth" });
  }, [view, ref]);

  const cls = (active: boolean) =>
    `${chip} ${active ? "border-fg bg-fg text-bg" : "border-line bg-surface text-fg hover:bg-surface-2"}`;

  const fade = {
    "--fade-l": canScrollLeft ? FADE : "0px",
    "--fade-r": canScrollRight ? FADE : "0px",
  } as CSSProperties;

  return (
    <nav aria-label="Categories" className="-mx-4 sm:-mx-6 lg:hidden">
      <div
        ref={ref}
        style={fade}
        // `relative` keeps the absolutely-positioned sr-only label inside the scroller (else it widens the page).
        className="fade-x no-scrollbar relative flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 py-1 sm:scroll-px-6 sm:px-6"
      >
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
      </div>
    </nav>
  );
}
