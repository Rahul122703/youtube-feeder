export type SortBy = "priority" | "newest";

/** A channel counts as "recent" if its latest video is newer than this many days. */
export const RECENT_DAY_OPTIONS = [3, 7, 14, 30, 60];
export const DEFAULT_RECENT_DAYS = 14;

export const channelUrl = (channelId: string) => `https://www.youtube.com/channel/${channelId}/videos`;
