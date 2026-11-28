import VideoCard from "./VideoCard";
import QuietChannels from "./QuietChannels";
import CategoryDot from "../ui/CategoryDot";
import { daysAgo } from "@/lib/format";
import type { SortBy } from "@/lib/display";
import type { Category, Channel, ChannelFeed } from "@/lib/types";

type Props = {
  category: Category;
  feeds: Record<string, ChannelFeed>;
  sortBy: SortBy;
  recentDays: number;
  /** Hide the heading when this category is the only thing on screen (the toolbar already names it). */
  showHeading?: boolean;
  onAddChannels: () => void;
};

export type Item = { channel: Channel; priority: number; feed?: ChannelFeed };

const publishedTs = (f?: ChannelFeed) => (f?.video ? Date.parse(f.video.published) : -Infinity);

export default function CategorySection({ category, feeds, sortBy, recentDays, showHeading = true, onAddChannels }: Props) {
  const items: Item[] = category.channels.map((channel, i) => ({
    channel,
    priority: i + 1,
    feed: feeds[channel.channelId],
  }));
  if (sortBy === "newest") items.sort((a, b) => publishedTs(b.feed) - publishedTs(a.feed) || a.priority - b.priority);

  // Still loading -> skeleton in the grid. Old upload, no upload or unverified -> quiet list.
  const isRecent = (it: Item) => !it.feed || (!!it.feed.video && daysAgo(it.feed.video.published) < recentDays);
  const recent = items.filter(isRecent);
  const quiet = items.filter((it) => !isRecent(it));
  const loading = items.some((it) => !it.feed);

  return (
    <section id={`cat-${category.id}`} aria-labelledby={`cat-${category.id}-title`}>
      <div className={`mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 ${showHeading ? "" : "sr-only"}`}>
        <h2 id={`cat-${category.id}-title`} className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
          <CategoryDot color={category.color} size={12} />
          {category.name}
        </h2>
        <p className="text-sm text-muted tabular-nums">
          {category.channels.length} {category.channels.length === 1 ? "channel" : "channels"}
          {!loading && items.length > 0 && <> · {recent.length} in the last {recentDays} days</>}
        </p>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line px-4 py-10 text-center text-sm text-muted">
          <p>No channels in {category.name} yet.</p>
          <button
            type="button"
            onClick={onAddChannels}
            className="mt-3 min-h-10 rounded-full bg-surface-2 px-4 font-semibold text-fg transition-colors duration-150 hover:bg-surface-3"
          >
            Add channels
          </button>
        </div>
      ) : (
        <>
          {recent.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-4 gap-y-8 min-[520px]:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4">
              {recent.map(({ channel, priority, feed }) => (
                <VideoCard key={channel.channelId} channel={channel} priority={priority} feed={feed} />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
              Nothing new from {category.name} in the last {recentDays} days.
            </p>
          )}
          <QuietChannels items={quiet} recentDays={recentDays} />
        </>
      )}
    </section>
  );
}
