import Common "common";

module {
  public type Chat = {
    id : Common.ChatId;
    userId : Common.UserId;
    title : Text;
    createdAt : Common.Timestamp;
  };

  public type Message = {
    id : Common.MessageId;
    chatId : Common.ChatId;
    role : Common.Role;
    content : Text;
    createdAt : Common.Timestamp;
  };

  // Shared (API boundary) types — no mutable fields
  public type ChatSummary = {
    id : Common.ChatId;
    title : Text;
    createdAt : Common.Timestamp;
  };

  public type MessageView = {
    id : Common.MessageId;
    chatId : Common.ChatId;
    role : Common.Role;
    content : Text;
    createdAt : Common.Timestamp;
  };

  public type SendMessageRequest = {
    chatId : Common.ChatId;
    content : Text;
  };

  public type CreateChatRequest = {
    title : Text;
  };
};
