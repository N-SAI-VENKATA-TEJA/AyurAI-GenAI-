const fs = require("fs");
require("dotenv").config();

async function testGeminiAPI() {
  const apiKey = process.env.GEMINI_API_KEY;
  console.log("API Key length:", apiKey ? apiKey.length : 0);
  console.log("API Key starts with:", apiKey ? apiKey.substring(0, 5) : "none");

  try {
    // Test text-embedding-004
    const embedUrl = `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`;
    const embedRes = await fetch(embedUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "models/text-embedding-004",
        content: { parts: [{ text: "Hello world" }] },
      }),
    });
    const embedData = await embedRes.json();
    console.log("Embed Status:", embedRes.status);
    if (embedData.error) console.log("Embed Error:", embedData.error.message);

    // Test gemini-1.5-flash
    const genUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const genRes = await fetch(genUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Hello" }] }],
      }),
    });
    const genData = await genRes.json();
    console.log("Gen Status:", genRes.status);
    if (genData.error) console.log("Gen Error:", genData.error.message);
    else
      console.log("Gen Success:", genData.candidates[0].content.parts[0].text);
  } catch (e) {
    console.error("Test failed", e);
  }
}

testGeminiAPI();
