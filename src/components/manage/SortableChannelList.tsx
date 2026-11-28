"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToParent, restrictToVertical } from "./modifiers";
import SortableChannelRow from "./SortableChannelRow";
import type { Category } from "@/lib/types";

type Props = {
  category: Category;
  avatars: Record<string, string | null>;
  onReorder: (from: number, to: number) => void;
  onRemove: (channelId: string) => void;
};

export default function SortableChannelList({ category, avatars, onReorder, onRemove }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = category.channels.map((c) => c.channelId);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onReorder(ids.indexOf(String(active.id)), ids.indexOf(String(over.id)));
  };

  return (
    <section aria-labelledby={`manage-${category.id}`}>
      <h3
        id={`manage-${category.id}`}
        className="mb-2 text-xs font-semibold tracking-wider text-muted uppercase"
      >
        {category.name} <span className="font-normal normal-case">· {category.channels.length}</span>
      </h3>

      {category.channels.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line px-3 py-4 text-center text-sm text-muted">
          No channels yet.
        </p>
      ) : (
        <DndContext
          id={`dnd-${category.id}`}
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVertical, restrictToParent]}
          onDragEnd={onDragEnd}
        >
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <ol className="relative flex flex-col gap-1.5">
              {category.channels.map((channel, i) => (
                <SortableChannelRow
                  key={channel.channelId}
                  channel={channel}
                  index={i}
                  total={category.channels.length}
                  avatar={avatars[channel.channelId]}
                  onMove={(to) => onReorder(i, to)}
                  onRemove={() => onRemove(channel.channelId)}
                />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      )}
    </section>
  );
}
