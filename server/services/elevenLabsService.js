const PLACEHOLDERS = new Set(["", "your_elevenlabs_api_key", "undefined", "null"]);
const DEFAULT_VOICE_ID = "Xb7hH8MSUJpSbSDYk0k2";
const MAX_CACHE_ENTRIES = 60;
const audioCache = new Map();

function isElevenLabsConfigured() {
  const key = (process.env.ELEVENLABS_API_KEY || "").trim();
  return Boolean(key && !PLACEHOLDERS.has(key));
}

class KeyNotSetError extends Error {
  constructor(message = "ELEVENLABS_API_KEY key not set") {
    super(message);
    this.name = "KeyNotSetError";
    this.code = "KEY_NOT_SET";
  }
}

const TELUGU_WORDS_TTS = {
  "0": "సున్నా",
  "1": "ఒకటి",
  "2": "రెండు",
  "3": "మూడు",
  "4": "నాలుగు",
  "5": "ఐదు",
  "6": "ఆరు",
  "7": "ఏడు",
  "8": "ఎనిమిది",
  "9": "తొమ్మిది",
  "10": "పది",
  "11": "పదకొండు",
  "12": "పన్నెండు"
};

function normalizeTeluguNumbersForTTS(text) {
  return String(text).replace(/\b(\d{1,2})\b/g, (match) => {
    return TELUGU_WORDS_TTS[match] || match;
  });
}

async function generateSpeech(text) {
  if (!isElevenLabsConfigured()) {
    throw new KeyNotSetError("ELEVENLABS_API_KEY key not set");
  }

  const spokenText = normalizeTeluguNumbersForTTS(text);
  const voiceId = (process.env.ELEVENLABS_VOICE_ID || "").trim() || DEFAULT_VOICE_ID;
  const cacheKey = `${voiceId}:${spokenText}`;
  if (audioCache.has(cacheKey)) {
    return audioCache.get(cacheKey);
  }

  const { ElevenLabsClient } = require("@elevenlabs/elevenlabs-js");
  const client = new ElevenLabsClient({
    apiKey: process.env.ELEVENLABS_API_KEY.trim()
  });

  const audioStream = await client.textToSpeech.convert(voiceId, {
    text: spokenText,
    modelId: "eleven_v3",
    languageCode: "te",
    outputFormat: "mp3_44100_128",
    voiceSettings: {
      stability: 0.55,
      similarityBoost: 0.75,
      speed: 0.92
    }
  });

  const chunks = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);

  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    audioCache.delete(oldestKey);
  }
  audioCache.set(cacheKey, buffer);

  return buffer;
}

module.exports = {
  generateSpeech,
  isElevenLabsConfigured,
  KeyNotSetError
};
