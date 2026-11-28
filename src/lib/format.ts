const DAY = 86_400_000;

/** Whole days elapsed since publish (0 = within the last 24h), matching YouTube's "x days ago". */
export function daysAgo(iso: string, now = Date.now()): number {
  return Math.max(0, Math.floor((now - Date.parse(iso)) / DAY));
}

/** YouTube-style relative time: "3 hours ago", "2 days ago", "1 month ago". */
export function timeAgo(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.floor((now - Date.parse(iso)) / 1000));
  const units: [number, string][] = [
    [31_536_000, "year"],
    [2_592_000, "month"],
    [604_800, "week"],
    [86_400, "day"],
    [3_600, "hour"],
    [60, "minute"],
  ];
  for (const [size, label] of units) {
    const n = Math.floor(s / size);
    if (n >= 1) return `${n} ${label}${n > 1 ? "s" : ""} ago`;
  }
  return "just now";
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export function formatViews(n: number | null): string | null {
  if (n == null || Number.isNaN(n)) return null;
  const v = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  return `${v} view${n === 1 ? "" : "s"}`;
}

export function isNew(iso: string, now = Date.now()): boolean {
  return now - Date.parse(iso) < DAY;
}
