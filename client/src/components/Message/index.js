import { MessageRow, MessageBubble, SenderLabel } from "./StyledComponents";

const Message = ({ messageContent }) => {
  const { sender, text } = messageContent;
  const isUser = sender === "user";

  return (
    <MessageRow $isUser={isUser}>
      <MessageBubble $isUser={isUser}>
        <SenderLabel>{isUser ? "You" : "FormAloud Assistant"}</SenderLabel>
        <div>{text}</div>
      </MessageBubble>
    </MessageRow>
  );
};

export default Message;
