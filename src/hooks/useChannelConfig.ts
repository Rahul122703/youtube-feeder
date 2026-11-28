"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CHANNEL_ID_RE, DEFAULT_CATEGORIES, DEFAULTS_VERSION } from "@/lib/defaultChannels";
import { isCategoryColor, type CategoryColor } from "@/lib/categoryColors";
import { migrateDefaults } from "@/lib/migrateDefaults";
import * as ops from "@/lib/configOps";
import type { Category, Channel } from "@/lib/types";

const STORAGE_KEY = "favvideos:categories:v1";
const VERSION_KEY = "favvideos:defaultsVersion";

function isValidConfig(value: unknown): value is Category[] {
  return (
    Array.isArray(value) &&
    value.every(
      (c) =>
        c &&
        typeof c.id === "string" &&
        typeof c.name === "string" &&
        (c.color === undefined || isCategoryColor(c.color)) &&
        Array.isArray(c.channels) &&
        c.channels.every((ch: Channel) => ch && CHANNEL_ID_RE.test(ch.channelId) && typeof ch.name === "string"),
    )
  );
}

/** Categories, channels and their priority order, persisted to localStorage (no database). */
export function useChannelConfig() {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      const savedVersion = Number(localStorage.getItem(VERSION_KEY) ?? 1);
      if (isValidConfig(parsed)) setCategories(migrateDefaults(parsed, savedVersion));
      localStorage.setItem(VERSION_KEY, String(DEFAULTS_VERSION));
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

  const apply = useCallback((fn: (cats: Category[]) => Category[]) => setCategories(fn), []);

  const actions = useMemo(
    () => ({
      // Categories
      addCategory: (name: string, color: CategoryColor) => apply((c) => ops.addCategory(c, name, color)),
      renameCategory: (id: string, name: string) => apply((c) => ops.renameCategory(c, id, name)),
      recolorCategory: (id: string, color: CategoryColor) => apply((c) => ops.recolorCategory(c, id, color)),
      removeCategory: (id: string) => apply((c) => ops.removeCategory(c, id)),
      reorderCategories: (from: number, to: number) => apply((c) => ops.moveItem(c, from, to)),
      // Channels
      reorderChannels: (id: string, from: number, to: number) => apply((c) => ops.reorderChannels(c, id, from, to)),
      addChannel: (id: string, channel: Channel) => apply((c) => ops.addChannel(c, id, channel)),
      removeChannel: (channelId: string) => apply((c) => ops.removeChannel(c, channelId)),
      moveChannelTo: (channelId: string, toId: string) => apply((c) => ops.moveChannelTo(c, channelId, toId)),
      // Whole list (undo / reset)
      replaceAll: (cats: Category[]) => apply(() => cats),
      reset: () => apply(() => DEFAULT_CATEGORIES),
    }),
    [apply],
  );

  const isCustomized = useMemo(
    () => JSON.stringify(categories) !== JSON.stringify(DEFAULT_CATEGORIES),
    [categories],
  );

  return { categories, hydrated, isCustomized, ...actions };
}

export type ChannelConfig = ReturnType<typeof useChannelConfig>;
