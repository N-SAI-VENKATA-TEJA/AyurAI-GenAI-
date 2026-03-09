const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

// Ensure the API key exists
if (
  !process.env.GEMINI_API_KEY ||
  process.env.GEMINI_API_KEY === "AIzaSyCnSNeSBnmDx3J1yu3XE-tDsTExmPmJEyQe"
) {
  console.warn(
    "WARNING: GEMINI_API_KEY is missing or invalid in .env file. The RAG pipeline will fail unless it is provided.",
  );
}

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY || "placeholder",
);

// In-Memory Vector Store for MVP
let vectorStore = [];

async function generateEmbedding(text) {
  try {
    const embedModel = genAI.getGenerativeModel({
      model: "gemini-embedding-001",
    });
    const result = await embedModel.embedContent(text);
    const embedding = result.embedding;
    return embedding.values;
  } catch (err) {
    console.error("Error generating embedding:", err);
    throw err;
  }
}

// Compute cosine similarity between two vectors
function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function initKnowledgeBase() {
  try {
    console.log(
      "Initializing in-memory knowledge base with Gemini Embeddings...",
    );
    const dataPath = path.join(__dirname, "data", "remedies.json");

    if (!fs.existsSync(dataPath)) {
      throw new Error(`Data file not found at ${dataPath}`);
    }

    const fileContent = fs.readFileSync(dataPath, "utf-8");
    const remedies = JSON.parse(fileContent);

    console.log(
      `Generating embeddings for ${remedies.length} remedies... This might take a few seconds.`,
    );

    vectorStore = []; // Reset

    for (const remedy of remedies) {
      const documentText = `Problem: ${remedy.problem}\nRemedy: ${remedy.remedy}\nIngredients: ${remedy.ingredients.join(", ")}\nPreparation: ${remedy.preparation}\nBenefits: ${remedy.benefits}\nPrecautions: ${remedy.precautions}`;

      const embedding = await generateEmbedding(documentText);

      vectorStore.push({
        id: remedy.id,
        metadata: {
          problem: remedy.problem,
          remedyName: remedy.remedy,
        },
        text: documentText,
        embedding: embedding,
      });
    }

    console.log(
      "✈️  Knowledge base initialized successfully with Gemini Vector Embeddings!",
    );
  } catch (error) {
    console.error("Failed to initialize knowledge base:", error);
  }
}

async function queryRemedies(userQuery) {
  try {
    if (vectorStore.length === 0) {
      throw new Error("Knowledge base is empty or not initialized yet.");
    }

    console.log(`\n--- NEW RAG REQUEST ---`);
    console.log(`1. User Query: "${userQuery}"`);
    console.log(`2. Generating Vector Embedding for Query...`);

    const queryEmbedding = await generateEmbedding(userQuery);

    console.log(`3. Calculating Cosine Similarity against all remedies...`);
    // Calculate similarities
    const scoredDocs = vectorStore.map((doc) => {
      return {
        ...doc,
        score: cosineSimilarity(queryEmbedding, doc.embedding),
      };
    });

    // Sort by highest score descending
    scoredDocs.sort((a, b) => b.score - a.score);

    console.log(`4. Top Matches Found:`);
    scoredDocs.slice(0, 3).forEach((doc, i) => {
      console.log(
        `   - Match ${i + 1}: ${doc.metadata.remedyName} (Score: ${doc.score.toFixed(4)})`,
      );
    });

    // Get top 3
    const topDocs = scoredDocs.slice(0, 3).map((doc) => doc.text);

    if (topDocs.length === 0) {
      console.log(`   - NO MATCHES FOUND.`);
      return {
        response:
          "I couldn't find a matching remedy for your symptoms in my database. Please consider consulting a healthcare professional.",
        context: [],
      };
    }

    console.log(
      `5. Augmenting LLM Prompt with Top ${topDocs.length} Contexts...`,
    );

    const contextString = topDocs.join("\n\n---\n\n");

    const prompt = `You are an AI Ayurvedic Health Advisor. 
You are given a user's health problem and a verified context containing trusted Ayurvedic remedies from the knowledge base.
Answer the user's issue strictly based on the provided context. Structure your output clearly using markdown.
If the context doesn't mention something to cure their specific issue, state that you don't have verified information for that and suggest seeing a doctor.
Do not hallucinate remedies that are not in the context.

Context of retrieved remedies:
${contextString}

User Query: ${userQuery}

Output format rules:
- Provide a summary intro.
- List the recommended remedy.
- Detail the Ingredients, Preparation, Benefits, and Precautions as outlined in the context.
- Always include a small safety disclaimer at the bottom recommending a doctor's consultation for persistent symptoms.`;

    console.log(`6. Sending Prompt to gemini-2.5-flash LLM...`);
    const chatModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const response = await chatModel.generateContent(prompt);
    const text = response.response.text();

    console.log(
      `7. LLM Response Received! Sending to Frontend.\n-----------------------\n`,
    );

    return {
      response: text,
      context: topDocs,
    };
  } catch (error) {
    console.error("Error querying remedies:", error);
    throw error;
  }
}

module.exports = {
  initKnowledgeBase,
  queryRemedies,
};
