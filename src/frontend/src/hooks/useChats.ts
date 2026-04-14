import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ChatSummary, CreateChatRequest } from "../types";
import { useBackend } from "./useBackend";

export function useChats() {
  const { actor, isActorReady } = useBackend();

  return useQuery<ChatSummary[]>({
    queryKey: ["chats"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listChats();
    },
    enabled: isActorReady,
    staleTime: 30_000,
  });
}

export function useCreateChat() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  return useMutation<ChatSummary, Error, CreateChatRequest>({
    mutationFn: async (req) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.createChat(req);
    },
    onSuccess: (newChat) => {
      queryClient.setQueryData<ChatSummary[]>(["chats"], (prev = []) => [
        newChat,
        ...prev,
      ]);
    },
  });
}

export function useDeleteChat() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  return useMutation<void, Error, string>({
    mutationFn: async (chatId) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.deleteChat(chatId);
    },
    onSuccess: (_data, chatId) => {
      queryClient.setQueryData<ChatSummary[]>(["chats"], (prev = []) =>
        prev.filter((c) => c.id !== chatId),
      );
      queryClient.removeQueries({ queryKey: ["messages", chatId] });
    },
  });
}
