import { colorHex } from "@/lib/categoryColors";
import type { CategoryColor } from "@/lib/categoryColors";

export default function CategoryDot({ color, size = 10 }: { color?: CategoryColor; size?: number }) {
  return (
    <span
      aria-hidden
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: colorHex(color) }}
    />
  );
}
