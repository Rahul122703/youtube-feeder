import { ExternalLink } from "lucide-react";
import Avatar from "./Avatar";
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
      <ul className="grid grid-cols-1 gap-2 min-[520px]:grid-cols-2 xl:grid-cols-3 min-[1700px]:grid-cols-4">
        {items.map((item) => {
          const { channel, priority, feed } = item;
          const video = feed?.video;
          return (
            <li
              key={channel.channelId}
              className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface py-2 pr-1.5 pl-3 transition-colors duration-150 hover:bg-surface-2"
            >
              <span className="w-6 shrink-0 text-xs font-semibold text-muted tabular-nums">#{priority}</span>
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
                    className="block truncate text-xs text-muted transition-colors duration-150 hover:text-fg"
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
                className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-surface-3 hover:text-fg sm:size-9"
              >
                <ExternalLink size={16} aria-hidden />
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
