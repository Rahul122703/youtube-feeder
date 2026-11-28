"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Avatar from "../Avatar";
import { ChevronDown, ChevronUp, ExternalIcon, GripIcon, TrashIcon } from "../icons";
import { channelUrl } from "@/lib/display";
import type { Channel } from "@/lib/types";

type Props = {
  channel: Channel;
  index: number;
  total: number;
  avatar?: string | null;
  onMove: (to: number) => void;
  onRemove: () => void;
};

const iconBtn =
  "grid size-8 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg disabled:opacity-30 disabled:hover:bg-transparent";

export default function SortableChannelRow({ channel, index, total, avatar, onMove, onRemove }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: channel.channelId,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={`flex items-center gap-2 rounded-xl border bg-surface py-1.5 pr-1.5 pl-1 ${
        isDragging ? "relative z-10 border-accent shadow-lg" : "border-transparent"
      }`}
    >
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${channel.name}`}
        className="grid h-9 w-7 cursor-grab touch-none place-items-center rounded-md text-muted hover:text-fg active:cursor-grabbing"
      >
        <GripIcon width={16} height={16} />
      </button>

      <span className="w-5 text-center text-sm font-semibold text-muted tabular-nums">{index + 1}</span>
      <Avatar name={channel.name} src={avatar} size={28} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{channel.name}</p>
        <p className="truncate text-xs text-muted">@{channel.handle}</p>
      </div>

      <a
        href={channelUrl(channel.channelId)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${channel.name} on YouTube`}
        title="Open channel"
        className={iconBtn}
      >
        <ExternalIcon width={16} height={16} />
      </a>
      <button
        onClick={() => onMove(index - 1)}
        disabled={index === 0}
        aria-label={`Move ${channel.name} up`}
        className={iconBtn}
      >
        <ChevronUp width={16} height={16} />
      </button>
      <button
        onClick={() => onMove(index + 1)}
        disabled={index === total - 1}
        aria-label={`Move ${channel.name} down`}
        className={iconBtn}
      >
        <ChevronDown width={16} height={16} />
      </button>
      <button
        onClick={onRemove}
        aria-label={`Remove ${channel.name}`}
        className={`${iconBtn} hover:text-accent!`}
      >
        <TrashIcon width={16} height={16} />
      </button>
    </li>
  );
}
