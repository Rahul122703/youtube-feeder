"use client";

import { Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import Segmented from "../ui/Segmented";
import { useToast } from "../ui/Toast";
import { RECENT_DAY_OPTIONS } from "@/lib/display";
import type { ChannelConfig } from "@/hooks/useChannelConfig";
import type { ThemePref } from "@/lib/theme";

type Props = {
  config: ChannelConfig;
  recentDays: number;
  onRecentDaysChange: (d: number) => void;
  theme: ThemePref;
  onThemeChange: (t: ThemePref) => void;
};

function Card({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4">
      <h3 className="text-sm font-semibold">{title}</h3>
      {hint && <p className="mt-1 mb-3 text-xs text-muted">{hint}</p>}
      {children}
    </section>
  );
}

export default function SettingsTab({ config, recentDays, onRecentDaysChange, theme, onThemeChange }: Props) {
  const toast = useToast();

  return (
    <div className="space-y-4">
      <Card title="Show as recent" hint="Channels with nothing newer than this move to “No recent uploads”.">
        <Segmented
          label="Recent window"
          size="sm"
          wrap
          value={recentDays}
          onChange={onRecentDaysChange}
          options={RECENT_DAY_OPTIONS.map((d) => ({ value: d, label: `${d} days` }))}
        />
      </Card>

      <Card title="Appearance" hint="System follows your device's light or dark setting.">
        <Segmented
          label="Theme"
          size="sm"
          wrap
          value={theme}
          onChange={onThemeChange}
          options={[
            { value: "system", label: "System", icon: <Monitor size={16} aria-hidden /> },
            { value: "light", label: "Light", icon: <Sun size={16} aria-hidden /> },
            { value: "dark", label: "Dark", icon: <Moon size={16} aria-hidden /> },
          ]}
        />
      </Card>

      <Card
        title="Reset"
        hint="Restore the original categories, channels and order. Your theme and recent window stay the same."
      >
        <button
          type="button"
          disabled={!config.isCustomized}
          onClick={() => {
            const snapshot = config.categories;
            config.reset();
            toast({ message: "Restored the default channels.", actionLabel: "Undo", onAction: () => config.replaceAll(snapshot) });
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold transition-colors duration-150 hover:bg-surface-2 disabled:opacity-40"
        >
          <RotateCcw size={16} aria-hidden />
          Reset to defaults
        </button>
      </Card>

      <p className="px-1 text-xs leading-relaxed text-muted">
        Everything is saved in this browser only. No account, no database. Videos come from each channel&apos;s
        public feed (Videos tab only, Shorts and live streams excluded).
      </p>
    </div>
  );
}
