const express = require("express");
const router = express.Router();
const { extractAnswer } = require("../services/groqService");

router.post("/extract-answer", async (req, res) => {
  try {
    const { field, answer } = req.body;

    if (!field || !answer) {
      return res.status(400).json({
        valid: false,
        value: "",
        reason: "Field and answer are required."
      });
    }

    if (typeof field !== "string" || typeof answer !== "string") {
      return res.status(400).json({
        valid: false,
        value: "",
        reason: "Invalid input type."
      });
    }

    const result = await extractAnswer(field.trim(), answer.trim());
    return res.json(result);
  } catch (err) {
    console.error("Extract error:", err);
    return res.status(500).json({
      valid: false,
      value: "",
      reason: "Server Error"
    });
  }
});

module.exports = router;
