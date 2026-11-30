const SpeechRecognitionAPI =
  typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;

let activeAbort = null;

export function isSpeechRecognitionSupported() {
  return Boolean(SpeechRecognitionAPI);
}

/**
 * Listen for spoken Telugu/English input via Web Speech API.
 * Resolves with transcript string, null on no-speech/timeout, or "INTERRUPTED" if stopped.
 */
export function listen(isDigitMode = false) {
  if (activeAbort) {
    activeAbort();
    activeAbort = null;
  }

  return new Promise((resolve, reject) => {
    if (!SpeechRecognitionAPI) {
      reject(new Error("SpeechRecognition is not supported in this browser."));
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    let instanceInterrupted = false;
    let finished = false;
    let transcript = "";

    recognition.lang = "te-IN";
    recognition.continuous = isDigitMode;
    recognition.interimResults = isDigitMode;
    recognition.maxAlternatives = 1;

    const finish = (value, isError = false) => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      if (activeAbort === abortInstance) {
        activeAbort = null;
      }
      try {
        recognition.stop();
      } catch (_) {
        // Ignore if already stopped
      }
      if (isError) {
        reject(value);
      } else {
        resolve(value);
      }
    };

    const abortInstance = () => {
      if (finished) return;
      instanceInterrupted = true;
      try {
        recognition.abort();
      } catch (_) {
        // Ignore abort errors
      }
      finish("INTERRUPTED");
    };

    activeAbort = abortInstance;

    const timeout = setTimeout(() => {
      if (isDigitMode) {
        const digits = transcript.replace(/\D/g, "");
        finish(digits || null);
      } else {
        finish(null);
      }
    }, 10000);

    recognition.onresult = (event) => {
      if (instanceInterrupted) return;

      if (!isDigitMode) {
        const text = event.results[0]?.[0]?.transcript?.trim() || "";
        finish(text || null);
        return;
      }

      transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }

      const digits = transcript.replace(/\D/g, "");
      if (digits.length >= 10) {
        finish(digits.substring(0, 10));
      }
    };

    recognition.onerror = (event) => {
      if (instanceInterrupted) {
        finish("INTERRUPTED");
        return;
      }
      if (
        event.error === "no-speech" ||
        event.error === "audio-capture" ||
        event.error === "aborted"
      ) {
        finish(null);
      } else {
        finish(new Error(event.error || "Speech recognition error"), true);
      }
    };

    recognition.onnomatch = () => {
      finish(instanceInterrupted ? "INTERRUPTED" : null);
    };

    recognition.onend = () => {
      if (finished) return;
      if (instanceInterrupted) {
        finish("INTERRUPTED");
        return;
      }
      if (isDigitMode) {
        const digits = transcript.replace(/\D/g, "");
        finish(digits || null);
      } else {
        finish(null);
      }
    };

    try {
      recognition.start();
    } catch (err) {
      finish(err, true);
    }
  });
}

export function stopListening() {
  if (activeAbort) {
    activeAbort();
    activeAbort = null;
  }
}
