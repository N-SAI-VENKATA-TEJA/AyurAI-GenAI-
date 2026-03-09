const fs = require("fs");
require("dotenv").config();

async function testGeminiAPI() {
  const apiKey = process.env.GEMINI_API_KEY;
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const res = await fetch(url);
    const data = await res.json();

    let out = "";
    data.models.forEach((m) => {
      if (
        m.supportedGenerationMethods.includes("generateContent") ||
        m.supportedGenerationMethods.includes("embedContent")
      ) {
        out += m.name + " -> " + m.supportedGenerationMethods.join(",") + "\n";
      }
    });
    fs.writeFileSync("rest_models.txt", out);
    console.log("Wrote full model list to rest_models.txt");
  } catch (e) {
    console.error("Test failed", e);
  }
}
testGeminiAPI();
