import VideoCard from "./VideoCard";
import QuietChannels from "./QuietChannels";
import { daysAgo } from "@/lib/format";
import type { SortBy } from "@/lib/display";
import type { Category, Channel, ChannelFeed } from "@/lib/types";

type Props = {
  category: Category;
  feeds: Record<string, ChannelFeed>;
  sortBy: SortBy;
  recentDays: number;
};

export type Item = { channel: Channel; priority: number; feed?: ChannelFeed };

const publishedTs = (f?: ChannelFeed) => (f?.video ? Date.parse(f.video.published) : -Infinity);

export default function CategorySection({ category, feeds, sortBy, recentDays }: Props) {
  const items: Item[] = category.channels.map((channel, i) => ({
    channel,
    priority: i + 1,
    feed: feeds[channel.channelId],
  }));
  if (sortBy === "newest") items.sort((a, b) => publishedTs(b.feed) - publishedTs(a.feed) || a.priority - b.priority);

  // Still loading -> stays in the grid as a skeleton. Old upload, no upload or unverified -> quiet list.
  const isRecent = (it: Item) => !it.feed || (!!it.feed.video && daysAgo(it.feed.video.published) < recentDays);
  const recent = items.filter(isRecent);
  const quiet = items.filter((it) => !isRecent(it));
  const loading = items.some((it) => !it.feed);

  return (
    <section aria-labelledby={`cat-${category.id}`} className="scroll-mt-20">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id={`cat-${category.id}`} className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="size-2 rounded-full bg-accent" aria-hidden />
          {category.name}
        </h2>
        <p className="text-right text-sm text-muted">
          {category.channels.length} channels
          {!loading && items.length > 0 && (
            <>
              {" "}
              · {recent.length} uploaded in the last {recentDays} days
            </>
          )}
        </p>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          No channels here. Use <strong>Manage channels</strong> to add some.
        </p>
      ) : (
        <>
          {recent.length > 0 ? (
            <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {recent.map(({ channel, priority, feed }) => (
                <VideoCard key={channel.channelId} channel={channel} priority={priority} feed={feed} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
              Nothing new from these channels in the last {recentDays} days.
            </p>
          )}
          <QuietChannels items={quiet} recentDays={recentDays} />
        </>
      )}
    </section>
  );
}
