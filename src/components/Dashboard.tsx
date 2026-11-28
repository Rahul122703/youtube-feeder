"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Header from "./Header";
import Toolbar from "./Toolbar";
import Sidebar from "./nav/Sidebar";
import CategoryChips from "./nav/CategoryChips";
import CategorySection from "./videos/CategorySection";
import { ErrorBanner, NoCategories, OfflineBanner } from "./StatusBanners";
import ManageDrawer, { type ManageTab } from "./manage/ManageDrawer";
import ChannelsTab from "./manage/ChannelsTab";
import CategoriesTab from "./manage/CategoriesTab";
import SettingsTab from "./manage/SettingsTab";
import { ToastProvider } from "./ui/Toast";
import { useChannelConfig } from "@/hooks/useChannelConfig";
import { useLatestVideos } from "@/hooks/useLatestVideos";
import { useStoredState } from "@/hooks/useStoredState";
import { useTheme } from "@/hooks/useTheme";
import { DEFAULT_RECENT_DAYS, RECENT_DAY_OPTIONS, type SortBy } from "@/lib/display";
import { categoryStats } from "@/lib/stats";

const isSort = (v: unknown): v is SortBy => v === "priority" || v === "newest";
const isRecentDays = (v: unknown): v is number => RECENT_DAY_OPTIONS.includes(v as number);
const isString = (v: unknown): v is string => typeof v === "string";

function DashboardInner() {
  const config = useChannelConfig();
  const { categories } = config;
  const ids = useMemo(() => categories.flatMap((c) => c.channels.map((ch) => ch.channelId)), [categories]);
  const { feeds, fetchedAt, refreshing, error, refresh } = useLatestVideos(ids, config.hydrated);

  const [sortBy, setSortBy] = useStoredState<SortBy>("favvideos:sort", "priority", isSort);
  const [recentDays, setRecentDays] = useStoredState("favvideos:recentDays", DEFAULT_RECENT_DAYS, isRecentDays);
  const [savedView, setView] = useStoredState("favvideos:view", "all", isString);
  const [theme, setTheme] = useTheme();
  const [manage, setManage] = useState<{ open: boolean; tab: ManageTab; focusNew?: number }>({
    open: false,
    tab: "channels",
  });
  const [, setTick] = useState(0);

  // Re-render every minute so "x minutes ago" stays current.
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => clearInterval(t);
  }, []);

  const view = categories.some((c) => c.id === savedView) ? savedView : "all";
  const current = categories.find((c) => c.id === view);
  const shown = current ? [current] : categories;

  const stats = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, categoryStats(c, feeds, recentDays)])),
    [categories, feeds, recentDays],
  );
  const shownStats = shown.map((c) => stats[c.id]);
  const total = shownStats.reduce((n, s) => n + s.total, 0);
  const recent = shownStats.reduce((n, s) => n + s.recent, 0);
  const loading = shownStats.some((s) => s.loading);

  const openManage = useCallback((tab: ManageTab) => setManage({ open: true, tab }), []);
  const newCategory = useCallback(() => setManage({ open: true, tab: "categories", focusNew: Date.now() }), []);
  const closeManage = useCallback(() => setManage((m) => ({ ...m, open: false })), []);
  const changeView = (id: string) => {
    setView(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <Header fetchedAt={fetchedAt} refreshing={refreshing} onRefresh={refresh} onManage={() => openManage("channels")} />

      <div className="mx-auto flex max-w-[1800px]">
        <Sidebar
          categories={categories}
          stats={stats}
          view={view}
          onView={changeView}
          onNewCategory={newCategory}
          onSettings={() => openManage("settings")}
        />

        <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-16 sm:px-6 lg:gap-8 lg:px-8 lg:pt-7">
          <Toolbar
            title={current?.name ?? "All channels"}
            subtitle={
              loading
                ? `${total} channels · loading latest uploads…`
                : `${total} channels · ${recent} uploaded in the last ${recentDays} days`
            }
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
          <CategoryChips
            categories={categories}
            view={view}
            onView={changeView}
            onNewCategory={newCategory}
          />
          <OfflineBanner />
          {error && <ErrorBanner message={error} onRetry={refresh} />}

          {categories.length === 0 ? (
            <NoCategories onCreate={newCategory} />
          ) : (
            <div className="flex flex-col gap-12">
              {shown.map((category) => (
                <CategorySection
                  key={category.id}
                  category={category}
                  feeds={feeds}
                  sortBy={sortBy}
                  recentDays={recentDays}
                  showHeading={!current}
                  onAddChannels={() => openManage("channels")}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <ManageDrawer
        open={manage.open}
        tab={manage.tab}
        onTabChange={(tab) => setManage((m) => ({ ...m, tab }))}
        onClose={closeManage}
      >
        {manage.tab === "channels" && (
          <ChannelsTab
            config={config}
            defaultCategoryId={current?.id}
            avatars={Object.fromEntries(Object.values(feeds).map((f) => [f.channelId, f.avatar]))}
          />
        )}
        {manage.tab === "categories" && <CategoriesTab config={config} focusKey={manage.focusNew} />}
        {manage.tab === "settings" && (
          <SettingsTab
            config={config}
            recentDays={recentDays}
            onRecentDaysChange={setRecentDays}
            theme={theme}
            onThemeChange={setTheme}
          />
        )}
      </ManageDrawer>
    </>
  );
}

export default function Dashboard() {
  return (
    <ToastProvider>
      <DashboardInner />
    </ToastProvider>
  );
}
