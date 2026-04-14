import { AlertCircle, Bot, MessageSquare, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Role } from "../backend";
import { ChatInput } from "../components/ChatInput";
import { Layout } from "../components/Layout";
import { MessageBubble } from "../components/MessageBubble";
import { TypingIndicator } from "../components/TypingIndicator";
import { Button } from "../components/ui/button";
import { useChats, useCreateChat, useDeleteChat } from "../hooks/useChats";
import {
  useMessages,
  useSendMessage,
  useUpdateChatTitle,
} from "../hooks/useMessages";

const SUGGESTIONS = [
  "Explain a complex topic simply",
  "Help me brainstorm ideas",
  "Write and review code",
  "Summarize a long document",
];

export function ChatPage() {
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastFailedContent, setLastFailedContent] = useState<string | null>(
    null,
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: chats = [], isLoading: chatsLoading } = useChats();
  const { data: messages = [], isLoading: messagesLoading } =
    useMessages(activeChatId);
  const createChat = useCreateChat();
  const deleteChat = useDeleteChat();
  const sendMessage = useSendMessage();
  const updateChatTitle = useUpdateChatTitle();

  // Auto-select first chat when chats load
  useEffect(() => {
    if (!activeChatId && chats.length > 0) {
      setActiveChatId(chats[0].id);
    }
  }, [chats, activeChatId]);

  // Auto-scroll to bottom on new messages or typing state change
  const messageCount = messages.length;
  const scrollTriggerRef = useRef(0);
  scrollTriggerRef.current = messageCount + (isTyping ? 1000 : 0);
  useEffect(() => {
    const _ = scrollTriggerRef.current;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  const handleNewChat = async () => {
    const chat = await createChat.mutateAsync({ title: "New Conversation" });
    setActiveChatId(chat.id);
    setSendError(null);
    setLastFailedContent(null);
  };

  const handleDeleteChat = async (chatId: string) => {
    await deleteChat.mutateAsync(chatId);
    if (activeChatId === chatId) {
      const remaining = chats.filter((c) => c.id !== chatId);
      setActiveChatId(remaining.length > 0 ? remaining[0].id : null);
    }
  };

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    setSendError(null);
    setLastFailedContent(null);
  };

  const doSend = async (content: string) => {
    if (!content.trim() || sendMessage.isPending) return;

    let chatId = activeChatId;
    setSendError(null);
    setLastFailedContent(null);

    // Determine if this is the first message (new or empty chat)
    const isFirstMessage = !chatId || messages.length === 0;

    if (!chatId) {
      const title = content.slice(0, 60);
      const chat = await createChat.mutateAsync({ title });
      chatId = chat.id;
      setActiveChatId(chatId);
    }

    setInputValue("");
    setIsTyping(true);

    // Build an optimistic user message for instant display
    const optimisticUserMsg = {
      id: `optimistic-${Date.now()}`,
      chatId,
      role: Role.user,
      content,
      createdAt: BigInt(Date.now()) * BigInt(1_000_000),
    };

    try {
      await sendMessage.mutateAsync({ chatId, content, optimisticUserMsg });

      // Auto-update title if this was the first message and chat still has default title
      const activeChat = chats.find((c) => c.id === chatId);
      if (
        isFirstMessage &&
        activeChat &&
        (activeChat.title === "New Conversation" ||
          activeChat.title === content.slice(0, 60))
      ) {
        const autoTitle = content.slice(0, 50).trim();
        if (autoTitle && activeChat.title !== autoTitle) {
          updateChatTitle.mutate({ chatId, title: autoTitle });
        }
      }
    } catch {
      setSendError(
        "Could not reach SAION. Check your connection and try again.",
      );
      setLastFailedContent(content);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = () => doSend(inputValue);

  const handleRetry = () => {
    if (lastFailedContent) {
      doSend(lastFailedContent);
    }
  };

  const activeChat = chats.find((c) => c.id === activeChatId);
  const isLoading = chatsLoading || messagesLoading;
  const hasMessages = messages.length > 0;

  return (
    <Layout
      chats={chats}
      activeChatId={activeChatId}
      onSelectChat={handleSelectChat}
      onNewChat={handleNewChat}
      onDeleteChat={handleDeleteChat}
      isDeletingChat={deleteChat.isPending}
    >
      {/* Chat Header */}
      <div
        className="flex items-center border-b border-border bg-card px-6 py-4 shrink-0"
        data-ocid="chat-header"
      >
        <div className="flex items-center gap-3">
          {activeChat ? (
            <>
              <MessageSquare className="h-5 w-5 text-primary shrink-0" />
              <h2 className="font-display text-base font-semibold text-foreground truncate max-w-md">
                {activeChat.title}
              </h2>
            </>
          ) : (
            <>
              <Bot className="h-5 w-5 text-primary shrink-0" />
              <h2 className="font-display text-base font-semibold text-foreground">
                SAION AI
              </h2>
            </>
          )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto" data-ocid="messages-area">
        {isLoading ? (
          /* Loading skeleton */
          <div
            className="flex h-full items-center justify-center"
            data-ocid="messages-loading"
          >
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <p className="text-sm text-muted-foreground font-body">
                Loading…
              </p>
            </div>
          </div>
        ) : !activeChatId || !hasMessages ? (
          /* Empty / welcome state */
          <div
            className="flex h-full flex-col items-center justify-center gap-6 px-6 fade-in"
            data-ocid="empty-state"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-card border border-border shadow-lg">
              <Bot className="h-10 w-10 text-primary" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="font-display text-2xl font-semibold text-foreground">
                {activeChatId
                  ? "Start your conversation with SAION"
                  : "Hi, I'm SAION"}
              </h3>
              <p className="text-muted-foreground font-body text-sm max-w-sm">
                {activeChatId
                  ? "Ask me anything — I'm here to help you think, create, and explore."
                  : "Your intelligent AI assistant. Select a chat from the sidebar or start a new one."}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setInputValue(suggestion)}
                  className="rounded-lg border border-border bg-card px-4 py-3 text-left text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-smooth font-body focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  data-ocid="suggestion-btn"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Message list */
          <div className="py-4 space-y-1">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isTyping && <TypingIndicator />}

            {/* Send error inline */}
            {sendError && !isTyping && (
              <div
                className="flex items-start gap-3 px-4 py-3 fade-in"
                data-ocid="send-error"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/10 border border-destructive/30">
                  <AlertCircle className="h-4 w-4 text-destructive" />
                </div>
                <div className="message-ai border border-destructive/30 bg-destructive/5">
                  <p className="text-sm text-muted-foreground font-body">
                    {sendError}
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRetry}
                    className="mt-2 h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                    data-ocid="retry-btn"
                  >
                    <RefreshCw className="h-3 w-3 mr-1.5" />
                    Retry
                  </Button>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <ChatInput
        value={inputValue}
        onChange={setInputValue}
        onSend={handleSend}
        isPending={sendMessage.isPending}
        disabled={isLoading}
      />
    </Layout>
  );
}
