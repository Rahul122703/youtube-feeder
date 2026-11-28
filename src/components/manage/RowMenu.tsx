"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { MoreVertical } from "lucide-react";
import IconButton from "../ui/IconButton";

export type MenuItem =
  | { kind?: "item"; label: string; icon?: ReactNode; onSelect: () => void; danger?: boolean; disabled?: boolean }
  | { kind: "heading"; label: string };

type Props = { label: string; items: MenuItem[] };

/** "More actions" menu: click or Enter opens, arrows move, Escape closes, focus returns to the button. */
export default function RowMenu({ label, items }: Props) {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    wrap.current?.querySelector<HTMLElement>('[role="menuitem"]:not([disabled])')?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const toggle = () => {
    if (!open && btn.current) setUp(btn.current.getBoundingClientRect().bottom > window.innerHeight - 280);
    setOpen((o) => !o);
  };

  const close = () => {
    setOpen(false);
    btn.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault(); // tells the drawer not to close too
      close();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const els = [...(wrap.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])') ?? [])];
    const i = els.indexOf(document.activeElement as HTMLElement);
    els[(i + (e.key === "ArrowDown" ? 1 : -1) + els.length) % els.length]?.focus();
  };

  return (
    <div ref={wrap} className="relative" onKeyDown={onKeyDown}>
      <IconButton
        ref={btn}
        label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
      >
        <MoreVertical size={18} aria-hidden />
      </IconButton>
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          className={`absolute right-0 z-20 max-h-72 w-60 overflow-y-auto rounded-2xl border border-line bg-elevated p-1.5 shadow-pop ${
            up ? "bottom-full mb-1" : "top-full mt-1"
          }`}
        >
          {items.map((it, i) =>
            it.kind === "heading" ? (
              <p key={i} className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wider text-muted uppercase">
                {it.label}
              </p>
            ) : (
              <button
                key={i}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                onClick={() => {
                  it.onSelect();
                  close();
                }}
                className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors duration-150 hover:bg-surface-2 focus-visible:bg-surface-2 disabled:opacity-40 sm:min-h-10 ${
                  it.danger ? "text-danger" : "text-fg"
                }`}
              >
                {it.icon}
                <span className="truncate">{it.label}</span>
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
