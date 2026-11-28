"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

type Toast = { id: number; message: string; actionLabel?: string; onAction?: () => void };
type ToastInput = Omit<Toast, "id">;

const ToastContext = createContext<(t: ToastInput) => void>(() => {});

/** Show a short, non-critical message (optionally with an Undo-style action). */
export const useToast = () => useContext(ToastContext);

const DURATION = 5000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const show = useCallback(
    (t: ToastInput) => {
      clearTimeout(timer.current);
      setToast({ ...t, id: Date.now() });
      timer.current = setTimeout(() => setToast(null), DURATION);
    },
    [],
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        {toast && (
          <div
            key={toast.id}
            role="status"
            className="animate-toast-in pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-fg py-2 pr-2 pl-4 text-sm text-bg shadow-pop"
          >
            <span className="flex-1">{toast.message}</span>
            {toast.actionLabel && (
              <button
                type="button"
                onClick={() => {
                  toast.onAction?.();
                  dismiss();
                }}
                className="min-h-10 rounded-xl px-3 font-semibold underline underline-offset-4 hover:bg-bg/10"
              >
                {toast.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss"
              className="grid size-10 place-items-center rounded-xl hover:bg-bg/10"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
