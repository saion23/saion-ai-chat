import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { LogOut, MessageSquarePlus } from "lucide-react";
import { useState } from "react";
import type { ChatSummary } from "../types";
import { ChatItem } from "./ChatItem";
import { DeleteChatDialog } from "./DeleteChatDialog";
import { Button } from "./ui/button";

interface SidebarProps {
  chats: ChatSummary[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => Promise<void> | void;
  isDeletingChat?: boolean;
}

export function Sidebar({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isDeletingChat,
}: SidebarProps) {
  const { clear, identity } = useInternetIdentity();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const principalShort = identity?.getPrincipal().toText().slice(0, 8) ?? "···";

  function handleDeleteRequest(chatId: string) {
    setPendingDeleteId(chatId);
  }

  async function handleDeleteConfirm() {
    if (!pendingDeleteId) return;
    await onDeleteChat(pendingDeleteId);
    setPendingDeleteId(null);
  }

  function handleDeleteCancel() {
    setPendingDeleteId(null);
  }

  return (
    <>
      <aside
        className="flex w-72 flex-shrink-0 flex-col border-r border-border bg-card"
        data-ocid="sidebar-nav"
      >
        {/* Logo */}
        <div className="flex items-center gap-2 border-b border-border px-5 py-4">
          <span className="font-display text-xl font-bold tracking-tight text-foreground">
            SAION
          </span>
          <span className="rounded bg-primary/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-primary">
            AI
          </span>
        </div>

        {/* New Chat Button */}
        <div className="px-3 py-3">
          <Button
            onClick={onNewChat}
            variant="outline"
            className="w-full justify-start gap-2 border-border bg-transparent hover:bg-primary/10 hover:border-primary/40 hover:text-primary transition-smooth"
            data-ocid="new-chat-btn"
          >
            <MessageSquarePlus className="h-4 w-4" />
            <span>New Chat</span>
          </Button>
        </div>

        {/* Chat List */}
        <nav
          className="flex-1 overflow-y-auto px-2 py-1 space-y-0.5"
          data-ocid="chat-list"
        >
          {chats.length === 0 ? (
            <div
              className="px-3 py-10 text-center"
              data-ocid="sidebar-empty-state"
            >
              <p className="text-sm text-muted-foreground">No chats yet.</p>
              <p className="text-xs text-muted-foreground mt-1">
                Create one to get started!
              </p>
            </div>
          ) : (
            chats.map((chat) => (
              <ChatItem
                key={chat.id}
                chat={chat}
                isActive={activeChatId === chat.id}
                onSelect={() => onSelectChat(chat.id)}
                onDelete={() => handleDeleteRequest(chat.id)}
              />
            ))
          )}
        </nav>

        {/* User Footer */}
        <div className="border-t border-border px-3 py-3">
          <div className="flex items-center gap-3 rounded-md px-2 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary text-xs font-semibold font-mono select-none">
              {principalShort.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-xs font-mono text-muted-foreground">
                {principalShort}…
              </p>
            </div>
            <button
              type="button"
              onClick={() => clear()}
              aria-label="Log out"
              className="shrink-0 rounded p-1.5 text-muted-foreground hover:text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              data-ocid="logout-btn"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <DeleteChatDialog
        open={!!pendingDeleteId}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        isDeleting={isDeletingChat}
      />
    </>
  );
}
