/** Category accent colours. Mid-tone values read on both the light and the dark theme. */
export const CATEGORY_COLORS = {
  rose: "#F43F5E",
  orange: "#F97316",
  amber: "#F59E0B",
  emerald: "#10B981",
  sky: "#0EA5E9",
  indigo: "#6366F1",
  violet: "#8B5CF6",
  slate: "#94A3B8",
} as const;

export type CategoryColor = keyof typeof CATEGORY_COLORS;

export const CATEGORY_COLOR_KEYS = Object.keys(CATEGORY_COLORS) as CategoryColor[];

export const isCategoryColor = (v: unknown): v is CategoryColor =>
  typeof v === "string" && v in CATEGORY_COLORS;

export const colorHex = (c?: CategoryColor) => CATEGORY_COLORS[c ?? "slate"];

/** First colour not already used, so new categories are easy to tell apart. */
export function nextColor(used: (CategoryColor | undefined)[]): CategoryColor {
  return CATEGORY_COLOR_KEYS.find((c) => !used.includes(c)) ?? CATEGORY_COLOR_KEYS[used.length % 8];
}
