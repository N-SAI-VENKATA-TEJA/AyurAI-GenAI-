const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function listModels() {
  try {
    const response = await ai.models.list();
    for await (const model of response) {
      if (model.name.includes("embed")) {
        console.log(model.name, "-", model.supportedGenerationMethods);
      }
    }
    console.log("Done");
  } catch (e) {
    console.error("List failed:", e);
  }
}
listModels();
