"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Folders, Settings2, Users, X } from "lucide-react";
import IconButton from "../ui/IconButton";

export type ManageTab = "channels" | "categories" | "settings";

const TABS: { id: ManageTab; label: string; icon: ReactNode }[] = [
  { id: "channels", label: "Channels", icon: <Users size={16} aria-hidden /> },
  { id: "categories", label: "Categories", icon: <Folders size={16} aria-hidden /> },
  { id: "settings", label: "Settings", icon: <Settings2 size={16} aria-hidden /> },
];

type Props = {
  open: boolean;
  tab: ManageTab;
  onTabChange: (t: ManageTab) => void;
  onClose: () => void;
  children: ReactNode;
};

/** Full-screen sheet on phones, right-side panel from `sm`. Focus moves in on open and returns on close. */
export default function ManageDrawer({ open, tab, onTabChange, onClose, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    // Keep focus if a child already placed it (e.g. the "New category" field), else focus the panel.
    if (!panelRef.current?.contains(document.activeElement)) panelRef.current?.focus();
    // Inner controls (menus, inline rename) call preventDefault() when they consume Escape.
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prevFocus?.focus();
    };
  }, [open, onClose]);

  const onTabKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = TABS[(i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length];
    onTabChange(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <div className={`fixed inset-0 z-40 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-scrim backdrop-blur-[2px] transition-opacity ${
          open ? "opacity-100 duration-300" : "opacity-0 duration-200"
        }`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="manage-title"
        tabIndex={-1}
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-full flex-col bg-elevated shadow-pop outline-none transition-transform sm:max-w-lg sm:border-l sm:border-line ${
          open ? "translate-x-0 duration-300 ease-out" : "translate-x-full duration-200 ease-in"
        }`}
      >
        <div className="border-b border-line px-4 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 id="manage-title" className="text-lg font-bold">
                Manage
              </h2>
              <p className="truncate text-xs text-muted">Changes save automatically in this browser.</p>
            </div>
            <IconButton label="Close" onClick={onClose}>
              <X size={20} aria-hidden />
            </IconButton>
          </div>

          <div role="tablist" aria-label="Manage sections" className="mt-3 -mb-px flex gap-1">
            {TABS.map((t, i) => {
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="manage-panel"
                  tabIndex={active ? 0 : -1}
                  onClick={() => onTabChange(t.id)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 border-b-2 px-2 text-sm font-semibold transition-colors duration-150 sm:flex-none sm:px-3 ${
                    active ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg"
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          id="manage-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6"
        >
          {children}
        </div>

        <div className="flex justify-end border-t border-line px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-full bg-fg px-6 text-sm font-semibold text-bg transition-opacity duration-150 hover:opacity-90"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
