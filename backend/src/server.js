const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { initKnowledgeBase, queryRemedies } = require("./rag");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Main Chat Endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: "Query is required" });
    }

    const result = await queryRemedies(query);
    res.json({
      success: true,
      data: result.response,
      retrievedContext: result.context,
    });
  } catch (error) {
    console.error("Error handling /api/chat:", error);
    res.status(500).json({
      success: false,
      error: "An internal server error occurred.",
      details: error.message,
    });
  }
});

// Initialize DB and start server
async function startServer() {
  console.log("Starting server setup...");

  // Note: ChromaDB server must be running separately, usually on port 8000
  // We can start the Express server and let it handle DB init async, or await it.
  // For MVP, we await it to ensure it's ready before serving requests.
  // But we don't want to crash if ChromaDB takes a moment to bind.
  try {
    await initKnowledgeBase();
  } catch (e) {
    console.log(
      "Knowledge base init failed on startup, maybe ChromaDB isn't running yet?",
      e,
    );
  }

  app.listen(PORT, () => {
    console.log(`AyurAI Backend Server running on http://localhost:${PORT}`);
  });
}

startServer();
