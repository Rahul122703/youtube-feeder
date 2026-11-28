import { DEFAULT_CATEGORIES, DEFAULTS_CHANGELOG } from "./defaultChannels";
import { nextColor } from "./categoryColors";
import type { Category } from "./types";

const hasChannel = (cats: Category[], channelId: string) =>
  cats.some((c) => c.channels.some((ch) => ch.channelId === channelId));

/** Applies every changelog step newer than `savedVersion` to a saved list. Pure. */
export function migrateDefaults(saved: Category[], savedVersion: number): Category[] {
  let cats = saved;

  for (const step of DEFAULTS_CHANGELOG) {
    if (step.version <= savedVersion) continue;

    for (const id of step.addCategories ?? []) {
      const def = DEFAULT_CATEGORIES.find((c) => c.id === id);
      if (!def || cats.some((c) => c.id === id)) continue;
      const channels = def.channels.filter((ch) => !hasChannel(cats, ch.channelId));
      if (channels.length) cats = [...cats, { ...def, channels }];
    }

    for (const { categoryId, channelId } of step.addChannels ?? []) {
      const channel = DEFAULT_CATEGORIES.flatMap((c) => c.channels).find((ch) => ch.channelId === channelId);
      if (!channel || hasChannel(cats, channelId)) continue;
      // Skip if the user deleted or renamed-away that category; nothing to add it to.
      cats = cats.map((c) => (c.id === categoryId ? { ...c, channels: [...c.channels, channel] } : c));
    }
  }

  return withColors(cats);
}

/** Lists saved before categories had colours: use the default's colour, else the next unused one. */
export function withColors(cats: Category[]): Category[] {
  const used = cats.map((c) => c.color);
  return cats.map((c) => {
    if (c.color) return c;
    const color = DEFAULT_CATEGORIES.find((d) => d.id === c.id)?.color ?? nextColor(used);
    used.push(color);
    return { ...c, color };
  });
}
