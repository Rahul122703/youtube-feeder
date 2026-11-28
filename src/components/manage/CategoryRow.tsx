"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, Palette, Pencil, Trash2 } from "lucide-react";
import IconButton from "../ui/IconButton";
import CategoryDot from "../ui/CategoryDot";
import ColorSwatches from "./ColorSwatches";
import RowMenu from "./RowMenu";
import { DragHandle, SortableRow } from "./sortable";
import { MAX_CATEGORY_NAME } from "@/lib/configOps";
import type { CategoryColor } from "@/lib/categoryColors";
import type { Category } from "@/lib/types";

type Props = {
  category: Category;
  index: number;
  total: number;
  /** Returns an error message, or null when the rename was applied. */
  onRename: (name: string) => string | null;
  onRecolor: (c: CategoryColor) => void;
  onMove: (to: number) => void;
  onDelete: () => void;
};

export default function CategoryRow({ category, index, total, onRename, onRecolor, onMove, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(category.name);
  const [error, setError] = useState<string | null>(null);
  const [colorsOpen, setColorsOpen] = useState(false);
  const cancelled = useRef(false);
  const count = category.channels.length;

  const startEdit = () => {
    setDraft(category.name);
    setError(null);
    cancelled.current = false;
    setEditing(true);
  };
  const save = (e?: FormEvent) => {
    e?.preventDefault();
    if (cancelled.current) return;
    if (draft.trim() === category.name) return setEditing(false);
    const err = onRename(draft);
    if (err) setError(err);
    else setEditing(false);
  };

  return (
    <SortableRow id={category.id} className="rounded-2xl border border-line bg-surface">
      {(handle) => (
        <>
          <div className="flex items-center gap-1.5 py-1 pr-1 pl-0.5 sm:gap-2">
            <DragHandle handle={handle} label={`Drag to reorder ${category.name}`} />
            <button
              type="button"
              onClick={() => setColorsOpen((o) => !o)}
              aria-label={`Change colour of ${category.name}`}
              aria-expanded={colorsOpen}
              className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2 sm:size-9"
            >
              <CategoryDot color={category.color} size={14} />
            </button>

            {editing ? (
              <form onSubmit={save} className="min-w-0 flex-1">
                <input
                  autoFocus
                  value={draft}
                  maxLength={MAX_CATEGORY_NAME}
                  aria-label="Category name"
                  aria-invalid={!!error}
                  onChange={(e) => {
                    setDraft(e.target.value);
                    setError(null);
                  }}
                  onBlur={() => save()}
                  onKeyDown={(e) => {
                    if (e.key !== "Escape") return;
                    e.preventDefault(); // keep the drawer open
                    cancelled.current = true;
                    setEditing(false);
                  }}
                  className="h-10 w-full rounded-lg border border-fg bg-bg px-2.5 text-base outline-none sm:text-sm"
                />
              </form>
            ) : (
              <button type="button" onClick={startEdit} className="min-h-11 min-w-0 flex-1 text-left sm:min-h-9" title="Rename">
                <span className="block truncate text-sm font-semibold">{category.name}</span>
                <span className="block text-xs text-muted tabular-nums">
                  {count} {count === 1 ? "channel" : "channels"}
                </span>
              </button>
            )}

            <span className="hidden sm:contents">
              <IconButton label={`Move ${category.name} up`} onClick={() => onMove(index - 1)} disabled={index === 0}>
                <ChevronUp size={18} aria-hidden />
              </IconButton>
              <IconButton label={`Move ${category.name} down`} onClick={() => onMove(index + 1)} disabled={index === total - 1}>
                <ChevronDown size={18} aria-hidden />
              </IconButton>
            </span>
            <RowMenu
              label={`More actions for ${category.name}`}
              items={[
                { label: "Rename", icon: <Pencil size={16} aria-hidden />, onSelect: startEdit },
                { label: "Change colour", icon: <Palette size={16} aria-hidden />, onSelect: () => setColorsOpen(true) },
                { label: "Move up", icon: <ArrowUp size={16} aria-hidden />, onSelect: () => onMove(index - 1), disabled: index === 0 },
                {
                  label: "Move down",
                  icon: <ArrowDown size={16} aria-hidden />,
                  onSelect: () => onMove(index + 1),
                  disabled: index === total - 1,
                },
                {
                  label: count ? `Delete with ${count} channel${count === 1 ? "" : "s"}` : "Delete category",
                  icon: <Trash2 size={16} aria-hidden />,
                  onSelect: onDelete,
                  danger: true,
                },
              ]}
            />
          </div>
          {error && <p className="px-4 pb-2 text-xs text-danger" role="alert">{error}</p>}
          {colorsOpen && (
            <div className="border-t border-line px-3 py-2">
              <ColorSwatches
                label={`Colour for ${category.name}`}
                value={category.color ?? "slate"}
                onChange={(c) => {
                  onRecolor(c);
                  setColorsOpen(false);
                }}
              />
            </div>
          )}
        </>
      )}
    </SortableRow>
  );
}
