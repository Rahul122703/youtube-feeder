"use client";

import type { ReactNode } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DraggableAttributes,
  type DraggableSyntheticListeners,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { restrictToParent, restrictToVertical } from "./modifiers";

type ListProps = {
  /** Stable id (avoids SSR/client id mismatches in dnd-kit). */
  id: string;
  ids: string[];
  onReorder: (from: number, to: number) => void;
  children: ReactNode;
  label: string;
};

/** Vertical drag-and-drop list (mouse, touch and keyboard). */
export function SortableList({ id, ids, onReorder, children, label }: ListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
  };
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVertical, restrictToParent]}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol aria-label={label} className="relative flex flex-col gap-2">
          {children}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

export type HandleProps = {
  ref: (el: HTMLElement | null) => void;
  attributes: DraggableAttributes;
  listeners: DraggableSyntheticListeners;
};

type RowProps = {
  id: string;
  className?: string;
  children: (handle: HandleProps, isDragging: boolean) => ReactNode;
};

export function SortableRow({ id, className = "", children }: RowProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`${className} ${isDragging ? "relative z-10 border-accent shadow-pop" : ""}`}
    >
      {children({ ref: setActivatorNodeRef, attributes, listeners }, isDragging)}
    </li>
  );
}

export function DragHandle({ handle, label }: { handle: HandleProps; label: string }) {
  return (
    <button
      type="button"
      ref={handle.ref}
      {...handle.attributes}
      {...handle.listeners}
      aria-label={label}
      className="grid h-11 w-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted hover:text-fg active:cursor-grabbing sm:h-9"
    >
      <GripVertical size={18} aria-hidden />
    </button>
  );
}
