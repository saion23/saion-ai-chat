import { AlertCircle, Bot, RefreshCw } from "lucide-react";
import { useState } from "react";
import { cn } from "../lib/utils";
import { Role } from "../types";
import type { MessageView } from "../types";
import { Button } from "./ui/button";

interface MessageBubbleProps {
  message: MessageView;
  onRetry?: () => void;
  isError?: boolean;
}

function formatTime(createdAt: bigint): string {
  // createdAt is in nanoseconds from Internet Computer
  const ms = Number(createdAt / 1_000_000n);
  const date = new Date(ms > 0 ? ms : Date.now());
  const h = date.getHours().toString().padStart(2, "0");
  const m = date.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

export function MessageBubble({
  message,
  onRetry,
  isError,
}: MessageBubbleProps) {
  const isUser = message.role === Role.user;
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={cn(
        "group flex items-end gap-3 px-4 py-1.5 fade-in",
        isUser ? "flex-row-reverse" : "flex-row",
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {!isUser && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card border border-border">
          <Bot className="h-4 w-4 text-primary" />
        </div>
      )}

      <div className="flex flex-col gap-1 max-w-[80%]">
        <div
          className={cn(
            isUser ? "message-user" : "message-ai",
            isError && "border border-destructive/40",
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap font-body">
            {message.content}
          </p>
          {isError && (
            <div className="mt-2 flex items-center gap-2 text-destructive">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span className="text-xs">Failed to send. </span>
              {onRetry && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onRetry}
                  className="h-5 px-1.5 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                  data-ocid="retry-btn"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Retry
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Timestamp on hover */}
        <span
          className={cn(
            "text-[10px] text-muted-foreground font-body transition-smooth px-1",
            isUser ? "text-right self-end" : "text-left self-start",
            hovered ? "opacity-100" : "opacity-0",
          )}
          aria-hidden={!hovered}
        >
          {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  );
}
