import styled, { keyframes } from "styled-components";

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(15, 118, 110, 0.45); }
  70% { box-shadow: 0 0 0 12px rgba(15, 118, 110, 0); }
  100% { box-shadow: 0 0 0 0 rgba(15, 118, 110, 0); }
`;

export const OuterContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f1f5f9;
  padding: 16px 24px 24px;

  @media (max-width: 900px) {
    padding: 12px;
  }
`;

export const HeaderBar = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
`;

export const BrandGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const Heading = styled.h1`
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.02em;
`;

export const SubTitle = styled.p`
  margin: 0;
  font-size: 13px;
  color: #475569;
`;

export const StatusGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
`;

export const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background-color: ${(props) => (props.$ok ? "#dcfce7" : "#fef3c7")};
  color: ${(props) => (props.$ok ? "#166534" : "#92400e")};
  border: 1px solid ${(props) => (props.$ok ? "#86efac" : "#fcd34d")};
`;

export const InnerContainer = styled.div`
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 20px;
  flex: 1;
  min-height: 0;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

export const FormSection = styled.section`
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 24px 28px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;

  @media print {
    border: none;
    box-shadow: none;
    padding: 0;
  }
`;

export const FormHeaderActions = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
`;

export const PrintButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background-color: #f8fafc;
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background-color: #e2e8f0;
  }
`;

export const FormHeading = styled.h2`
  text-align: center;
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  margin: 0 0 6px;
  line-height: 1.4;
`;

export const FormSubHeading = styled.h3`
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  margin: 0 0 18px;
  line-height: 1.45;
  padding-bottom: 12px;
  border-bottom: 2px solid #e2e8f0;
`;

export const FillingField = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

export const FieldRow = styled.label`
  display: grid;
  grid-template-columns: 240px 1fr;
  align-items: center;
  gap: 12px;
  font-size: 13.5px;
  font-weight: 600;
  color: ${(props) => (props.$active ? "#0f766e" : "#1e293b")};

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 4px;
  }
`;

export const FieldLabelGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
`;

export const TeluguSubLabel = styled.span`
  font-size: 12px;
  font-weight: 500;
  color: ${(props) => (props.$active ? "#0f766e" : "#64748b")};
`;

export const Inputs = styled.input`
  width: 100%;
  padding: 8px 10px;
  font-size: 14px;
  border-radius: 6px;
  border: 1px solid ${(props) => (props.$active ? "#0f766e" : "#cbd5e1")};
  background-color: ${(props) =>
    props.$filled ? "#f0fdfa" : props.$active ? "#ffffff" : "#f8fafc"};
  color: #0f172a;
  font-weight: 500;
  outline: none;
`;

export const FormPara = styled.p`
  margin: 14px 0 6px;
  font-size: 13px;
  color: #334155;
  line-height: 1.5;
`;

export const FormEnd = styled.p`
  margin: 10px 0 0;
  text-align: right;
  font-size: 14px;
  font-weight: 600;
  color: #0f172a;
`;

export const ConvoSection = styled.section`
  background-color: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 18px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
  display: flex;
  flex-direction: column;
  height: 78vh;
  min-height: 520px;

  @media (max-width: 960px) {
    height: auto;
    min-height: 460px;
  }
`;

export const CountHeading = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  margin-bottom: 10px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 16px;
  font-weight: 700;
  color: #0f172a;
`;

export const StateBadge = styled.span`
  font-size: 12px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: ${(props) => (props.$complete ? "#dcfce7" : "#e0f2fe")};
  color: ${(props) => (props.$complete ? "#166534" : "#0369a1")};
`;

export const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  background-color: #f8fafc;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
`;

export const ControlsBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 14px 0 8px;
`;

export const VoiceButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 22px;
  border-radius: 999px;
  border: none;
  background-color: ${(props) => (props.$listening ? "#dc2626" : "#0f766e")};
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  opacity: ${(props) => (props.disabled ? 0.55 : 1)};
  animation: ${(props) => (props.$listening ? pulse : "none")} 1.5s infinite;

  &:hover:not(:disabled) {
    filter: brightness(1.06);
  }
`;

export const SecondaryButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 16px;
  border-radius: 999px;
  border: 1px solid #cbd5e1;
  background-color: #ffffff;
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background-color: #f1f5f9;
  }
`;

export const ManualInputForm = styled.form`
  display: flex;
  gap: 8px;
  margin-top: 6px;
`;

export const ManualInput = styled.input`
  flex: 1;
  padding: 9px 12px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  font-size: 13px;
  outline: none;

  &:focus {
    border-color: #0f766e;
  }
`;

export const ManualSendButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 14px;
  border-radius: 8px;
  border: none;
  background-color: #0f172a;
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const ResultContainer = styled.div`
  margin-top: 10px;
  text-align: center;
`;

export const QuestionsStatus = styled.p`
  margin: 0;
  font-size: 13px;
  font-weight: 600;
  color: ${(props) => (props.$inProgress ? "#0f766e" : "#166534")};
`;
