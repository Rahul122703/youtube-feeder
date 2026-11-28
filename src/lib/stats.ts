import { daysAgo } from "./format";
import type { Category, ChannelFeed } from "./types";

export type CategoryStats = { total: number; recent: number; today: number; loading: boolean };

/** Counts for a category: how many channels uploaded within `recentDays`, and today. */
export function categoryStats(cat: Category, feeds: Record<string, ChannelFeed>, recentDays: number): CategoryStats {
  let recent = 0;
  let today = 0;
  let loading = false;
  for (const ch of cat.channels) {
    const f = feeds[ch.channelId];
    if (!f) {
      loading = true;
      continue;
    }
    if (!f.video) continue;
    const d = daysAgo(f.video.published);
    if (d < recentDays) recent++;
    if (d === 0) today++;
  }
  return { total: cat.channels.length, recent, today, loading };
}
