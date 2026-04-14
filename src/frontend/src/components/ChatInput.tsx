import { ArrowUp } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "../lib/utils";
import { Button } from "./ui/button";

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  isPending: boolean;
  disabled?: boolean;
}

export function ChatInput({
  value,
  onChange,
  onSend,
  isPending,
  disabled,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = value.trim().length > 0 && !isPending && !disabled;

  // Auto-resize textarea whenever value changes
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxHeight = 24 * 5;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }); // intentionally no deps — runs after every render to track textarea content

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <div className="shrink-0 border-t border-border bg-card px-4 py-4">
      <div className="mx-auto max-w-3xl">
        <div
          className={cn(
            "flex items-end gap-3 rounded-xl border bg-background px-4 py-3 transition-smooth",
            "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30",
            "border-border",
          )}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message SAION…"
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none font-body leading-relaxed"
            style={{ minHeight: "24px", maxHeight: "120px" }}
            data-ocid="message-input"
            aria-label="Message input"
          />
          <Button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            size="icon"
            className={cn(
              "shrink-0 h-8 w-8 rounded-lg transition-smooth",
              canSend
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "bg-muted text-muted-foreground cursor-not-allowed",
            )}
            data-ocid="send-btn"
            aria-label="Send message"
          >
            {isPending ? (
              <div className="h-3.5 w-3.5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
            ) : (
              <ArrowUp className="h-4 w-4" />
            )}
          </Button>
        </div>
        <p className="mt-2 text-center text-[11px] text-muted-foreground font-body">
          SAION may make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
