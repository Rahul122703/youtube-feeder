"use client";

import { useEffect } from "react";
import { useStoredState } from "./useStoredState";
import { THEME_KEY, isTheme, type ThemePref } from "@/lib/theme";

/** Theme preference; "system" follows the OS. Applied as <html data-theme>. */
export function useTheme() {
  const [theme, setTheme] = useStoredState<ThemePref>(THEME_KEY, "system", isTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") delete root.dataset.theme;
    else root.dataset.theme = theme;
  }, [theme]);

  return [theme, setTheme] as const;
}
