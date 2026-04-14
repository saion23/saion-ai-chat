export type {
  ChatId,
  MessageId,
  ChatSummary,
  MessageView,
  SendMessageRequest,
  CreateChatRequest,
} from "./backend";
export { Role } from "./backend";

// Alias types for convenience
export type Chat = import("./backend").ChatSummary;
export type Message = import("./backend").MessageView;
