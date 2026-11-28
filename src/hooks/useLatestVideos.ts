"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChannelFeed, LatestResponse } from "@/lib/types";

async function fetchFeeds(ids: string[], fresh: boolean): Promise<LatestResponse> {
  const qs = new URLSearchParams({ ids: ids.join(",") });
  if (fresh) qs.set("fresh", "1");
  const res = await fetch(`/api/latest?${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `Request failed (${res.status})`);
  return res.json();
}

/** Fetches the latest long-form upload for each channel id; only fetches ids it hasn't seen. */
export function useLatestVideos(channelIds: string[], enabled: boolean) {
  const [feeds, setFeeds] = useState<Record<string, ChannelFeed>>({});
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requested = useRef(new Set<string>());

  const idsKey = channelIds.join(",");

  useEffect(() => {
    if (!enabled) return;
    const missing = idsKey.split(",").filter((id) => id && !requested.current.has(id));
    if (!missing.length) return;
    missing.forEach((id) => requested.current.add(id));

    fetchFeeds(missing, false)
      .then((data) => {
        setFeeds((prev) => ({ ...prev, ...data.feeds }));
        setFetchedAt(data.fetchedAt);
        setError(null);
      })
      .catch((e: Error) => {
        missing.forEach((id) => requested.current.delete(id));
        setError(e.message);
      });
  }, [idsKey, enabled]);

  const refresh = useCallback(async () => {
    const ids = idsKey.split(",").filter(Boolean);
    if (!ids.length) return;
    setRefreshing(true);
    try {
      const data = await fetchFeeds(ids, true);
      ids.forEach((id) => requested.current.add(id));
      setFeeds((prev) => ({ ...prev, ...data.feeds }));
      setFetchedAt(data.fetchedAt);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefreshing(false);
    }
  }, [idsKey]);

  return { feeds, fetchedAt, refreshing, error, refresh };
}
