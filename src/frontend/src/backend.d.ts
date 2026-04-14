import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface SendMessageRequest {
    content: string;
    chatId: ChatId;
}
export type MessageId = string;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface MessageView {
    id: MessageId;
    content: string;
    createdAt: Timestamp;
    role: Role;
    chatId: ChatId;
}
export interface ChatSummary {
    id: ChatId;
    title: string;
    createdAt: Timestamp;
}
export type ChatId = string;
export interface CreateChatRequest {
    title: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export enum Role {
    user = "user",
    assistant = "assistant"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createChat(req: CreateChatRequest): Promise<ChatSummary>;
    deleteChat(chatId: ChatId): Promise<void>;
    getCallerUserRole(): Promise<UserRole>;
    getChatMessages(chatId: ChatId): Promise<Array<MessageView>>;
    isCallerAdmin(): Promise<boolean>;
    listChats(): Promise<Array<ChatSummary>>;
    sendMessage(req: SendMessageRequest): Promise<MessageView>;
    setApiKey(key: string): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateChatTitle(chatId: ChatId, title: string): Promise<void>;
}
