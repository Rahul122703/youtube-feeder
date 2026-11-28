import VideoCard from "./VideoCard";
import { daysAgo } from "@/lib/format";
import type { Category, ChannelFeed } from "@/lib/types";

type Props = {
  category: Category;
  feeds: Record<string, ChannelFeed>;
  sortBy: "priority" | "newest";
};

export default function CategorySection({ category, feeds, sortBy }: Props) {
  const items = category.channels.map((channel, i) => ({ channel, priority: i + 1, feed: feeds[channel.channelId] }));

  if (sortBy === "newest") {
    const ts = (f?: ChannelFeed) => (f?.video ? Date.parse(f.video.published) : -Infinity);
    items.sort((a, b) => ts(b.feed) - ts(a.feed) || a.priority - b.priority);
  }

  const thisWeek = items.filter((it) => it.feed?.video && daysAgo(it.feed.video.published) <= 7).length;

  return (
    <section aria-labelledby={`cat-${category.id}`} className="scroll-mt-20">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 id={`cat-${category.id}`} className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="size-2 rounded-full bg-accent" aria-hidden />
          {category.name}
        </h2>
        <p className="text-sm text-muted">
          {category.channels.length} channels
          {thisWeek > 0 && <> · {thisWeek} uploaded this week</>}
        </p>
      </div>

      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          No channels here. Use <strong>Manage channels</strong> to add some.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {items.map(({ channel, priority, feed }) => (
            <VideoCard key={channel.channelId} channel={channel} priority={priority} feed={feed} />
          ))}
        </div>
      )}
    </section>
  );
}
