"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CHANNEL_ID_RE, DEFAULT_CATEGORIES } from "@/lib/defaultChannels";
import type { Category, Channel } from "@/lib/types";

const STORAGE_KEY = "favvideos:categories:v1";

function isValidConfig(value: unknown): value is Category[] {
  return (
    Array.isArray(value) &&
    value.every(
      (c) =>
        c &&
        typeof c.id === "string" &&
        typeof c.name === "string" &&
        Array.isArray(c.channels) &&
        c.channels.every((ch: Channel) => ch && CHANNEL_ID_RE.test(ch.channelId) && typeof ch.name === "string"),
    )
  );
}

function moveItem<T>(list: T[], from: number, to: number): T[] {
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Channel list + priority order, persisted to localStorage (no database). */
export function useChannelConfig() {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (isValidConfig(parsed)) setCategories(parsed);
    } catch {
      /* storage unavailable: fall back to defaults */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
    } catch {
      /* ignore quota / private mode */
    }
  }, [categories, hydrated]);

  const updateCategory = useCallback((categoryId: string, fn: (channels: Channel[]) => Channel[]) => {
    setCategories((prev) => prev.map((c) => (c.id === categoryId ? { ...c, channels: fn(c.channels) } : c)));
  }, []);

  const reorder = useCallback(
    (categoryId: string, from: number, to: number) => {
      if (from === to) return;
      updateCategory(categoryId, (chs) => (to < 0 || to >= chs.length ? chs : moveItem(chs, from, to)));
    },
    [updateCategory],
  );

  const remove = useCallback(
    (categoryId: string, channelId: string) =>
      updateCategory(categoryId, (chs) => chs.filter((ch) => ch.channelId !== channelId)),
    [updateCategory],
  );

  /** Returns the name of the category already holding this channel, or null if added. */
  const add = useCallback(
    (categoryId: string, channel: Channel): string | null => {
      const existing = categories.find((c) => c.channels.some((ch) => ch.channelId === channel.channelId));
      if (existing) return existing.name;
      updateCategory(categoryId, (chs) => [...chs, channel]);
      return null;
    },
    [categories, updateCategory],
  );

  const reset = useCallback(() => setCategories(DEFAULT_CATEGORIES), []);

  const isCustomized = useMemo(
    () => JSON.stringify(categories) !== JSON.stringify(DEFAULT_CATEGORIES),
    [categories],
  );

  return { categories, hydrated, reorder, remove, add, reset, isCustomized };
}
