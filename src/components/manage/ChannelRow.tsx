"use client";

import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, ExternalLink, FolderInput, Trash2 } from "lucide-react";
import Avatar from "../videos/Avatar";
import IconButton from "../ui/IconButton";
import CategoryDot from "../ui/CategoryDot";
import RowMenu, { type MenuItem } from "./RowMenu";
import { DragHandle, SortableRow } from "./sortable";
import { channelUrl } from "@/lib/display";
import type { Category, Channel } from "@/lib/types";

type Props = {
  channel: Channel;
  index: number;
  total: number;
  avatar?: string | null;
  otherCategories: Category[];
  onMove: (to: number) => void;
  onMoveTo: (categoryId: string) => void;
  onRemove: () => void;
};

export default function ChannelRow({ channel, index, total, avatar, otherCategories, onMove, onMoveTo, onRemove }: Props) {
  const items: MenuItem[] = [
    { label: "Move up", icon: <ArrowUp size={16} aria-hidden />, onSelect: () => onMove(index - 1), disabled: index === 0 },
    {
      label: "Move down",
      icon: <ArrowDown size={16} aria-hidden />,
      onSelect: () => onMove(index + 1),
      disabled: index === total - 1,
    },
    ...(otherCategories.length
      ? ([
          { kind: "heading", label: "Move to category" },
          ...otherCategories.map((c) => ({
            label: c.name,
            icon: <CategoryDot color={c.color} />,
            onSelect: () => onMoveTo(c.id),
          })),
        ] as MenuItem[])
      : [{ label: "Move to category (none yet)", icon: <FolderInput size={16} aria-hidden />, onSelect: () => {}, disabled: true }]),
    { kind: "heading", label: "Channel" },
    { label: "Remove channel", icon: <Trash2 size={16} aria-hidden />, onSelect: onRemove, danger: true },
  ];

  return (
    <SortableRow id={channel.channelId} className="flex items-center gap-1.5 rounded-2xl border border-line bg-surface py-1 pr-1 pl-0.5 sm:gap-2">
      {(handle) => (
        <>
          <DragHandle handle={handle} label={`Drag to reorder ${channel.name}`} />
          <span className="w-5 shrink-0 text-center text-sm font-semibold text-muted tabular-nums">{index + 1}</span>
          <Avatar name={channel.name} src={avatar} size={32} />
          <div className="ml-1 min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{channel.name}</p>
            <p className="truncate text-xs text-muted">@{channel.handle}</p>
          </div>

          <a
            href={channelUrl(channel.channelId)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${channel.name} on YouTube`}
            title="Open channel on YouTube"
            className="grid size-11 shrink-0 place-items-center rounded-full text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg sm:size-9"
          >
            <ExternalLink size={17} aria-hidden />
          </a>
          <span className="hidden sm:contents">
            <IconButton label={`Move ${channel.name} up`} onClick={() => onMove(index - 1)} disabled={index === 0}>
              <ChevronUp size={18} aria-hidden />
            </IconButton>
            <IconButton label={`Move ${channel.name} down`} onClick={() => onMove(index + 1)} disabled={index === total - 1}>
              <ChevronDown size={18} aria-hidden />
            </IconButton>
          </span>
          <RowMenu label={`More actions for ${channel.name}`} items={items} />
        </>
      )}
    </SortableRow>
  );
}
