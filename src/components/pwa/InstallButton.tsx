"use client";

import { Download } from "lucide-react";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

/** Shown only when the browser says the app can be installed (Chrome/Edge/Android). */
export default function InstallButton() {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={install}
      aria-label="Install FavVideos as an app"
      className="inline-flex size-11 items-center justify-center gap-1.5 rounded-full border border-line text-sm font-semibold text-fg transition-colors duration-150 hover:bg-surface-2 sm:h-10 sm:w-auto sm:px-4"
    >
      <Download size={18} aria-hidden />
      <span className="hidden sm:inline">Install app</span>
    </button>
  );
}
