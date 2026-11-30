import { useState, useEffect, useRef } from "react";
import { FaMicrophone, FaStop, FaPrint, FaPaperPlane } from "react-icons/fa";
import { VscDebugRestart } from "react-icons/vsc";
import Message from "../Message";
import { speak, stopSpeaking, prefetchSpeech } from "../../services/speechService";
import {
  listen,
  stopListening,
  isSpeechRecognitionSupported
} from "../../services/speechRecognition";
import {
  OuterContainer,
  HeaderBar,
  BrandGroup,
  Heading,
  SubTitle,
  StatusGroup,
  StatusPill,
  InnerContainer,
  FormSection,
  FormHeaderActions,
  PrintButton,
  FormHeading,
  FormSubHeading,
  FillingField,
  FieldRow,
  FieldLabelGroup,
  TeluguSubLabel,
  Inputs,
  FormPara,
  FormEnd,
  ConvoSection,
  CountHeading,
  StateBadge,
  MessagesContainer,
  ControlsBar,
  VoiceButton,
  SecondaryButton,
  ManualInputForm,
  ManualInput,
  ManualSendButton,
  ResultContainer,
  QuestionsStatus
} from "./StyledComponents";

const RAW_API_BASE = (process.env.REACT_APP_API_URL || "").trim();
const API_BASE =
  RAW_API_BASE && !RAW_API_BASE.startsWith("http")
    ? `https://${RAW_API_BASE}`
    : RAW_API_BASE;

const QUESTIONS = [
  {
    id: 1,
    field: "name",
    label: "Name of Candidate",
    teluguLabel: "అభ్యర్థి పేరు",
    question: "మీ పూర్తి పేరు చెప్పండి."
  },
  {
    id: 2,
    field: "fatherName",
    label: "Father / Husband's Name",
    teluguLabel: "తండ్రి / భర్త పేరు",
    question: "మీ తండ్రి లేదా భర్త పేరు చెప్పండి."
  },
  {
    id: 3,
    field: "dateOfBirth",
    label: "Date of Birth",
    teluguLabel: "పుట్టిన తేదీ",
    question: "మీ పుట్టిన తేదీ చెప్పండి. మీ పుట్టిన తేదీని రోజు, నెల, సంవత్సరం రూపంలో చెప్పండి."
  },
  {
    id: 4,
    field: "address",
    label: "Address",
    teluguLabel: "పూర్తి చిరునామా",
    question: "మీ పూర్తి చిరునామా చెప్పండి."
  },
  {
    id: 5,
    field: "municipality",
    label: "Municipal / Mandal",
    teluguLabel: "మున్సిపాలిటీ / మండలం",
    question: "మీ మున్సిపాలిటీ లేదా మండలం పేరు చెప్పండి."
  },
  {
    id: 6,
    field: "mobile",
    label: "Cell No",
    teluguLabel: "మొబైల్ నంబర్",
    isDigit: true,
    question: "మీ మొబైల్ నంబర్ చెప్పండి. మీ మొబైల్ నంబర్‌ను ఒక్కో అంకెగా చెప్పండి."
  },
  {
    id: 7,
    field: "emergencyContactName",
    label: "Emergency Contact Name",
    teluguLabel: "అత్యవసర సంప్రదింపు వ్యక్తి పేరు",
    question: "అత్యవసర సమయంలో సంప్రదించాల్సిన వ్యక్తి పేరు చెప్పండి."
  },
  {
    id: 8,
    field: "emergencyContactNumber",
    label: "Emergency Contact No",
    teluguLabel: "అత్యవసర మొబైల్ నంబర్",
    isDigit: true,
    question: "ఆ వ్యక్తి మొబైల్ నంబర్ చెప్పండి."
  },
  {
    id: 9,
    field: "relation",
    label: "Relation",
    teluguLabel: "సంబంధం",
    question: "ఆ వ్యక్తితో మీ సంబంధం ఏమిటి?"
  }
];

const INITIAL_MESSAGE = {
  id: 1,
  sender: "bot",
  text: "నమస్కారం, ఫారం నింపడానికి మైక్ నొక్కండి (Press Start Voice to begin)."
};

const HomePage = () => {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [manualText, setManualText] = useState("");
  const [health, setHealth] = useState({
    checked: false,
    groqConfigured: false,
    elevenLabsConfigured: false
  });

  const messageEndRef = useRef(null);
  const sessionRef = useRef(0);

  useEffect(() => {
    fetch(`${API_BASE}/api/health`)
      .then((res) => res.json())
      .then((data) => {
        setHealth({
          checked: true,
          groqConfigured: Boolean(data.groqConfigured),
          elevenLabsConfigured: Boolean(data.elevenLabsConfigured)
        });
      })
      .catch(() => {
        setHealth({
          checked: true,
          groqConfigured: false,
          elevenLabsConfigured: false
        });
      });
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }, [messages]);

  const appendMessage = (sender, text) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, sender, text }
    ]);
  };

  const sendAnswer = async (field, answer) => {
    try {
      const response = await fetch(`${API_BASE}/api/extract-answer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ field, answer })
      });
      return await response.json();
    } catch (_) {
      return {
        valid: false,
        value: "",
        reason: "Unable to connect to server."
      };
    }
  };

  const speakAndShow = async (text, sessionId, displayText = text) => {
    if (sessionRef.current !== sessionId) return;
    setIsSpeaking(true);
    await speak(text, {
      onReady: () => {
        if (sessionRef.current === sessionId) {
          appendMessage("bot", displayText);
        }
      }
    });
    if (sessionRef.current === sessionId) {
      setIsSpeaking(false);
    }
  };

  const handleParsedAnswer = async (
    transcript,
    index,
    retries,
    currentFormData,
    sessionId
  ) => {
    if (sessionRef.current !== sessionId) return;
    const current = QUESTIONS[index];

    appendMessage("user", transcript);
    setLoading(true);
    const result = await sendAnswer(current.field, transcript);
    if (sessionRef.current !== sessionId) return;
    setLoading(false);

    if (result.isConversational && result.reply) {
      await speakAndShow(result.reply, sessionId);
      if (sessionRef.current !== sessionId) return;
      return processQuestion(index, retries, currentFormData, sessionId, true);
    }

    if (result.valid) {
      const updatedFormData = {
        ...currentFormData,
        [current.field]: result.value
      };
      setFormData(updatedFormData);
      setCurrentQuestion(index + 1);

      await new Promise((resolve) => setTimeout(resolve, 250));
      return processQuestion(index + 1, 0, updatedFormData, sessionId);
    }

    if (retries < 2) {
      const retryMsg =
        result.reply ||
        `క్షమించండి. నాకు అర్థం కాలేదు. దయచేసి ${current.question}`;
      await speakAndShow(retryMsg, sessionId);
      return processQuestion(index, retries + 1, currentFormData, sessionId, true);
    }

    const skipMsg = "మూడు ప్రయత్నాలు పూర్తయ్యాయి. తదుపరి ప్రశ్నకు వెళ్తున్నాను.";
    await speakAndShow(skipMsg, sessionId);
    setCurrentQuestion(index + 1);
    return processQuestion(index + 1, 0, currentFormData, sessionId);
  };

  const processQuestion = async (
    index = 0,
    retries = 0,
    currentFormData = formData,
    sessionId = sessionRef.current,
    skipPrompt = false
  ) => {
    if (sessionRef.current !== sessionId) return;

    if (index >= QUESTIONS.length) {
      setFormData(currentFormData);
      const summary = "ధన్యవాదాలు. మీ ఫారం విజయవంతంగా పూర్తయింది.";
      await speakAndShow(
        summary,
        sessionId,
        "ఫారం పూర్తయింది. మీ వివరాలు ఎడమవైపు చూపబడ్డాయి. " + summary
      );
      return;
    }

    const current = QUESTIONS[index];
    if (QUESTIONS[index + 1]) {
      prefetchSpeech(QUESTIONS[index + 1].question);
    }

    if (!skipPrompt) {
      await speakAndShow(current.question, sessionId);
      if (sessionRef.current !== sessionId) return;
    }

    if (!isSpeechRecognitionSupported()) {
      appendMessage(
        "bot",
        "ఈ బ్రౌజర్‌లో మైక్రోఫోన్ గుర్తింపు అందుబాటులో లేదు. దయచేసి క్రింది టెక్స్ట్ బాక్స్‌లో సమాధానం టైప్ చేయండి."
      );
      return;
    }

    try {
      setIsListening(true);
      const transcript = await listen(Boolean(current.isDigit));
      setIsListening(false);

      if (sessionRef.current !== sessionId || transcript === "INTERRUPTED") {
        return;
      }

      if (!transcript) {
        appendMessage("user", "(మాట వినిపించలేదు / No speech detected)");
        if (retries < 2) {
          const noSpeechMsg = `మీ మాట వినిపించలేదు. దయచేసి ${current.question}`;
          await speakAndShow(noSpeechMsg, sessionId);
          return processQuestion(index, retries + 1, currentFormData, sessionId, true);
        }
        const skipMsg = "మూడు ప్రయత్నాలు పూర్తయ్యాయి. తదుపరి ప్రశ్నకు వెళ్తున్నాను.";
        await speakAndShow(skipMsg, sessionId);
        setCurrentQuestion(index + 1);
        return processQuestion(index + 1, 0, currentFormData, sessionId);
      }

      return handleParsedAnswer(
        transcript,
        index,
        retries,
        currentFormData,
        sessionId
      );
    } catch (err) {
      setIsListening(false);
      setLoading(false);
      appendMessage(
        "bot",
        "మైక్రోఫోన్ సమస్య ఏర్పడింది. మీరు క్రింది బాక్స్‌లో సమాధానం టైప్ చేయవచ్చు."
      );
    }
  };

  const handleStartVoice = () => {
    if (loading || isSpeaking || isListening) return;
    const nextSession = sessionRef.current + 1;
    sessionRef.current = nextSession;
    processQuestion(currentQuestion, 0, formData, nextSession);
  };

  const handleStop = () => {
    sessionRef.current += 1;
    stopSpeaking();
    stopListening();
    setIsSpeaking(false);
    setIsListening(false);
    setLoading(false);
    appendMessage("user", "అంతరాయం (Stopped)");
  };

  const handleRestart = () => {
    sessionRef.current += 1;
    stopSpeaking();
    stopListening();
    setIsSpeaking(false);
    setIsListening(false);
    setLoading(false);
    setFormData({});
    setCurrentQuestion(0);
    setManualText("");
    setMessages([INITIAL_MESSAGE]);
  };

  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const trimmed = manualText.trim();
    if (!trimmed || loading || currentQuestion >= QUESTIONS.length) return;
    setManualText("");
    const nextSession = sessionRef.current + 1;
    sessionRef.current = nextSession;
    stopSpeaking();
    stopListening();
    setIsSpeaking(false);
    setIsListening(false);
    await handleParsedAnswer(
      trimmed,
      currentQuestion,
      0,
      formData,
      nextSession
    );
  };

  const activeField = QUESTIONS[currentQuestion]?.field;
  const isComplete = currentQuestion >= QUESTIONS.length;

  return (
    <OuterContainer>
      <HeaderBar className="no-print">
        <BrandGroup>
          <Heading>FormAloud</Heading>
          <SubTitle>
            Voice-First Telugu Citizen Form Assistant (Public Infrastructure &amp; Civic Services)
          </SubTitle>
        </BrandGroup>
        <StatusGroup>
          <StatusPill $ok={health.groqConfigured}>
            {health.groqConfigured
              ? "Groq LLM: Connected"
              : "Groq API key not set (Local Parser Active)"}
          </StatusPill>
          <StatusPill $ok={health.elevenLabsConfigured}>
            {health.elevenLabsConfigured
              ? "ElevenLabs TTS: Connected"
              : "ElevenLabs key not set (Browser Voice Active)"}
          </StatusPill>
        </StatusGroup>
      </HeaderBar>

      <InnerContainer>
        <FormSection>
          <FormHeaderActions className="no-print">
            <PrintButton type="button" onClick={() => window.print()}>
              <FaPrint /> Print / Save PDF
            </PrintButton>
          </FormHeaderActions>

          <FormHeading>
            GOVERNMENT OF TELANGANA
            <br />
            WOMEN, CHILDREN, DISABLED AND SENIOR CITIZENS DEPARTMENT
            <br />
            తెలంగాణ ప్రభుత్వం — మహిళా, శిశు, వికలాంగుల మరియు వయోవృద్ధుల సంక్షేమ శాఖ
          </FormHeading>
          <FormSubHeading>
            OFFICE OF THE DISTRICT WELFARE OFFICER, SENIOR CITIZENS REGISTRATION FORM
            <br />
            జిల్లా సంక్షేమ అధికారి కార్యాలయం — వయోవృద్ధుల నమోదు పత్రం
          </FormSubHeading>

          <FillingField>
            {QUESTIONS.map((q) => {
              const val = formData[q.field] || "";
              const isActive = activeField === q.field;
              return (
                <FieldRow key={q.id} $active={isActive}>
                  <FieldLabelGroup>
                    <span>
                      {q.id}. {q.label} :
                    </span>
                    <TeluguSubLabel $active={isActive}>
                      {q.teluguLabel}
                    </TeluguSubLabel>
                  </FieldLabelGroup>
                  <Inputs
                    value={val}
                    readOnly
                    $filled={Boolean(val)}
                    $active={isActive}
                    placeholder={isActive ? "Listening for answer..." : ""}
                  />
                </FieldRow>
              );
            })}

            <FormPara>
              I certify that the above information is true to the best of my
              knowledge. Kindly issue my Identity Card through the District
              Senior Citizens Welfare Association.
            </FormPara>
            <FormEnd>Yours faithfully,</FormEnd>
          </FillingField>
        </FormSection>

        <ConvoSection className="no-print">
          <CountHeading>
            <span>Form Chat (Telugu Voice)</span>
            <StateBadge $complete={isComplete}>
              {isComplete ? "Completed" : `Step ${currentQuestion + 1} / ${QUESTIONS.length}`}
            </StateBadge>
          </CountHeading>

          <MessagesContainer>
            {messages.map((each) => (
              <Message key={each.id} messageContent={each} />
            ))}
            <div ref={messageEndRef} />
          </MessagesContainer>

          <ControlsBar>
            <VoiceButton
              type="button"
              onClick={handleStartVoice}
              disabled={loading || isSpeaking || isListening || isComplete}
              $listening={isListening}
            >
              <FaMicrophone />
              {isListening
                ? "Listening..."
                : isSpeaking
                ? "Speaking..."
                : loading
                ? "Extracting..."
                : isComplete
                ? "Form Complete"
                : "Start Voice"}
            </VoiceButton>

            {(isListening || isSpeaking) && (
              <SecondaryButton type="button" onClick={handleStop}>
                <FaStop /> Stop
              </SecondaryButton>
            )}

            <SecondaryButton type="button" onClick={handleRestart}>
              <VscDebugRestart /> Restart
            </SecondaryButton>
          </ControlsBar>

          <ManualInputForm onSubmit={handleManualSubmit}>
            <ManualInput
              type="text"
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              placeholder="Or type Telugu / English answer as fallback..."
              disabled={loading || isComplete}
            />
            <ManualSendButton
              type="submit"
              disabled={loading || isComplete || !manualText.trim()}
            >
              <FaPaperPlane /> Send
            </ManualSendButton>
          </ManualInputForm>

          <ResultContainer>
            <QuestionsStatus $inProgress={!isComplete}>
              {!isComplete
                ? `${QUESTIONS.length} ప్రశ్నలలో ${currentQuestion}వ ప్రశ్న నింపబడింది`
                : "పూర్తయింది"}
            </QuestionsStatus>
          </ResultContainer>
        </ConvoSection>
      </InnerContainer>
    </OuterContainer>
  );
};

export default HomePage;
