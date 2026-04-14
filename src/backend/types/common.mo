module {
  public type UserId = Principal;
  public type ChatId = Text;
  public type MessageId = Text;
  public type Timestamp = Int;

  public type Role = { #user; #assistant };
};
