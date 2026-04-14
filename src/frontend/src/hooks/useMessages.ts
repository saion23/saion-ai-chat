import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ChatSummary, MessageView, SendMessageRequest } from "../types";
import { useBackend } from "./useBackend";

export function useMessages(chatId: string | null) {
  const { actor, isActorReady } = useBackend();

  return useQuery<MessageView[]>({
    queryKey: ["messages", chatId],
    queryFn: async () => {
      if (!actor || !chatId) return [];
      return actor.getChatMessages(chatId);
    },
    enabled: isActorReady && !!chatId,
    staleTime: 10_000,
  });
}

export function useSendMessage() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  return useMutation<
    MessageView,
    Error,
    SendMessageRequest & { optimisticUserMsg?: MessageView }
  >({
    mutationFn: async (req) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.sendMessage({ chatId: req.chatId, content: req.content });
    },
    onMutate: (req) => {
      // Optimistically insert the user message immediately
      if (req.optimisticUserMsg) {
        queryClient.setQueryData<MessageView[]>(
          ["messages", req.chatId],
          (prev = []) => [...prev, req.optimisticUserMsg!],
        );
      }
    },
    onSuccess: (aiMessage, req) => {
      // Append the AI response after getting the real reply
      queryClient.setQueryData<MessageView[]>(
        ["messages", req.chatId],
        (prev = []) => {
          // Remove any duplicate optimistic user message if it was already added
          return [...prev, aiMessage];
        },
      );
    },
    onError: (_err, req) => {
      // Roll back the optimistic user message on error
      if (req.optimisticUserMsg) {
        queryClient.setQueryData<MessageView[]>(
          ["messages", req.chatId],
          (prev = []) => prev.filter((m) => m.id !== req.optimisticUserMsg!.id),
        );
      }
    },
  });
}

export function useUpdateChatTitle() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  return useMutation<void, Error, { chatId: string; title: string }>({
    mutationFn: async ({ chatId, title }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.updateChatTitle(chatId, title);
    },
    onSuccess: (_data, { chatId, title }) => {
      queryClient.setQueryData<ChatSummary[]>(["chats"], (prev = []) =>
        prev.map((c) => (c.id === chatId ? { ...c, title } : c)),
      );
    },
  });
}
