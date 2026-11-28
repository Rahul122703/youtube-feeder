"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus } from "lucide-react";
import type { Category, Channel } from "@/lib/types";

type Props = {
  categories: Category[];
  defaultCategoryId?: string;
  /** Returns the category name if the channel already exists, else null. */
  onAdd: (categoryId: string, channel: Channel) => string | null;
};

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "error" | "success"; message: string };

const field =
  "h-11 rounded-xl border border-line bg-bg px-3 text-base outline-none transition-colors duration-150 focus:border-fg sm:text-sm";

export default function AddChannelForm({ categories, defaultCategoryId, onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Fall back gracefully if the picked category was deleted.
  const categoryId = [picked, defaultCategoryId, categories[0]?.id].find((id) => categories.some((c) => c.id === id)) ?? "";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim() || !categoryId || status.kind === "loading") return;
    setStatus({ kind: "loading" });
    try {
      const res = await fetch(`/api/resolve?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not find that channel");
      const channel: Channel = data.channel;
      const existing = onAdd(categoryId, channel);
      if (existing) {
        setStatus({ kind: "error", message: `${channel.name} is already in ${existing}.` });
      } else {
        const cat = categories.find((c) => c.id === categoryId)?.name;
        setStatus({ kind: "success", message: `Added ${channel.name} to ${cat}.` });
        setQuery("");
      }
    } catch (err) {
      setStatus({ kind: "error", message: (err as Error).message });
    }
  };

  if (!categories.length) {
    return (
      <p className="rounded-2xl border border-dashed border-line p-4 text-sm text-muted">
        Create a category first (Categories tab), then add channels to it.
      </p>
    );
  }

  const busy = status.kind === "loading";

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-4">
      <label htmlFor="add-channel" className="block text-sm font-semibold">
        Add a channel
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input
          id="add-channel"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!busy) setStatus({ kind: "idle" });
          }}
          placeholder="@handle or channel URL"
          autoComplete="off"
          inputMode="url"
          aria-describedby="add-channel-msg"
          className={`${field} w-full min-w-0 placeholder:text-muted sm:w-auto sm:flex-1`}
        />
        <div className="flex gap-2">
          <select
            value={categoryId}
            onChange={(e) => setPicked(e.target.value)}
            aria-label="Add to category"
            className={`${field} min-w-0 flex-1 px-2 sm:max-w-40`}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={!query.trim() || busy}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-fg px-4 text-sm font-semibold text-bg transition-opacity duration-150 hover:opacity-90 disabled:opacity-40"
          >
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Plus size={18} aria-hidden />}
            {busy ? "Finding…" : "Add"}
          </button>
        </div>
      </div>
      <p
        id="add-channel-msg"
        aria-live="polite"
        className={`mt-2 min-h-4 text-xs ${
          status.kind === "error" ? "text-danger" : status.kind === "success" ? "text-fresh" : "text-muted"
        }`}
      >
        {status.kind === "error" || status.kind === "success"
          ? status.message
          : "New channels go to the bottom of the category (lowest priority)."}
      </p>
    </form>
  );
}
