"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { FolderPlus } from "lucide-react";
import ColorSwatches from "./ColorSwatches";
import { MAX_CATEGORY_NAME } from "@/lib/configOps";
import type { CategoryColor } from "@/lib/categoryColors";

type Props = {
  suggestedColor: CategoryColor;
  /** Changes whenever the name field should take focus (e.g. "New category" was clicked). */
  focusKey?: number;
  /** Returns an error message, or null when the category was created. */
  onCreate: (name: string, color: CategoryColor) => string | null;
};

export default function AddCategoryForm({ suggestedColor, focusKey, onCreate }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (focusKey) inputRef.current?.focus();
  }, [focusKey]);
  const [name, setName] = useState("");
  const [color, setColor] = useState<CategoryColor | null>(null);
  const [error, setError] = useState<string | null>(null);
  const chosen = color ?? suggestedColor;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const err = onCreate(name, chosen);
    if (err) return setError(err);
    setName("");
    setColor(null);
    setError(null);
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-4">
      <label htmlFor="new-category" className="block text-sm font-semibold">
        New category
      </label>
      <div className="mt-2 flex gap-2">
        <input
          ref={inputRef}
          id="new-category"
          value={name}
          maxLength={MAX_CATEGORY_NAME}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          placeholder="e.g. Music, Tech, Podcasts"
          autoComplete="off"
          aria-invalid={!!error}
          aria-describedby="new-category-msg"
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-bg px-3 text-base outline-none transition-colors duration-150 placeholder:text-muted focus:border-fg sm:text-sm"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-fg transition-colors duration-150 hover:bg-accent-hover disabled:opacity-40"
        >
          <FolderPlus size={18} aria-hidden />
          Create
        </button>
      </div>
      <p className="mt-3 mb-1 text-xs font-medium text-muted">Colour</p>
      <ColorSwatches label="New category colour" value={chosen} onChange={setColor} />
      <p id="new-category-msg" aria-live="polite" className={`mt-2 min-h-4 text-xs ${error ? "text-danger" : "text-muted"}`}>
        {error ?? "New categories appear at the bottom. Drag to reorder."}
      </p>
    </form>
  );
}
