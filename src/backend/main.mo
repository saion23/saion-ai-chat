import Map "mo:core/Map";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import ChatMixin "mixins/chat-api";
import Common "types/common";
import Types "types/chat";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let chats = Map.empty<Common.ChatId, Types.Chat>();
  let messages = Map.empty<Common.ChatId, List.List<Types.Message>>();

  include ChatMixin(accessControlState, chats, messages);
};
