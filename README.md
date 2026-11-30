# FormAloud — Voice-First Telugu Form Assistant

**Build for Bharat (Wispr Flow × Scaler) — Round 2 Prototype**  
**Theme:** Public Infrastructure and Civic Services

**FormAloud** enables citizens to complete the **Government of Telangana Senior Citizens Welfare Association Registration Form** end-to-end by speaking in **Telugu** (or English), replacing manual typing with a guided, accessible voice conversation.

---

## Key Features

- **Voice-First End-to-End Flow:** Guides the user through all 9 form fields by speaking in Telugu and listening via Web Speech API (`te-IN`), populating the form in real time.
- **Zero-Key Startup & Graceful Fallbacks:** Boots cleanly with **zero secret API keys** configured, displaying clear `"key not set"` status pills in the header and running with built-in local fallbacks:
  - **Without `GROQ_API_KEY`:** Uses a deterministic local parser supporting English and Telugu digit words, `DD-MM-YYYY` date normalization, and conversational/retry prompts.
  - **Without `ELEVENLABS_API_KEY`:** Returns a clean `503` (`keyNotSet: true`) and automatically falls back to the browser's `window.speechSynthesis` (`te-IN`).
- **Dynamic Telugu Retry & Conversational Handling:** Detects greetings/help queries (`"hi"`, `"how are you"`, `"what to do"`) and incomplete inputs (e.g., fewer than 10 mobile digits), responding in Telugu words (`తొమ్మిది`, `పది`, etc.) and guiding the user back to the active field.
- **Bilingual Form & PDF Export:** Displays numbered English + Telugu field labels on the official form and supports one-click **Print / Save PDF**.
- **Low-Latency Audio Caching & Prefetching:** Caches generated TTS audio on both server and client, prefetching the next question while the user answers.

---

## One-Command Docker Setup (Recommended)

No `.env` file or secret API keys are required to run the application.

```bash
docker compose up --build
```

Then open **http://localhost:3000** in Chrome or Edge.

- **Frontend:** Served via Nginx on port `3000` (proxies `/api/` to `backend:5000`).
- **Backend:** Node.js + Express API on port `5000`.
- **Stop containers:** `docker compose down`

### Optional API Keys (Enhanced Mode)

If you want to enable Groq LLM extraction and ElevenLabs Telugu TTS:

1. Copy `server/example.env` to `server/.env`:
   ```env
   PORT=5000
   GROQ_API_KEY=your_groq_api_key
   ELEVENLABS_API_KEY=your_elevenlabs_api_key
   ELEVENLABS_VOICE_ID=Xb7hH8MSUJpSbSDYk0k2
   ```
2. Restart with `docker compose up --build`.

---

## Local Development (Without Docker)

```bash
# Terminal 1: Backend (port 5000)
cd server
npm install
npm start

# Terminal 2: Frontend (port 3000)
cd client
npm install
npm start
```

---

## Project Structure

```text
.
├── docker-compose.yml              # One-command multi-service startup
├── README.md
├── client/                         # React + Styled Components frontend
│   ├── Dockerfile
│   ├── nginx.conf                  # Production static server + /api proxy
│   ├── package.json
│   └── src/
│       ├── App.js
│       ├── components/
│       │   ├── HomePage/           # Bilingual Telangana form + Telugu voice chat
│       │   └── Message/            # Chat message bubbles
│       └── services/
│           ├── speechRecognition.js # Web Speech API (te-IN) + abort handling
│           └── speechService.js     # /api/speak + cache/prefetch + SpeechSynthesis fallback
└── server/                         # Node.js + Express backend
    ├── Dockerfile
    ├── example.env
    ├── package.json
    ├── server.js                   # Express app + GET /api/health
    ├── routes/
    │   ├── extract.js              # POST /api/extract-answer
    │   └── speech.js               # POST /api/speak
    └── services/
        ├── groqService.js          # Lazy Groq client + local parser + Telugu prompts
        └── elevenLabsService.js    # Lazy ElevenLabs TTS + Telugu number normalization + cache
```
