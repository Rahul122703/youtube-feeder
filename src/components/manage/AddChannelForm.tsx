"use client";

import { useState, type FormEvent } from "react";
import { PlusIcon } from "../icons";
import type { Category, Channel } from "@/lib/types";

type Props = {
  categories: Category[];
  /** Returns the category name if the channel already exists, else null. */
  onAdd: (categoryId: string, channel: Channel) => string | null;
};

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "error" | "success"; message: string };

export default function AddChannelForm({ categories, onAdd }: Props) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!query.trim() || status.kind === "loading") return;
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
        setStatus({ kind: "success", message: `Added ${channel.name}.` });
        setQuery("");
      }
    } catch (err) {
      setStatus({ kind: "error", message: (err as Error).message });
    }
  };

  return (
    <form onSubmit={submit} className="rounded-xl border border-line p-3">
      <label htmlFor="add-channel" className="mb-2 block text-sm font-semibold">
        Add a channel
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="add-channel"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (status.kind !== "loading") setStatus({ kind: "idle" });
          }}
          placeholder="@handle or channel URL"
          autoComplete="off"
          className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none placeholder:text-muted focus:border-fg"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          aria-label="Category"
          className="rounded-lg border border-line bg-bg px-2 py-2 text-sm outline-none focus:border-fg"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={!query.trim() || status.kind === "loading"}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-fg px-3 py-2 text-sm font-semibold text-bg disabled:opacity-50"
        >
          <PlusIcon width={16} height={16} />
          {status.kind === "loading" ? "Finding…" : "Add"}
        </button>
      </div>
      <p
        aria-live="polite"
        className={`mt-2 min-h-4 text-xs ${
          status.kind === "error" ? "text-accent" : status.kind === "success" ? "text-emerald-500" : "text-muted"
        }`}
      >
        {status.kind === "error" || status.kind === "success"
          ? status.message
          : "New channels go to the bottom (lowest priority)."}
      </p>
    </form>
  );
}
