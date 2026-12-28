const RAW_API_BASE = (process.env.REACT_APP_API_URL || "")
  .trim()
  .replace(/\/+$/, "");
const API_BASE =
  RAW_API_BASE && !RAW_API_BASE.startsWith("http")
    ? `https://${RAW_API_BASE}`
    : RAW_API_BASE;

let currentAudio = null;
let currentFetchController = null;
let speechGeneration = 0;

const clientAudioCache = new Map();
const MAX_CLIENT_CACHE = 40;

function cacheBlob(text, blob) {
  if (clientAudioCache.size >= MAX_CLIENT_CACHE) {
    const oldest = clientAudioCache.keys().next().value;
    clientAudioCache.delete(oldest);
  }
  clientAudioCache.set(text, blob);
}

/**
 * Prefetch TTS audio for an upcoming question so playback starts instantaneously.
 */
export async function prefetchSpeech(text) {
  if (!text || clientAudioCache.has(text)) return;
  try {
    const response = await fetch(`${API_BASE}/api/speak`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });
    const contentType = response.headers.get("content-type") || "";
    if (response.ok && !contentType.includes("application/json")) {
      const blob = await response.blob();
      cacheBlob(text, blob);
    }
  } catch (_) {
    // Ignore prefetch errors
  }
}

function speakWithBrowserFallback(text, gen, onReady) {
  return new Promise((resolve) => {
    if (gen !== speechGeneration) {
      resolve({ fallback: true, keyNotSet: true, aborted: true });
      return;
    }

    if (onReady) onReady();

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      resolve({ fallback: true, keyNotSet: true });
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "te-IN";
      utterance.rate = 0.92;

      const voices = window.speechSynthesis.getVoices();
      const teluguVoice = voices.find(
        (v) => v.lang && v.lang.toLowerCase().startsWith("te")
      );
      const indianVoice = voices.find(
        (v) => v.lang && v.lang.toLowerCase().endsWith("-in")
      );
      if (teluguVoice) {
        utterance.voice = teluguVoice;
      } else if (indianVoice) {
        utterance.voice = indianVoice;
      }

      utterance.onend = () => resolve({ fallback: true, keyNotSet: true });
      utterance.onerror = () => resolve({ fallback: true, keyNotSet: true });
      window.speechSynthesis.speak(utterance);
    } catch (_) {
      resolve({ fallback: true, keyNotSet: true });
    }
  });
}

/**
 * Speak Telugu text via ElevenLabs backend (/api/speak), falling back
 * gracefully to browser SpeechSynthesis when ELEVENLABS_API_KEY is not set.
 * Calls `onReady()` right when audio playback begins so text & voice stay in sync.
 */
export async function speak(text, { onReady } = {}) {
  stopSpeaking();
  const myGen = ++speechGeneration;
  currentFetchController = new AbortController();

  try {
    let blob = clientAudioCache.get(text);

    if (!blob) {
      const response = await fetch(`${API_BASE}/api/speak`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text }),
        signal: currentFetchController.signal
      });

      if (myGen !== speechGeneration) {
        return { aborted: true };
      }

      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || contentType.includes("application/json")) {
        return await speakWithBrowserFallback(text, myGen, onReady);
      }

      blob = await response.blob();
      if (myGen !== speechGeneration) {
        return { aborted: true };
      }
      cacheBlob(text, blob);
    }

    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudio = audio;

    return new Promise((resolve) => {
      let readyFired = false;
      const fireReady = () => {
        if (!readyFired && onReady) {
          readyFired = true;
          onReady();
        }
      };

      const cleanup = () => {
        URL.revokeObjectURL(url);
        if (currentAudio === audio) {
          currentAudio = null;
        }
      };

      audio.onended = () => {
        cleanup();
        resolve({ fallback: false, keyNotSet: false });
      };
      audio.onerror = () => {
        cleanup();
        resolve(speakWithBrowserFallback(text, myGen, readyFired ? null : onReady));
      };

      fireReady();
      audio.play().catch(() => {
        cleanup();
        resolve(speakWithBrowserFallback(text, myGen, readyFired ? null : onReady));
      });
    });
  } catch (err) {
    if (err && err.name === "AbortError") {
      return { aborted: true };
    }
    if (myGen !== speechGeneration) {
      return { aborted: true };
    }
    return await speakWithBrowserFallback(text, myGen, onReady);
  }
}

export function stopSpeaking() {
  speechGeneration += 1;
  if (currentFetchController) {
    currentFetchController.abort();
    currentFetchController = null;
  }
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
