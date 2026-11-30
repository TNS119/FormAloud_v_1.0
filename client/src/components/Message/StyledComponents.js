import styled from "styled-components";

export const MessageRow = styled.div`
  display: flex;
  justify-content: ${(props) => (props.$isUser ? "flex-end" : "flex-start")};
  margin-bottom: 10px;
`;

export const MessageBubble = styled.div`
  max-width: 82%;
  padding: 10px 14px;
  border-radius: ${(props) =>
    props.$isUser ? "14px 14px 4px 14px" : "14px 14px 14px 4px"};
  background-color: ${(props) => (props.$isUser ? "#0f766e" : "#ffffff")};
  color: ${(props) => (props.$isUser ? "#ffffff" : "#0f172a")};
  border: ${(props) => (props.$isUser ? "none" : "1px solid #e2e8f0")};
  font-size: 14px;
  line-height: 1.5;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
  word-break: break-word;
`;

export const SenderLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 3px;
  opacity: 0.75;
`;
