"use client";

import { useEffect, useRef } from "react";
import { CloseIcon } from "../icons";
import AddChannelForm from "./AddChannelForm";
import SortableChannelList from "./SortableChannelList";
import RecentDaysPicker from "./RecentDaysPicker";
import type { useChannelConfig } from "@/hooks/useChannelConfig";

type Props = {
  open: boolean;
  onClose: () => void;
  config: ReturnType<typeof useChannelConfig>;
  avatars: Record<string, string | null>;
  recentDays: number;
  onRecentDaysChange: (days: number) => void;
};

export default function ManageDrawer({ open, onClose, config, avatars, recentDays, onRecentDaysChange }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prevFocus?.focus();
    };
  }, [open, onClose]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-title"
        tabIndex={-1}
        inert={!open}
        className={`absolute top-0 right-0 flex h-full w-full max-w-md flex-col bg-bg shadow-2xl outline-none transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 id="manage-title" className="text-lg font-bold">
              Manage channels
            </h2>
            <p className="text-xs text-muted">Drag to set priority. Top of the list shows first.</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid size-9 place-items-center rounded-full hover:bg-surface"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
          <AddChannelForm categories={config.categories} onAdd={config.add} />
          <RecentDaysPicker value={recentDays} onChange={onRecentDaysChange} />

          {config.categories.map((category) => (
            <SortableChannelList
              key={category.id}
              category={category}
              avatars={avatars}
              onReorder={(from, to) => config.reorder(category.id, from, to)}
              onRemove={(channelId) => config.remove(category.id, channelId)}
            />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
          <button
            onClick={config.reset}
            disabled={!config.isCustomized}
            className="text-sm font-medium text-muted hover:text-fg disabled:opacity-40 disabled:hover:text-muted"
          >
            Reset to default
          </button>
          <button
            onClick={onClose}
            className="rounded-full bg-fg px-5 py-2 text-sm font-semibold text-bg hover:opacity-90"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
