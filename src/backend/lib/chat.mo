import Map "mo:core/Map";
import List "mo:core/List";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Text "mo:core/Text";
import Common "../types/common";
import Types "../types/chat";

module {
  // Generate a simple text ID from principal + counter
  public func generateId(prefix : Text, counter : Nat) : Text {
    prefix # "-" # counter.toText();
  };

  // Create a new chat record
  public func createChat(
    id : Common.ChatId,
    userId : Common.UserId,
    title : Text,
    now : Common.Timestamp,
  ) : Types.Chat {
    { id; userId; title; createdAt = now };
  };

  // Create a new message record
  public func createMessage(
    id : Common.MessageId,
    chatId : Common.ChatId,
    role : Common.Role,
    content : Text,
    now : Common.Timestamp,
  ) : Types.Message {
    { id; chatId; role; content; createdAt = now };
  };

  // Convert Chat to ChatSummary (API boundary)
  public func toChatSummary(chat : Types.Chat) : Types.ChatSummary {
    { id = chat.id; title = chat.title; createdAt = chat.createdAt };
  };

  // Convert Message to MessageView (API boundary)
  public func toMessageView(msg : Types.Message) : Types.MessageView {
    { id = msg.id; chatId = msg.chatId; role = msg.role; content = msg.content; createdAt = msg.createdAt };
  };

  // Get all chats for a user, sorted by createdAt descending
  public func getUserChats(
    chats : Map.Map<Common.ChatId, Types.Chat>,
    userId : Common.UserId,
  ) : [Types.ChatSummary] {
    let userChats = chats.entries()
      .filter(func(entry : (Common.ChatId, Types.Chat)) : Bool {
        Principal.equal(entry.1.userId, userId)
      })
      .map(func(entry : (Common.ChatId, Types.Chat)) : Types.ChatSummary {
        toChatSummary(entry.1)
      })
      .toArray();
    // Sort by createdAt descending
    userChats.sort(func(a : Types.ChatSummary, b : Types.ChatSummary) : { #less; #equal; #greater } {
      if (a.createdAt > b.createdAt) { #less }
      else if (a.createdAt < b.createdAt) { #greater }
      else { #equal }
    });
  };

  // Get messages for a chat, verifying ownership
  public func getChatMessages(
    chats : Map.Map<Common.ChatId, Types.Chat>,
    messages : Map.Map<Common.ChatId, List.List<Types.Message>>,
    chatId : Common.ChatId,
    caller : Common.UserId,
  ) : [Types.MessageView] {
    assertChatOwner(chats, chatId, caller);
    switch (messages.get(chatId)) {
      case null { [] };
      case (?msgList) {
        msgList.map<Types.Message, Types.MessageView>(toMessageView).toArray();
      };
    };
  };

  // Verify that caller owns the chat
  public func assertChatOwner(
    chats : Map.Map<Common.ChatId, Types.Chat>,
    chatId : Common.ChatId,
    caller : Common.UserId,
  ) {
    switch (chats.get(chatId)) {
      case null { Runtime.trap("Chat not found") };
      case (?chat) {
        if (not Principal.equal(chat.userId, caller)) {
          Runtime.trap("Unauthorized: You do not own this chat");
        };
      };
    };
  };

  // Build OpenAI messages array JSON from conversation history
  public func buildOpenAIMessagesJson(msgs : [Types.MessageView]) : Text {
    let systemMsg = "{\"role\":\"system\",\"content\":\"You are SAION, a helpful AI assistant. Be clear, friendly, and helpful. Explain step by step when needed and keep responses easy to understand.\"}";
    let msgParts = msgs.map(func(m) {
      let roleStr = switch (m.role) {
        case (#user) { "user" };
        case (#assistant) { "assistant" };
      };
      // Escape content: replace backslashes, then double-quotes, then newlines
      let e1 = m.content.replace(#text("\\"), "\\\\");
      let e2 = e1.replace(#text("\""), "\\\"");
      let e3 = e2.replace(#text("\n"), "\\n");
      let e4 = e3.replace(#text("\r"), "\\r");
      let escaped = e4.replace(#text("\t"), "\\t");
      "{\"role\":\"" # roleStr # "\",\"content\":\"" # escaped # "\"}";
    });
    let allParts = Array.singleton(systemMsg).concat(msgParts);
    let joined = allParts.foldLeft("", func(acc, part) {
      if (acc == "") { part } else { acc # "," # part }
    });
    "[" # joined # "]";
  };
};
