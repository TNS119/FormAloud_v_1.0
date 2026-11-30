const PLACEHOLDERS = new Set(["", "your_groq_api_key", "undefined", "null"]);

function isGroqConfigured() {
  const key = (process.env.GROQ_API_KEY || "").trim();
  return Boolean(key && !PLACEHOLDERS.has(key));
}

function getGroqClient() {
  if (!isGroqConfigured()) return null;
  const Groq = require("groq-sdk");
  return new Groq({ apiKey: process.env.GROQ_API_KEY.trim() });
}

const DIGIT_WORDS = {
  zero: "0", oh: "0", o: "0",
  one: "1", two: "2", three: "3", four: "4", five: "5",
  six: "6", seven: "7", eight: "8", nine: "9",
  "సున్నా": "0", "ఒకటి": "1", "రెండు": "2", "మూడు": "3", "నాలుగు": "4",
  "ఐదు": "5", "ఆరు": "6", "ఏడు": "7", "ఎనిమిది": "8", "తొమ్మిది": "9"
};

const MONTHS = {
  january: "01", jan: "01", "జనవరి": "01",
  february: "02", feb: "02", "ఫిబ్రవరి": "02",
  march: "03", mar: "03", "మార్చి": "03",
  april: "04", apr: "04", "ఏప్రిల్": "04",
  may: "05", "మే": "05",
  june: "06", jun: "06", "జూన్": "06",
  july: "07", jul: "07", "జూలై": "07",
  august: "08", aug: "08", "ఆగస్టు": "08",
  september: "09", sep: "09", sept: "09", "సెప్టెంబర్": "09",
  october: "10", oct: "10", "అక్టోబర్": "10",
  november: "11", nov: "11", "నవంబర్": "11",
  december: "12", dec: "12", "డిసెంబర్": "12"
};

function extractDigits(text) {
  const tokens = text.toLowerCase().split(/[\s,.-]+/);
  let out = "";
  for (const token of tokens) {
    if (DIGIT_WORDS[token] !== undefined) {
      out += DIGIT_WORDS[token];
    } else {
      out += token.replace(/\D/g, "");
    }
  }
  return out;
}

function normalizeDate(text) {
  const numericMatch = text.match(/(\d{1,2})[\s/\-.](\d{1,2})[\s/\-.](\d{4})/);
  if (numericMatch) {
    const dd = numericMatch[1].padStart(2, "0");
    const mm = numericMatch[2].padStart(2, "0");
    const yyyy = numericMatch[3];
    if (Number(dd) >= 1 && Number(dd) <= 31 && Number(mm) >= 1 && Number(mm) <= 12) {
      return `${dd}-${mm}-${yyyy}`;
    }
  }

  const parts = text.toLowerCase().replace(/[,]/g, " ").split(/\s+/).filter(Boolean);
  let day = null;
  let month = null;
  let year = null;
  for (const part of parts) {
    if (MONTHS[part]) {
      month = MONTHS[part];
    } else if (/^\d{4}$/.test(part)) {
      year = part;
    } else if (/^\d{1,2}(st|nd|rd|th)?$/.test(part)) {
      const num = part.replace(/\D/g, "");
      if (!day && Number(num) >= 1 && Number(num) <= 31) {
        day = num.padStart(2, "0");
      }
    }
  }
  if (day && month && year) {
    return `${day}-${month}-${year}`;
  }
  return null;
}

const TELUGU_NUMBER_WORDS = {
  0: "సున్నా",
  1: "ఒక",
  2: "రెండు",
  3: "మూడు",
  4: "నాలుగు",
  5: "ఐదు",
  6: "ఆరు",
  7: "ఏడు",
  8: "ఎనిమిది",
  9: "తొమ్మిది",
  10: "పది",
  11: "పదకొండు",
  12: "పన్నెండు"
};

function toTeluguNumberWord(n) {
  return TELUGU_NUMBER_WORDS[n] || String(n);
}

const FIELD_TELUGU_PROMPTS = {
  name: "మీ పూర్తి పేరు చెప్పండి.",
  fatherName: "మీ తండ్రి లేదా భర్త పేరు చెప్పండి.",
  dateOfBirth: "మీ పుట్టిన తేదీ (రోజు, నెల, సంవత్సరం) చెప్పండి.",
  address: "మీ పూర్తి చిరునామా చెప్పండి.",
  municipality: "మీ మున్సిపాలిటీ లేదా మండలం పేరు చెప్పండి.",
  mobile: "మీ పది అంకెల మొబైల్ నంబర్ చెప్పండి.",
  emergencyContactName: "అత్యవసర సమయంలో సంప్రదించాల్సిన వ్యక్తి పేరు చెప్పండి.",
  emergencyContactNumber: "ఆ వ్యక్తి పది అంకెల మొబైల్ నంబర్ చెప్పండి.",
  relation: "ఆ వ్యక్తితో మీ సంబంధం ఏమిటి?"
};

function detectConversationalIntent(text, field) {
  const lower = (text || "").trim().toLowerCase();
  const nextPrompt = FIELD_TELUGU_PROMPTS[field] || "దయచేసి మీ వివరాలు చెప్పండి.";

  if (/^(hi|hello|hey|namaste|namaskaram|నమస్కారం|హలో|హాయ్)[!.,\s]*$/i.test(lower)) {
    return `నమస్కారం! నేను FormAloud సహాయకుడిని. ఫారం నింపడానికి మీకు సహాయం చేస్తాను. ఇప్పుడు దయచేసి ${nextPrompt}`;
  }
  if (/(how are you|ela unnaru|ఎలా ఉన్నారు|బాగున్నారా)/i.test(lower)) {
    return `నేను చాలా బాగున్నాను, ధన్యవాదాలు! మనం ఫారం పూర్తి చేద్దాం. ఇప్పుడు దయచేసి ${nextPrompt}`;
  }
  if (/(what to do|what should i do|help|how does this work|ఏం చేయాలి|ఎలా నింపాలి|సహాయం)/i.test(lower)) {
    return `మీరు ప్రతి ప్రశ్నకు తెలుగులో లేదా ఇంగ్లీష్‌లో సమాధానం చెబితే చాలు, ఫారం దానంతట అదే నిండిపోతుంది. ఇప్పుడు దయచేసి ${nextPrompt}`;
  }
  return null;
}

/**
 * Deterministic fallback extractor when GROQ_API_KEY is not configured.
 */
function fallbackExtract(field, answer) {
  const cleaned = (answer || "").trim();
  const baseMeta = {
    keyNotSet: true,
    fallback: true
  };

  if (!cleaned) {
    return { ...baseMeta, valid: false, value: "", reason: "Empty response" };
  }

  const conversationalReply = detectConversationalIntent(cleaned, field);
  if (conversationalReply) {
    return {
      ...baseMeta,
      valid: false,
      isConversational: true,
      reply: conversationalReply,
      value: "",
      reason: "Conversational message"
    };
  }

  if (field === "mobile" || field === "emergencyContactNumber") {
    const digits = extractDigits(cleaned);
    if (digits.length === 10) {
      return { ...baseMeta, valid: true, isConversational: false, reply: "", value: digits, reason: "" };
    }
    const reply =
      digits.length === 0
        ? `మొబైల్ నంబర్ స్పష్టంగా వినిపించలేదు. దయచేసి ${FIELD_TELUGU_PROMPTS[field]}`
        : digits.length < 10
        ? `మీరు కేవలం ${toTeluguNumberWord(digits.length)} అంకెలే చెప్పారు. దయచేసి పూర్తి పది అంకెల మొబైల్ నంబర్ చెప్పండి.`
        : `మీరు ${toTeluguNumberWord(digits.length)} అంకెలు చెప్పారు. దయచేసి సరిగ్గా పది అంకెల మొబైల్ నంబర్ మాత్రమే చెప్పండి.`;
    return {
      ...baseMeta,
      valid: false,
      isConversational: false,
      reply,
      value: "",
      reason: `Expected 10 digits, got ${digits.length}`
    };
  }

  if (field === "dateOfBirth") {
    const formatted = normalizeDate(cleaned);
    if (formatted) {
      return { ...baseMeta, valid: true, isConversational: false, reply: "", value: formatted, reason: "" };
    }
    return {
      ...baseMeta,
      valid: false,
      isConversational: false,
      reply: "పుట్టిన తేదీ స్పష్టంగా అర్థం కాలేదు. దయచేసి రోజు, నెల, సంవత్సరం రూపంలో (ఉదాహరణకు 23 జూలై 1994) చెప్పండి.",
      value: "",
      reason: "Could not determine DD-MM-YYYY date."
    };
  }

  if (cleaned.length < 2) {
    return {
      ...baseMeta,
      valid: false,
      isConversational: false,
      reply: `సమాధానం చాలా చిన్నదిగా ఉంది. దయచేసి ${FIELD_TELUGU_PROMPTS[field] || "మీ వివరాలు చెప్పండి."}`,
      value: "",
      reason: "Response too short."
    };
  }

  return { ...baseMeta, valid: true, isConversational: false, reply: "", value: cleaned, reason: "" };
}

function validateResponse(data) {
  if (typeof data.valid !== "boolean") {
    throw new Error("Missing valid boolean in LLM response");
  }
  if (typeof data.value !== "string") {
    data.value = "";
  }
  return {
    valid: data.valid,
    isConversational: Boolean(data.isConversational),
    reply: typeof data.reply === "string" ? data.reply : "",
    value: data.value,
    reason: typeof data.reason === "string" ? data.reason : "",
    keyNotSet: false,
    fallback: false
  };
}

async function extractAnswer(field, answer) {
  const client = getGroqClient();
  if (!client) {
    return fallbackExtract(field, answer);
  }

  const nextPrompt = FIELD_TELUGU_PROMPTS[field] || "దయచేసి మీ వివరాలు చెప్పండి.";

  const prompt = `You are a friendly, intelligent Telugu voice form-filling assistant.

Your task is to extract ONLY the requested field from the user's spoken response, OR handle conversational/greeting/help messages smoothly in Telugu while guiding the user back to the current form question.

Requested Field: ${field}
Current Question in Telugu: ${nextPrompt}
User Response: ${answer}

Rules:
1. If the user says a greeting, chitchat, or asks what to do (e.g. "hi", "hello", "how are you", "what to do", "help", "నమస్కారం", "ఎలా ఉన్నారు", "ఏం చేయాలి"), DO NOT treat it as the form value. Instead, respond warmly in natural Telugu answering them briefly and guiding them back to the current question (${nextPrompt}):
{
  "valid": false,
  "isConversational": true,
  "reply": "<warm, natural Telugu response + re-ask current question>",
  "value": "",
  "reason": "Conversational message"
}
2. Never invent, assume, or guess missing information.
3. Use only the information explicitly spoken by the user.
4. For dateOfBirth, normalize to DD-MM-YYYY. If day, month, or year is missing, set valid: false and provide a helpful Telugu "reply" asking for full day, month, and year.
5. For mobile or emergencyContactNumber, extract digits only and require exactly 10 digits. If fewer than 10 digits are spoken (e.g. 6 digits), set valid: false and set "reply" in Telugu specifically stating how many digits were heard using Telugu number words (e.g. "మీరు కేవలం ఆరు అంకెలే చెప్పారు. దయచేసి పూర్తి పది అంకెల మొబైల్ నంబర్ చెప్పండి."). Always write numbers in Telugu words (ఒకటి, రెండు, ఆరు, తొమ్మిది, పది) rather than Arabic digits (1, 2, 6, 9, 10) inside "reply" so Telugu voice pronounces them in Telugu.
6. If the user says something off-topic, unnecessary, or unclear for the requested field, DO NOT just say "I didn't understand" — set valid: false and write a dynamic, polite Telugu "reply" acknowledging the mistake/off-topic remark and guiding them right back to ${nextPrompt}.
7. Otherwise return ONLY the extracted value in Telugu (or digits/DD-MM-YYYY for numbers/dates) without explanations or extra sentences:
{
  "valid": true,
  "isConversational": false,
  "reply": "",
  "value": "...",
  "reason": ""
}
If the answer is incomplete or invalid (and not conversational), return:
{
  "valid": false,
  "isConversational": false,
  "reply": "<dynamic helpful Telugu retry prompt guiding back to the field>",
  "value": "",
  "reason": "Invalid Answer"
}
Respond ONLY with valid JSON.`;

  try {
    const completion = await client.chat.completions.create({
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are an information extraction AI. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const data = JSON.parse(completion.choices[0].message.content);
    return validateResponse(data);
  } catch (err) {
    console.error("Groq extraction failed, using local fallback:", err.message);
    const fb = fallbackExtract(field, answer);
    fb.keyNotSet = false;
    return fb;
  }
}

module.exports = {
  extractAnswer,
  isGroqConfigured
};
