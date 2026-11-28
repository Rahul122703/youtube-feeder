import type { Modifier } from "@dnd-kit/core";

/** Lock dragging to the vertical axis (avoids pulling in @dnd-kit/modifiers for two one-liners). */
export const restrictToVertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });

/** Keep the dragged row inside its list. */
export const restrictToParent: Modifier = ({ transform, draggingNodeRect, containerNodeRect }) => {
  if (!draggingNodeRect || !containerNodeRect) return transform;
  const minY = containerNodeRect.top - draggingNodeRect.top;
  const maxY = containerNodeRect.bottom - draggingNodeRect.bottom;
  return { ...transform, y: Math.min(Math.max(transform.y, minY), maxY) };
};
