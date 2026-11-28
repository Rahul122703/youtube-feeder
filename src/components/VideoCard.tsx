/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import Avatar from "./Avatar";
import { AlertIcon } from "./icons";
import { daysAgo, formatDate, formatViews, isNew, timeAgo } from "@/lib/format";
import type { Channel, ChannelFeed } from "@/lib/types";

type Props = { channel: Channel; priority: number; feed?: ChannelFeed };

function freshnessClass(days: number) {
  if (days <= 1) return "bg-emerald-600 text-white";
  if (days <= 7) return "bg-black/75 text-white";
  return "bg-black/60 text-white/80";
}

function PriorityBadge({ priority }: { priority: number }) {
  return (
    <span className="absolute top-2 left-2 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-semibold text-white backdrop-blur-sm">
      #{priority}
    </span>
  );
}

export function VideoCardSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <div className="skeleton aspect-video rounded-xl" />
      <div className="flex gap-3">
        <div className="skeleton size-9 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2 pt-1">
          <div className="skeleton h-3.5 w-11/12 rounded" />
          <div className="skeleton h-3.5 w-2/3 rounded" />
          <div className="skeleton h-3 w-1/2 rounded" />
        </div>
      </div>
    </div>
  );
}

export default function VideoCard({ channel, priority, feed }: Props) {
  const [thumbFallback, setThumbFallback] = useState(false);
  const channelUrl = `https://www.youtube.com/channel/${channel.channelId}/videos`;

  if (!feed) return <VideoCardSkeleton />;

  const video = feed.video;
  const meta = (
    <div className="flex min-w-0 gap-3">
      <a href={channelUrl} target="_blank" rel="noopener noreferrer" className="shrink-0" tabIndex={-1}>
        <Avatar name={channel.name} src={feed.avatar} />
      </a>
      <div className="min-w-0 flex-1">
        {video ? (
          <a href={video.url} target="_blank" rel="noopener noreferrer" className="outline-none">
            <h3 className="line-clamp-2 text-[15px] leading-snug font-semibold text-fg group-hover:text-fg">
              {video.title}
            </h3>
          </a>
        ) : (
          <h3 className="text-[15px] font-semibold text-muted">
            {feed.error ? "Not verified" : "No long-form uploads found"}
          </h3>
        )}
        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block truncate text-sm text-muted hover:text-fg"
        >
          {channel.name}
        </a>
        {video && (
          <p className="text-sm text-muted" title={formatDate(video.published)}>
            {[formatViews(video.views), timeAgo(video.published)].filter(Boolean).join(" • ")}
          </p>
        )}
      </div>
    </div>
  );

  if (!video) {
    return (
      <article className="flex flex-col gap-3">
        <a
          href={channelUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="relative grid aspect-video place-items-center rounded-xl border border-dashed border-line bg-surface text-muted transition-colors hover:text-fg"
        >
          <PriorityBadge priority={priority} />
          <span className="flex flex-col items-center gap-2 text-sm">
            <AlertIcon width={28} height={28} />
            {feed.error ? "Couldn't verify the latest video" : "Nothing on the Videos tab yet"}
            <span className="underline underline-offset-2">Open channel</span>
          </span>
        </a>
        {meta}
      </article>
    );
  }

  const days = daysAgo(video.published);
  const thumb = thumbFallback ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : video.thumbnail;

  return (
    <article className="group flex flex-col gap-3">
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${video.title} — ${channel.name}, ${timeAgo(video.published)}`}
        className="relative block aspect-video overflow-hidden rounded-xl bg-surface outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        <img
          src={thumb}
          alt=""
          loading="lazy"
          onError={() => setThumbFallback(true)}
          // Missing HD thumbnails come back as a 120x90 grey placeholder instead of an error.
          onLoad={(e) => !thumbFallback && e.currentTarget.naturalWidth <= 120 && setThumbFallback(true)}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <PriorityBadge priority={priority} />
        {isNew(video.published) && (
          <span className="absolute top-2 right-2 rounded-md bg-accent px-1.5 py-0.5 text-xs font-bold tracking-wide text-white">
            NEW
          </span>
        )}
        <span
          className={`absolute right-2 bottom-2 rounded-md px-1.5 py-0.5 text-xs font-semibold ${freshnessClass(days)}`}
          title={formatDate(video.published)}
        >
          {days === 0 ? "Today" : `${days} day${days === 1 ? "" : "s"} ago`}
        </span>
      </a>
      {meta}
    </article>
  );
}
