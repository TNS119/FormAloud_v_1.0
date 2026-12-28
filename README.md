# FormAloud

**Voice-First Telugu Form Assistant**

FormAloud is a web application that helps citizens complete the **Government of Telangana Senior Citizens Welfare Association Registration Form** end-to-end by speaking in **Telugu** (or English). Instead of manually typing across fields, users have a guided voice conversation while the form populates in real time and stays ready to print or save as a PDF.

---

## Features

- **Guided Voice-First Workflow:** Walks users step-by-step through all 9 registration fields in Telugu using the browser Web Speech API (`te-IN`) and streams answers directly into the form.
- **Zero-Key Startup & Graceful Fallbacks:** Starts and runs smoothly without requiring any secret API keys. The header displays live connection status badges for Groq and ElevenLabs, switching automatically to built-in local fallbacks when keys are not configured:
  - **Without `GROQ_API_KEY`:** A deterministic local parser handles English and Telugu digit words, `DD-MM-YYYY` date normalization, greetings/help intent detection, and retry prompts.
  - **Without `ELEVENLABS_API_KEY`:** The speech endpoint returns `503` (`keyNotSet: true`) and the client falls back seamlessly to the browser's `window.speechSynthesis` (`te-IN`).
- **Conversational Intent & Dynamic Retry Handling:** Recognizes greetings, small talk, and help requests (such as `"hi"`, `"how are you"`, `"what to do"`, `"నమస్కారం"`, `"ఏం చేయాలి"`), responds politely in Telugu, and guides the user back to the active question. When an answer is incomplete (for example, fewer than 10 mobile digits), it replies with the exact count in Telugu words (`తొమ్మిది`, `పది`, etc.). After 3 attempts on a field, it automatically moves to the next question.
- **Dedicated Digit Mode for Phone Numbers:** Uses continuous recognition with interim results and a 10-second timeout for mobile numbers so users can speak digits naturally.
- **Manual Text Fallback:** Includes an inline input bar so users can type Telugu or English answers whenever a microphone is unavailable or unsupported.
- **Low-Latency Audio Caching & Prefetching:** Caches synthesized audio on both the server (up to 60 entries) and client (up to 40 entries), and prefetches the next question's audio while the user answers the current one.
- **Bilingual Form & Print / PDF Export:** Displays numbered English and Telugu labels side-by-side and formats cleanly for one-click **Print / Save PDF** (hiding chat and header controls during print).
- **Session Controls:** Supports starting, stopping/interrupting mid-speech or mid-listening, and restarting the form at any time.

---

## Form Fields

FormAloud guides users through the following 9 fields:

| # | Field Key | English Label | Telugu Label | Validation / Handling |
|---|-----------|---------------|--------------|-----------------------|
| 1 | `name` | Name of Candidate | అభ్యర్థి పేరు | Text (minimum 2 characters in local fallback) |
| 2 | `fatherName` | Father / Husband's Name | తండ్రి / భర్త పేరు | Text |
| 3 | `dateOfBirth` | Date of Birth | పుట్టిన తేదీ | Normalized to `DD-MM-YYYY` |
| 4 | `address` | Address | పూర్తి చిరునామా | Text |
| 5 | `municipality` | Municipal / Mandal | మున్సిపాలిటీ / మండలం | Text |
| 6 | `mobile` | Cell No | మొబైల్ నంబర్ | Digit mode, exact 10 digits |
| 7 | `emergencyContactName` | Emergency Contact Name | అత్యవసర సంప్రదింపు వ్యక్తి పేరు | Text |
| 8 | `emergencyContactNumber` | Emergency Contact No | అత్యవసర మొబైల్ నంబర్ | Digit mode, exact 10 digits |
| 9 | `relation` | Relation | సంబంధం | Text |

---

## Architecture & Flow

```mermaid
flowchart LR
    U[User Voice / Text] --> FE[React Frontend]
    FE -->|Web Speech API te-IN| SR[speechRecognition.js]
    FE -->|POST /api/extract-answer| API[Express Server]
    FE -->|POST /api/speak| API
    API -->|Serves production build| FE
    API -->|If GROQ_API_KEY set| GROQ[Groq LLM Extraction]
    API -->|Fallback| LP[Local Parser + Telugu Rules]
    API -->|If ELEVENLABS_API_KEY set| EL[ElevenLabs TTS v3]
    EL -->|Audio MP3| FE
    FE -->|If 503 keyNotSet / error| BS[Browser SpeechSynthesis te-IN]
```

In production, the Express server serves both the `/api/*` endpoints and the built React application (`client/build`) from a single origin.

---

## Tech Stack

- **Frontend (`client/`):** React 18, Styled Components, React Icons, Web Speech API (`SpeechRecognition` & `SpeechSynthesis`), Create React App (`react-scripts`)
- **Backend (`server/`):** Node.js (>= 18), Express 4, CORS, dotenv
- **Optional AI Services:**
  - **Groq SDK** (`openai/gpt-oss-120b` by default, configurable via `GROQ_MODEL`) for structured answer extraction and natural Telugu conversational replies
  - **ElevenLabs SDK** (`eleven_v3`, Telugu `languageCode: "te"`, `mp3_44100_128`) for natural Telugu voice synthesis

---

## API Reference

| Method & Path | Description | Request Body | Response |
|---------------|-------------|--------------|----------|
| `GET /api/health` | Reports API readiness and which optional keys are configured | — | `{ status, groqConfigured, elevenLabsConfigured, missingKeys, message }` |
| `POST /api/extract-answer` | Extracts and validates a field value from the user's answer (uses Groq if configured, local parser otherwise) | `{ field: string, answer: string }` | `{ valid, isConversational, reply, value, reason, keyNotSet, fallback }` |
| `POST /api/speak` | Synthesizes Telugu speech audio via ElevenLabs (cached in memory) | `{ text: string }` | `audio/mpeg` binary stream, or `503` `{ keyNotSet: true, message }` when `ELEVENLABS_API_KEY` is unset |

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `5000` | Port the Express server listens on |
| `NODE_ENV` | No | — | Set to `production` in production environments |
| `GROQ_API_KEY` | No | — | Enables Groq LLM extraction; falls back to the local parser when unset |
| `GROQ_MODEL` | No | `openai/gpt-oss-120b` | Overrides the Groq model used for extraction |
| `ELEVENLABS_API_KEY` | No | — | Enables ElevenLabs Telugu TTS; falls back to browser `SpeechSynthesis` when unset |
| `ELEVENLABS_VOICE_ID` | No | `Xb7hH8MSUJpSbSDYk0k2` | ElevenLabs voice ID used for synthesis |

---

## Local Development

**Prerequisites:** Node.js 18+ and npm.

```bash
# Terminal 1: Start the backend API (http://localhost:5000)
cd server
npm install
npm start

# Terminal 2: Start the React frontend (http://localhost:3000)
cd client
npm install
npm start
```

The React dev server proxies `/api/*` requests directly to `http://localhost:5000`.

### Optional Local API Keys

To enable Groq LLM extraction and ElevenLabs Telugu TTS locally, copy `server/example.env` to `server/.env` and fill in your keys:

```env
PORT=5000
GROQ_API_KEY=your_groq_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_VOICE_ID=Xb7hH8MSUJpSbSDYk0k2
```

Restart the backend server after updating `server/.env`.

### Production Build

```bash
cd client && npm install && npm run build
cd ../server && npm install && npm start
```

---

## Browser Support

- **Google Chrome** and **Microsoft Edge** provide the best experience for Telugu (`te-IN`) voice recognition via the Web Speech API.
- On browsers without `SpeechRecognition` support (or if microphone access is unavailable), users can still complete the entire form using the built-in text input box.

---

## Project Structure

```text
.
├── .gitignore
├── render.yaml                     # Single-service deployment blueprint
├── README.md
├── client/                         # React + Styled Components frontend
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js
│       ├── index.css
│       ├── index.js
│       ├── components/
│       │   ├── HomePage/           # Bilingual Telangana form + Telugu voice chat UI
│       │   └── Message/            # Chat message bubbles
│       └── services/
│           ├── speechRecognition.js # Web Speech API (te-IN) + digit mode & abort handling
│           └── speechService.js     # /api/speak + caching/prefetch + SpeechSynthesis fallback
└── server/                         # Node.js + Express backend (serves API + client/build)
    ├── example.env
    ├── package.json
    ├── server.js                   # Express app, static hosting & GET /api/health
    ├── routes/
    │   ├── extract.js              # POST /api/extract-answer
    │   └── speech.js               # POST /api/speak
    └── services/
        ├── groqService.js          # Lazy Groq client + local parser + Telugu prompts
        └── elevenLabsService.js    # Lazy ElevenLabs TTS + Telugu number normalization + cache
```
