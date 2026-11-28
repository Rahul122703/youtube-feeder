"use client";

import { useCallback, useEffect, useState } from "react";

/** useState backed by localStorage. Restores after mount so server and client HTML match. */
export function useStoredState<T>(key: string, initial: T, isValid: (v: unknown) => v is T) {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return;
      const parsed = JSON.parse(raw);
      if (isValid(parsed)) setValue(parsed);
    } catch {
      /* storage unavailable or bad JSON: keep the default */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const update = useCallback(
    (next: T) => {
      setValue(next);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* ignore */
      }
    },
    [key],
  );

  return [value, update] as const;
}
