# AyurAI – Ancient Wisdom, Modern Access

AyurAI is an AI-powered Ayurvedic Health Advisor. It leverages a Retrieval-Augmented Generation (RAG) pipeline to provide users with trusted, ancient Ayurvedic remedies for modern health problems. By integrating Google's Gemini LLM and custom vector embeddings, AyurAI answers health queries based purely on a verified local knowledge base.

## 🌟 Features

- **AI-Powered Ayurvedic Advisor:** Ask any symptom or health issue, and get a well-structured, context-aware Ayurvedic remedy.
- **Retrieval-Augmented Generation (RAG):** Answers are grounded in a verified JSON database of Ayurvedic knowledge, minimizing hallucinations.
- **Context Display:** The frontend not only shows the AI's formulated advice but also displays the exact Ayurvedic context cards (ingredients, prep, benefits) retrieved from the database.
- **Fast & Responsive UI:** A beautifully designed frontend built with HTML, CSS, and Vanilla JS, using Markdown parsing for clean AI output formatting.

## 🛠 Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Marked.js (for markdown parsing), Lucide Icons.
- **Backend:** Node.js, Express.js, CORS.
- **AI & Embeddings:** Google Generative AI (`gemini-2.5-flash` for chat, `gemini-embedding-001` for vector embeddings).
- **Data Storage:** In-memory vector store (with ChromaDB listed as a dependency for potential future scaling).

## 📁 Project Structure

```
AYUR_AI/
├── backend/
│   ├── src/
│   │   ├── data/
│   │   │   └── remedies.json    # The core knowledge base data
│   │   ├── rag.js               # Embedding generation, similarity search, and Gemini integration
│   │   ├── server.js            # Express server and API endpoints setup
│   │   └── ...                  # Other test scripts
│   ├── .env                     # Environment variables (GEMINI_API_KEY)
│   ├── package.json             # Backend dependencies and scripts
│   └── package-lock.json
└── frontend/
    ├── css/                     # Stylesheets
    ├── js/
    │   └── script.js            # Frontend logic & API calls
    └── index.html               # Main UI entry point
```

## 📋 Prerequisites

- **Node.js** (v18 or higher recommended)
- **Google Gemini API Key**: You need an active API key from Google AI Studio.

## 🚀 Installation & Setup

1. **Clone the repository** (if not already done) and navigate into the project directory.
   ```bash
   cd AYUR_AI
   ```

2. **Setup the Backend:**
   Navigate to the backend directory and install the required dependencies:
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment Variables:**
   In the `backend` directory, create a `.env` file (or update the existing one) and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key_here
   PORT=3000
   ```
   *Note: The app has a placeholder fallback, but a valid key is strictly required for the RAG pipeline to function.*

## 🏃 Running the Application

1. **Start the Backend Server:**
   From the `backend` directory, run:
   ```bash
   npm start
   ```
   The server will initialize the knowledge base (generating embeddings for the remedies) and start on `http://localhost:3000`.

2. **Start the Frontend:**
   You can serve the `frontend` folder using any static file server, for example:
   - If you have VS Code, use the **Live Server** extension on `frontend/index.html`.
   - Or, run python's HTTP server from the `frontend` directory: `python -m http.server 8080`.
   - Alternatively, you can simply open `frontend/index.html` directly in your browser (though using a local server is recommended for fetching data).

## 📡 API Endpoints

### `POST /api/chat`
Handles user queries to find remedies.

- **Request Body:**
  ```json
  {
    "query": "I have a severe headache and cold."
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "data": "<Markdown formatted response from Gemini>",
    "retrievedContext": [
       "Problem: Headache...\nRemedy: Ginger Tea...",
       "..."
    ]
  }
  ```

## 🧠 How the RAG Pipeline Works

1. **Initialization:** On backend startup, `rag.js` reads `remedies.json`. It loops through every remedy, generating a vector embedding via `gemini-embedding-001`, and stores these embeddings in memory.
2. **Querying:** When a user submits a query from the frontend, it is sent to `/api/chat`.
3. **Similarity Search:** The backend generates an embedding for the user's query and performs a Cosine Similarity search against the stored remedy embeddings.
4. **Augmentation & Generation:** The top 3 matching remedies are concatenated into a prompt and sent to `gemini-2.5-flash`. The LLM synthesizes an empathetic, clear markdown response grounded *only* in those top matches.
5. **Display:** The frontend receives the response and the raw context. It uses `marked.js` to render the AI text and maps the context strings into styled "Remedy Cards".
