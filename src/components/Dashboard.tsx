"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "./Header";
import CategorySection from "./CategorySection";
import ManageDrawer from "./manage/ManageDrawer";
import { AlertIcon } from "./icons";
import { useChannelConfig } from "@/hooks/useChannelConfig";
import { useLatestVideos } from "@/hooks/useLatestVideos";

const SORT_KEY = "favvideos:sort";

export default function Dashboard() {
  const config = useChannelConfig();
  const ids = useMemo(
    () => config.categories.flatMap((c) => c.channels.map((ch) => ch.channelId)),
    [config.categories],
  );
  const { feeds, fetchedAt, refreshing, error, refresh } = useLatestVideos(ids, config.hydrated);

  const [manageOpen, setManageOpen] = useState(false);
  const closeManage = useCallback(() => setManageOpen(false), []);
  const [sortBy, setSortBy] = useState<"priority" | "newest">("priority");
  const [, setTick] = useState(0);

  // Restore sort preference, and re-render every minute so "x minutes ago" stays current.
  useEffect(() => {
    try {
      if (localStorage.getItem(SORT_KEY) === "newest") setSortBy("newest");
    } catch {}
    const t = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => clearInterval(t);
  }, []);

  const changeSort = (s: "priority" | "newest") => {
    setSortBy(s);
    try {
      localStorage.setItem(SORT_KEY, s);
    } catch {}
  };

  return (
    <>
      <Header
        fetchedAt={fetchedAt}
        refreshing={refreshing}
        onRefresh={refresh}
        onManage={() => setManageOpen(true)}
        sortBy={sortBy}
        onSortChange={changeSort}
      />

      <main className="mx-auto flex max-w-[1600px] flex-col gap-12 px-4 py-6 sm:px-6 sm:py-8">
        {error && (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm"
          >
            <AlertIcon className="shrink-0 text-accent" />
            <span className="flex-1">Couldn&apos;t load videos: {error}</span>
            <button onClick={refresh} className="font-semibold underline underline-offset-2">
              Try again
            </button>
          </div>
        )}

        {config.categories.map((category) => (
          <CategorySection key={category.id} category={category} feeds={feeds} sortBy={sortBy} />
        ))}
      </main>

      <footer className="mx-auto max-w-[1600px] px-4 pb-10 text-xs text-muted sm:px-6">
        Shows each channel&apos;s newest upload from its Videos tab (Shorts and live streams excluded). Your order is
        saved in this browser.
      </footer>

      <ManageDrawer
        open={manageOpen}
        onClose={closeManage}
        config={config}
        avatars={Object.fromEntries(Object.values(feeds).map((f) => [f.channelId, f.avatar]))}
      />
    </>
  );
}
