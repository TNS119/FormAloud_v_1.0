# FormAloud — Voice-First Telugu Form Assistant

**Build for Bharat (Wispr Flow × Scaler) — Theme: Public Infrastructure & Civic Services**

FormAloud enables citizens to complete the **Government of Telangana Senior Citizens Welfare Association Registration Form** end-to-end by speaking in **Telugu** (or English), instead of typing or navigating complex forms.

## Quick Start (One-Command Docker Setup)

No secret API keys are required to start or test the application.

```bash
docker compose up --build
```

Then open **http://localhost:3000** in Chrome/Edge.

- **Without API keys:** The app boots cleanly, displays `"key not set"` status badges in the header, and automatically uses the built-in **local deterministic parser** + **browser Web Speech Synthesis** so the full voice-first flow works out of the box.
- **With API keys (optional):** Set `GROQ_API_KEY` and `ELEVENLABS_API_KEY` in your environment (or `server/.env` for local dev) to enable Groq `llama-3.3-70b-versatile` extraction and ElevenLabs `eleven_v3` Telugu voice synthesis.

## Local Development (Without Docker)

```bash
# Terminal 1: Backend
cd server
npm install
npm start

# Terminal 2: Frontend
cd client
npm install
npm start
```

## Architecture

- **Frontend (`client/`):** React + Styled Components, Web Speech API (`te-IN`) recognition, Web Speech Synthesis fallback, live 9-field Telangana form preview, and Print/PDF export.
- **Backend (`server/`):** Express API with `/api/health`, `/api/extract-answer` (Groq LLM + local parser fallback), and `/api/speak` (ElevenLabs TTS + graceful `503 key not set` response).
