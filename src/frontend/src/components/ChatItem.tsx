import { Trash2 } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";
import type { ChatSummary } from "../types";

interface ChatItemProps {
  chat: ChatSummary;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function formatRelativeTime(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  const diff = Date.now() - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  if (diff < 604_800_000) return `${Math.floor(diff / 86_400_000)}d ago`;
  return new Date(ms).toLocaleDateString();
}

export function ChatItem({
  chat,
  isActive,
  onSelect,
  onDelete,
}: ChatItemProps) {
  const [hovered, setHovered] = useState(false);

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={cn(
        "group relative flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2.5 text-left transition-smooth slide-in-left",
        isActive
          ? "bg-sidebar-accent border-l-2 border-primary text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground border-l-2 border-transparent",
      )}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-ocid="chat-list-item"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-body font-medium leading-snug">
          {chat.title}
        </span>
        <span className="text-[11px] text-muted-foreground leading-none">
          {formatRelativeTime(chat.createdAt)}
        </span>
      </div>

      {(hovered || isActive) && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label="Delete chat"
          className={cn(
            "shrink-0 rounded p-1 transition-colors duration-150",
            "text-muted-foreground hover:text-destructive",
            "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
          )}
          data-ocid="delete-chat-btn"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
