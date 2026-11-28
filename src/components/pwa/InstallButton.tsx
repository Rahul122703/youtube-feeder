"use client";

import { DownloadIcon } from "../icons";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

/** Shown only when the browser says the app can be installed (Chrome/Edge/Android). */
export default function InstallButton() {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;

  return (
    <button
      onClick={install}
      title="Install FavVideos as an app"
      className="flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-sm font-semibold text-fg transition-colors hover:bg-surface"
    >
      <DownloadIcon width={16} height={16} />
      <span className="hidden sm:inline">Install app</span>
      <span className="sm:hidden">Install</span>
    </button>
  );
}
