"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import IconButton from "./ui/IconButton";
import InstallButton from "./pwa/InstallButton";
import { timeAgo } from "@/lib/format";

type Props = {
  fetchedAt: string | null;
  refreshing: boolean;
  onRefresh: () => void;
  onManage: () => void;
};

export default function Header({ fetchedAt, refreshing, onRefresh, onManage }: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/80 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1800px] items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <Link href="/" className="mr-auto flex min-w-0 items-center gap-3 rounded-lg" aria-label="FavVideos home">
          <img src="/icons/icon-192.png" alt="" width={36} height={36} className="size-9 shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-base font-bold tracking-tight">FavVideos</p>
            <p className="truncate text-xs text-muted tabular-nums" suppressHydrationWarning>
              {fetchedAt ? `Updated ${timeAgo(fetchedAt)}` : "Fetching latest uploads…"}
            </p>
          </div>
        </Link>

        <InstallButton />

        <IconButton label="Refresh latest videos" tone="solid" onClick={onRefresh} disabled={refreshing}>
          <RefreshCw size={18} aria-hidden className={refreshing ? "animate-spin" : ""} />
        </IconButton>

        <button
          type="button"
          onClick={onManage}
          aria-label="Manage channels and categories"
          className="inline-flex size-11 items-center justify-center gap-2 rounded-full bg-fg text-sm font-semibold text-bg transition-opacity duration-150 hover:opacity-90 active:opacity-75 sm:h-10 sm:w-auto sm:px-4"
        >
          <SlidersHorizontal size={18} aria-hidden />
          <span className="hidden sm:inline">Manage</span>
        </button>
      </div>
    </header>
  );
}
