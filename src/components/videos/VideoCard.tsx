/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import Avatar from "./Avatar";
import VideoCardSkeleton from "./VideoCardSkeleton";
import { channelUrl } from "@/lib/display";
import { daysAgo, formatDate, formatDuration, formatViews, isNew, spokenDuration, timeAgo } from "@/lib/format";
import type { Channel, ChannelFeed } from "@/lib/types";

type Props = { channel: Channel; priority: number; feed?: ChannelFeed };

const badge = "absolute rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums";

function PriorityBadge({ priority }: { priority: number }) {
  return (
    <span className={`${badge} top-2 left-2 bg-overlay text-white backdrop-blur-sm`} title={`Priority ${priority}`}>
      #{priority}
    </span>
  );
}

/** YouTube-style card: thumbnail, title, channel, views and age. */
export default function VideoCard({ channel, priority, feed }: Props) {
  const [thumbFallback, setThumbFallback] = useState(false);
  if (!feed) return <VideoCardSkeleton />;

  const href = channelUrl(channel.channelId);
  const video = feed.video;

  if (!video) {
    return (
      <article className="flex flex-col gap-3">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="relative grid aspect-video place-items-center rounded-2xl border border-dashed border-line bg-surface text-sm text-muted transition-colors duration-150 hover:text-fg"
        >
          <PriorityBadge priority={priority} />
          <span className="flex flex-col items-center gap-2">
            <AlertCircle size={28} aria-hidden />
            {feed.error ? "Not verified" : "Nothing on the Videos tab yet"}
            <span className="underline underline-offset-4">Open channel</span>
          </span>
        </a>
        <p className="truncate text-sm font-semibold">{channel.name}</p>
      </article>
    );
  }

  const days = daysAgo(video.published);
  const thumb = thumbFallback ? `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg` : video.thumbnail;
  const age = timeAgo(video.published);
  const length = formatDuration(video.duration);
  const spoken = video.duration ? `, ${spokenDuration(video.duration)}` : "";

  return (
    <article className="group flex min-w-0 flex-col gap-3">
      <a
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${video.title}. ${channel.name}, ${age}${spoken}`}
        className="relative block aspect-video overflow-hidden rounded-2xl bg-surface-2 focus-visible:rounded-2xl"
      >
        <img
          src={thumb}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setThumbFallback(true)}
          // Missing HD thumbnails come back as a 120x90 grey placeholder instead of an error.
          onLoad={(e) => !thumbFallback && e.currentTarget.naturalWidth <= 120 && setThumbFallback(true)}
          className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <PriorityBadge priority={priority} />
        {isNew(video.published) && (
          <span className={`${badge} top-2 right-2 bg-accent font-bold tracking-wide text-accent-fg`}>NEW</span>
        )}
        <span
          className={`${badge} bottom-2 left-2 text-white ${days === 0 ? "bg-fresh" : "bg-overlay"}`}
          title={formatDate(video.published)}
        >
          {days === 0 ? "Today" : `${days} day${days === 1 ? "" : "s"} ago`}
        </span>
        {length && (
          <span className={`${badge} right-2 bottom-2 bg-overlay text-white`} title="Video length">
            {length}
          </span>
        )}
      </a>

      <div className="flex min-w-0 gap-3">
        <a href={href} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden className="shrink-0">
          <Avatar name={channel.name} src={feed.avatar} />
        </a>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-base leading-snug font-semibold sm:text-[15px]">
            <a href={video.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
              {video.title}
            </a>
          </h3>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 block truncate text-sm text-muted transition-colors duration-150 hover:text-fg"
          >
            {channel.name}
          </a>
          <p className="text-sm text-muted tabular-nums" title={formatDate(video.published)}>
            {[formatViews(video.views), age].filter(Boolean).join(" · ")}
          </p>
        </div>
      </div>
    </article>
  );
}
