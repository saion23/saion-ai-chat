import { Bot } from "lucide-react";

export function TypingIndicator() {
  return (
    <div className="flex items-end gap-3 px-4 py-2 fade-in">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card border border-border">
        <Bot className="h-4 w-4 text-primary" />
      </div>
      <div className="message-ai flex items-center gap-1.5 py-3.5 px-5">
        <span
          className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce"
          style={{ animationDelay: "150ms" }}
        />
        <span
          className="h-2 w-2 rounded-full bg-muted-foreground animate-bounce"
          style={{ animationDelay: "300ms" }}
        />
      </div>
    </div>
  );
}
