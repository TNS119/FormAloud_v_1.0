const express = require("express");
const router = express.Router();
const { generateSpeech, KeyNotSetError } = require("../services/elevenLabsService");

router.post("/speak", async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({
        message: "Text is required"
      });
    }

    const audioBuffer = await generateSpeech(text);
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", audioBuffer.length);
    return res.send(audioBuffer);
  } catch (err) {
    if (err instanceof KeyNotSetError || err.code === "KEY_NOT_SET") {
      return res.status(503).json({
        keyNotSet: true,
        message: "ELEVENLABS_API_KEY key not set"
      });
    }

    console.error("Speech generation failed:", err.message);
    return res.status(500).json({
      message: "Speech generation failed"
    });
  }
});

module.exports = router;
