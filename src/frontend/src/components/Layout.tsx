import { Menu, X } from "lucide-react";
import { useState } from "react";
import type { ChatSummary } from "../types";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  chats: ChatSummary[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => Promise<void> | void;
  isDeletingChat?: boolean;
  children: React.ReactNode;
}

export function Layout({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isDeletingChat,
  children,
}: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSelectChat = (chatId: string) => {
    onSelectChat(chatId);
    setSidebarOpen(false);
  };

  const handleNewChat = () => {
    onNewChat();
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-background/80 backdrop-blur-sm sm:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setSidebarOpen(false);
          }}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — always visible on sm+, slide-in on mobile */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30 transition-transform duration-300 sm:relative sm:translate-x-0 sm:z-auto
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <Sidebar
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={onDeleteChat}
          isDeletingChat={isDeletingChat}
        />
      </div>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden bg-background min-w-0">
        {/* Mobile header bar with hamburger */}
        <div className="flex items-center border-b border-border bg-card px-4 py-3 sm:hidden shrink-0">
          <button
            type="button"
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="rounded-md p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-ocid="sidebar-toggle-btn"
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
          <span className="ml-3 font-display text-base font-bold tracking-tight text-foreground">
            SAION
          </span>
        </div>

        {children}
      </main>
    </div>
  );
}
