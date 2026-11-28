"use client";

import { AlertCircle, FolderPlus, WifiOff } from "lucide-react";
import { useOnline } from "@/hooks/useOnline";

export function OfflineBanner() {
  const online = useOnline();
  if (online) return null;
  return (
    <div role="status" className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
      <WifiOff size={18} aria-hidden className="shrink-0 text-muted" />
      <span>You&apos;re offline. Showing the videos saved from your last visit.</span>
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-2xl border border-accent/40 bg-accent-soft px-4 py-3 text-sm"
    >
      <AlertCircle size={18} aria-hidden className="shrink-0 text-accent" />
      <span className="min-w-0 flex-1">Couldn&apos;t load videos: {message}</span>
      <button type="button" onClick={onRetry} className="min-h-10 rounded-lg px-2 font-semibold underline underline-offset-4">
        Try again
      </button>
    </div>
  );
}

export function NoCategories({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="grid place-items-center rounded-3xl border border-dashed border-line px-6 py-16 text-center">
      <FolderPlus size={36} aria-hidden className="text-muted" />
      <h2 className="mt-4 text-lg font-semibold">No categories yet</h2>
      <p className="mt-1 max-w-sm text-sm text-muted">
        Create a category like &ldquo;Music&rdquo; or &ldquo;Tech&rdquo;, then add the channels you follow.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-fg transition-colors duration-150 hover:bg-accent-hover"
      >
        <FolderPlus size={18} aria-hidden />
        Create a category
      </button>
    </div>
  );
}
