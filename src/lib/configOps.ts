import type { CategoryColor } from "./categoryColors";
import type { Category, Channel } from "./types";

/** Pure, immutable operations on the category list. Each returns a new array. */

export const MAX_CATEGORY_NAME = 32;

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function mapCategory(cats: Category[], id: string, fn: (c: Category) => Category) {
  return cats.map((c) => (c.id === id ? fn(c) : c));
}

export const normalizeName = (name: string) => name.trim().replace(/\s+/g, " ").slice(0, MAX_CATEGORY_NAME);

/** Returns an error message, or null when the name is usable. */
export function validateCategoryName(cats: Category[], name: string, exceptId?: string): string | null {
  const n = normalizeName(name);
  if (!n) return "Give the category a name.";
  if (cats.some((c) => c.id !== exceptId && c.name.toLowerCase() === n.toLowerCase()))
    return `"${n}" already exists.`;
  return null;
}

export function makeCategoryId(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "category";
  return `${slug}-${Math.random().toString(36).slice(2, 7)}`;
}

export const addCategory = (cats: Category[], name: string, color: CategoryColor): Category[] => [
  ...cats,
  { id: makeCategoryId(name), name: normalizeName(name), color, channels: [] },
];

export const renameCategory = (cats: Category[], id: string, name: string) =>
  mapCategory(cats, id, (c) => ({ ...c, name: normalizeName(name) }));

export const recolorCategory = (cats: Category[], id: string, color: CategoryColor) =>
  mapCategory(cats, id, (c) => ({ ...c, color }));

export const removeCategory = (cats: Category[], id: string) => cats.filter((c) => c.id !== id);

export const reorderChannels = (cats: Category[], id: string, from: number, to: number) =>
  mapCategory(cats, id, (c) => ({ ...c, channels: moveItem(c.channels, from, to) }));

export const findCategoryOf = (cats: Category[], channelId: string) =>
  cats.find((c) => c.channels.some((ch) => ch.channelId === channelId));

export const addChannel = (cats: Category[], id: string, channel: Channel) =>
  mapCategory(cats, id, (c) => ({ ...c, channels: [...c.channels, channel] }));

export const removeChannel = (cats: Category[], channelId: string) =>
  cats.map((c) => ({ ...c, channels: c.channels.filter((ch) => ch.channelId !== channelId) }));

/** Moves a channel to the bottom (lowest priority) of another category. */
export function moveChannelTo(cats: Category[], channelId: string, toId: string): Category[] {
  const channel = findCategoryOf(cats, channelId)?.channels.find((ch) => ch.channelId === channelId);
  if (!channel) return cats;
  return addChannel(removeChannel(cats, channelId), toId, channel);
}
