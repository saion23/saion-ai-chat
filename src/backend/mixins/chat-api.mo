import Map "mo:core/Map";
import List "mo:core/List";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Common "../types/common";
import Types "../types/chat";
import ChatLib "../lib/chat";

mixin (
  accessControlState : AccessControl.AccessControlState,
  chats : Map.Map<Common.ChatId, Types.Chat>,
  messages : Map.Map<Common.ChatId, List.List<Types.Message>>,
) {
  var chatCounter : Nat = 0;
  var messageCounter : Nat = 0;
  stable var apiKey : Text = "";

  // HTTP transform callback required by the IC for HTTP outcalls
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // Admin-only: set the OpenAI API key (call this after deploy)
  public shared ({ caller }) func setApiKey(key : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
      Runtime.trap("Unauthorized: Only admin can set the API key");
    };
    apiKey := key;
  };

  // Create a new chat
  public shared ({ caller }) func createChat(req : Types.CreateChatRequest) : async Types.ChatSummary {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to create a chat");
    };
    chatCounter += 1;
    let id = ChatLib.generateId("chat", chatCounter);
    let now = Time.now();
    let chat = ChatLib.createChat(id, caller, req.title, now);
    chats.add(id, chat);
    ChatLib.toChatSummary(chat);
  };

  // List all chats for the current user
  public query ({ caller }) func listChats() : async [Types.ChatSummary] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to list chats");
    };
    ChatLib.getUserChats(chats, caller);
  };

  // Get all messages for a chat (must be owner)
  public query ({ caller }) func getChatMessages(chatId : Common.ChatId) : async [Types.MessageView] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to view messages");
    };
    ChatLib.getChatMessages(chats, messages, chatId, caller);
  };

  // Delete a chat and all its messages
  public shared ({ caller }) func deleteChat(chatId : Common.ChatId) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to delete a chat");
    };
    ChatLib.assertChatOwner(chats, chatId, caller);
    chats.remove(chatId);
    messages.remove(chatId);
  };

  // Update the title of a chat (must be owner)
  public shared ({ caller }) func updateChatTitle(chatId : Common.ChatId, title : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to update a chat");
    };
    ChatLib.assertChatOwner(chats, chatId, caller);
    switch (chats.get(chatId)) {
      case null { Runtime.trap("Chat not found") };
      case (?chat) {
        let updated = { id = chat.id; userId = chat.userId; title; createdAt = chat.createdAt };
        chats.remove(chatId);
        chats.add(chatId, updated);
      };
    };
  };

  // Send a message to AI and store both user and AI messages; returns AI response
  public shared ({ caller }) func sendMessage(req : Types.SendMessageRequest) : async Types.MessageView {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Must be logged in to send messages");
    };
    ChatLib.assertChatOwner(chats, req.chatId, caller);

    let now = Time.now();

    // Store user message
    messageCounter += 1;
    let userMsgId = ChatLib.generateId("msg", messageCounter);
    let userMsg = ChatLib.createMessage(userMsgId, req.chatId, #user, req.content, now);
    switch (messages.get(req.chatId)) {
      case null {
        let msgList = List.empty<Types.Message>();
        msgList.add(userMsg);
        messages.add(req.chatId, msgList);
      };
      case (?msgList) {
        msgList.add(userMsg);
      };
    };

    // Build conversation history for context
    let history = switch (messages.get(req.chatId)) {
      case null { [] };
      case (?msgList) {
        msgList.map<Types.Message, Types.MessageView>(ChatLib.toMessageView).toArray();
      };
    };

    // Call OpenAI API via http-outcalls
    let openAiBody = "{\"model\":\"gpt-4o-mini\",\"messages\":" # ChatLib.buildOpenAIMessagesJson(history) # "}";
    let currentApiKey = apiKey;

    let aiResponseText = try {
      await OutCall.httpPostRequest(
        "https://api.openai.com/v1/chat/completions",
        [
          { name = "Authorization"; value = "Bearer " # currentApiKey },
          { name = "Content-Type"; value = "application/json" },
        ],
        openAiBody,
        transform,
      );
    } catch (e) {
      "Error: Failed to contact AI service. Please try again.";
    };

    // Store AI response message
    let aiNow = Time.now();
    messageCounter += 1;
    let aiMsgId = ChatLib.generateId("msg", messageCounter);
    let aiMsg = ChatLib.createMessage(aiMsgId, req.chatId, #assistant, aiResponseText, aiNow);
    switch (messages.get(req.chatId)) {
      case null {
        let msgList = List.empty<Types.Message>();
        msgList.add(aiMsg);
        messages.add(req.chatId, msgList);
      };
      case (?msgList) {
        msgList.add(aiMsg);
      };
    };

    ChatLib.toMessageView(aiMsg);
  };
};
