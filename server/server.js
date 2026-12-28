const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const extractRoute = require("./routes/extract");
const speechRoute = require("./routes/speech");
const { isGroqConfigured } = require("./services/groqService");
const { isElevenLabsConfigured } = require("./services/elevenLabsService");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (req, res) => {
  const groqConfigured = isGroqConfigured();
  const elevenLabsConfigured = isElevenLabsConfigured();
  const missingKeys = [];
  if (!groqConfigured) missingKeys.push("GROQ_API_KEY");
  if (!elevenLabsConfigured) missingKeys.push("ELEVENLABS_API_KEY");

  res.json({
    status: "ok",
    groqConfigured,
    elevenLabsConfigured,
    missingKeys,
    message:
      missingKeys.length > 0
        ? `API keys not set: ${missingKeys.join(", ")}. Running with local fallbacks.`
        : "All API keys configured."
  });
});

app.use("/api", extractRoute);
app.use("/api", speechRoute);

const clientBuildPath = path.join(__dirname, "..", "client", "build");
const hasClientBuild = fs.existsSync(path.join(clientBuildPath, "index.html"));

if (hasClientBuild) {
  app.use(express.static(clientBuildPath));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/api")) {
      return res.status(404).json({ error: "API route not found" });
    }
    return res.sendFile(path.join(clientBuildPath, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.send("FormAloud Voice Form API Running...");
  });
}

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
