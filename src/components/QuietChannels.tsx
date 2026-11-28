import Avatar from "./Avatar";
import { ExternalIcon } from "./icons";
import { channelUrl } from "@/lib/display";
import { formatDate, timeAgo } from "@/lib/format";
import type { Item } from "./CategorySection";

type Props = { items: Item[]; recentDays: number };

function lastUploadLabel({ feed }: Item) {
  if (feed?.video) return `Last upload ${timeAgo(feed.video.published)}`;
  return feed?.error ? "Not verified" : "No long-form uploads";
}

/** Compact list of channels with nothing newer than `recentDays`. Priority numbers are kept. */
export default function QuietChannels({ items, recentDays }: Props) {
  if (!items.length) return null;

  return (
    <div className="mt-6">
      <h3 className="mb-3 text-sm font-semibold text-muted">
        No recent uploads <span className="font-normal">({recentDays}+ days)</span>
      </h3>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {items.map((item) => {
          const { channel, priority, feed } = item;
          const video = feed?.video;
          return (
            <li
              key={channel.channelId}
              className="group/quiet flex items-center gap-3 rounded-xl bg-surface p-2.5 pr-2 transition-colors hover:bg-surface-2"
            >
              <span className="w-6 shrink-0 text-center text-xs font-semibold text-muted tabular-nums">
                #{priority}
              </span>
              <Avatar name={channel.name} src={feed?.avatar} size={36} />
              <div className="min-w-0 flex-1">
                <a
                  href={channelUrl(channel.channelId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block truncate text-sm font-semibold hover:underline"
                >
                  {channel.name}
                </a>
                {video ? (
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${video.title}\n${formatDate(video.published)}`}
                    className="block truncate text-xs text-muted hover:text-fg"
                  >
                    {lastUploadLabel(item)} · {video.title}
                  </a>
                ) : (
                  <p className="truncate text-xs text-muted">{lastUploadLabel(item)}</p>
                )}
              </div>
              <a
                href={channelUrl(channel.channelId)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${channel.name} on YouTube`}
                title="Open channel"
                className="grid size-8 shrink-0 place-items-center rounded-full text-muted hover:bg-bg hover:text-fg"
              >
                <ExternalIcon width={16} height={16} />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
