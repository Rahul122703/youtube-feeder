import "server-only";
import { XMLParser } from "fast-xml-parser";
import type { Channel, Video } from "../types";
import { CHANNEL_ID_RE } from "../defaultChannels";
import { cached } from "./cache";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const FEED_TTL = 10 * 60 * 1000; // 10 min
const PAGE_TTL = 24 * 60 * 60 * 1000; // 1 day
const DURATION_TTL = 30 * 24 * 60 * 60 * 1000; // 30 days (lengths don't change)

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "", parseTagValue: false });

type ChannelPage = Channel & { avatar: string | null };

function decodeHtml(s: string) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function smallAvatar(url: string | undefined) {
  return url ? url.replace(/=s\d+-/, "=s88-") : null;
}

/** Accepts @handle, handle, channel id, or any youtube.com channel URL. */
export function toChannelUrl(input: string): string | null {
  const q = input.trim();
  if (!q) return null;
  if (CHANNEL_ID_RE.test(q)) return `https://www.youtube.com/channel/${q}`;
  if (/^(https?:\/\/)?(www\.|m\.)?youtube\.com\//i.test(q)) {
    const url = new URL(q.startsWith("http") ? q : `https://${q}`);
    const path = url.pathname.split("/").filter(Boolean).slice(0, 2);
    if (!path.length) return null;
    if (path[0].startsWith("@")) return `https://www.youtube.com/${path[0]}`;
    return `https://www.youtube.com/${path.join("/")}`;
  }
  const handle = q.replace(/^@/, "");
  return /^[\w.-]{3,100}$/.test(handle) ? `https://www.youtube.com/@${handle}` : null;
}

async function loadChannelPage(url: string): Promise<ChannelPage> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Channel page returned ${res.status}`);
  const html = await res.text();

  const channelId = html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/)?.[1];
  if (!channelId) throw new Error("Channel not found");
  const name = html.match(/<meta property="og:title" content="([^"]*)"/)?.[1];
  const avatar = html.match(/<meta property="og:image" content="([^"]*)"/)?.[1];
  const handle =
    html.match(/"canonicalBaseUrl":"\/@([^"]+)"/)?.[1] ?? url.match(/\/@([^/?#]+)/)?.[1] ?? channelId;

  return {
    channelId,
    name: name ? decodeHtml(name) : handle,
    handle: decodeURIComponent(handle),
    avatar: smallAvatar(avatar),
  };
}

export function resolveChannel(input: string): Promise<ChannelPage> {
  const url = toChannelUrl(input);
  if (!url) return Promise.reject(new Error("Enter a channel @handle, URL or id"));
  return cached(`page:${url.toLowerCase()}`, PAGE_TTL, () => loadChannelPage(url));
}

export async function getAvatar(channelId: string): Promise<string | null> {
  try {
    return (await resolveChannel(channelId)).avatar;
  } catch {
    return null;
  }
}

type FeedEntry = {
  "yt:videoId": string;
  title: string;
  published: string;
  "media:group"?: {
    "media:thumbnail"?: { url: string };
    "media:community"?: { "media:statistics"?: { views?: string } };
  };
};

async function loadLatestVideo(channelId: string): Promise<Video | null> {
  // "UULF" + id suffix = the channel's long-form uploads playlist (excludes Shorts & live).
  const playlistId = `UULF${channelId.slice(2)}`;
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`, {
    headers: { "User-Agent": UA },
    cache: "no-store",
  });
  if (res.status === 404) return null; // channel has no long-form uploads
  if (!res.ok) throw new Error(`Feed returned ${res.status}`);

  const feed = parser.parse(await res.text())?.feed;
  const raw = feed?.entry;
  const entries: FeedEntry[] = Array.isArray(raw) ? raw : raw ? [raw] : [];
  if (!entries.length) return null;

  // The feed is newest-first, but sort defensively by publish date.
  const latest = entries.reduce((a, b) => (Date.parse(b.published) > Date.parse(a.published) ? b : a));
  const id = latest["yt:videoId"];
  const views = latest["media:group"]?.["media:community"]?.["media:statistics"]?.views;

  return {
    id,
    title: decodeHtml(String(latest.title)),
    url: `https://www.youtube.com/watch?v=${id}`,
    thumbnail: `https://i.ytimg.com/vi/${id}/hq720.jpg`,
    published: latest.published,
    views: views != null ? Number(views) : null,
    duration: null, // filled in by getDuration (separate cache: it never changes)
  };
}

export function getLatestVideo(channelId: string, fresh = false): Promise<Video | null> {
  return cached(`feed:${channelId}`, FEED_TTL, () => loadLatestVideo(channelId), fresh);
}

/** "PT1H2M3S" -> 3723 */
function parseIsoDuration(iso: string): number | null {
  const m = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return null;
  return Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
}

async function loadDuration(videoId: string): Promise<number | null> {
  const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Watch page returned ${res.status}`);
  const html = await res.text();
  const seconds = html.match(/"lengthSeconds":"(\d+)"/)?.[1];
  if (seconds) return Number(seconds);
  const iso = html.match(/<meta itemprop="duration" content="([^"]+)"/)?.[1];
  return iso ? parseIsoDuration(iso) : null;
}

/** Video length in seconds. A video's length never changes, so it is fetched once per video id. */
export function getDuration(videoId: string): Promise<number | null> {
  return cached(`duration:${videoId}`, DURATION_TTL, () => loadDuration(videoId));
}
