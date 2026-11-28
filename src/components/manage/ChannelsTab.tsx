"use client";

import AddChannelForm from "./AddChannelForm";
import ChannelRow from "./ChannelRow";
import { SortableList } from "./sortable";
import CategoryDot from "../ui/CategoryDot";
import { useToast } from "../ui/Toast";
import { findCategoryOf } from "@/lib/configOps";
import type { ChannelConfig } from "@/hooks/useChannelConfig";

type Props = {
  config: ChannelConfig;
  avatars: Record<string, string | null>;
  defaultCategoryId?: string;
};

export default function ChannelsTab({ config, avatars, defaultCategoryId }: Props) {
  const toast = useToast();
  const { categories } = config;

  const add: Parameters<typeof AddChannelForm>[0]["onAdd"] = (categoryId, channel) => {
    const existing = findCategoryOf(categories, channel.channelId);
    if (existing) return existing.name;
    config.addChannel(categoryId, channel);
    return null;
  };

  return (
    <div className="space-y-7">
      <AddChannelForm categories={categories} defaultCategoryId={defaultCategoryId} onAdd={add} />

      {categories.map((category) => (
        <section key={category.id} aria-labelledby={`mc-${category.id}`}>
          <h3 id={`mc-${category.id}`} className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold">
            <CategoryDot color={category.color} />
            {category.name}
            <span className="font-normal text-muted tabular-nums">· {category.channels.length}</span>
          </h3>

          {category.channels.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line px-3 py-5 text-center text-sm text-muted">
              No channels yet. Add one above.
            </p>
          ) : (
            <SortableList
              id={`dnd-ch-${category.id}`}
              label={`${category.name} channels in priority order`}
              ids={category.channels.map((c) => c.channelId)}
              onReorder={(from, to) => config.reorderChannels(category.id, from, to)}
            >
              {category.channels.map((channel, i) => (
                <ChannelRow
                  key={channel.channelId}
                  channel={channel}
                  index={i}
                  total={category.channels.length}
                  avatar={avatars[channel.channelId]}
                  otherCategories={categories.filter((c) => c.id !== category.id)}
                  onMove={(to) => config.reorderChannels(category.id, i, to)}
                  onMoveTo={(toId) => {
                    config.moveChannelTo(channel.channelId, toId);
                    const to = categories.find((c) => c.id === toId)?.name;
                    toast({ message: `Moved ${channel.name} to ${to}.` });
                  }}
                  onRemove={() => {
                    const snapshot = categories;
                    config.removeChannel(channel.channelId);
                    toast({
                      message: `Removed ${channel.name}.`,
                      actionLabel: "Undo",
                      onAction: () => config.replaceAll(snapshot),
                    });
                  }}
                />
              ))}
            </SortableList>
          )}
        </section>
      ))}
    </div>
  );
}
