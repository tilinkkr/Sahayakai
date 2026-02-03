# 📊 Project Analysis Report: SahayakAI

## 1. Project Overview
**Name:** SahayakAI
**Type:** AI-Powered Educational Platform for Multi-Grade Classrooms.
**Core Mission:** To assist rural teachers in managing multiple grades simultaneously using AI agents for curriculum planning, concept explanation, and resource generation.

> [!IMPORTANT]
> **Discrepancy Note:** This project is an **Educational Platform**, whereas the presentation slides generated earlier describe an **"Antigravity UI Analysis Tool"**. Ensure you are presenting the correct project or have a clear plan to explain this difference.

## 2. Technology Stack

### Frontend (Client-Side)
- **Framework:** React.js (v18)
- **Styling:** TailwindCSS (v3.2.7)
- **State/Logic:** Context API, Custom Hooks
- **Key Libraries:**
  - `firebase`: Authentication & Hosting
  - `framer-motion`: UI Animations
  - `react-speakup`: Text-to-Speech integration
  - `axios`: API Communication

### Backend (Server-Side)
- **Framework:** FastAPI (Python)
- **AI Orchestration:** Google ADK (Agent Development Kit)
- **LLM Integration:** LangChain, LlamaIndex
- **Infrastructure:** Google Cloud Run, Firebase
- **Key AI Models:**
  - **Google Gemini 2.5 Flash**: Primary reasoning model
  - **Google Cloud TTS**: Audio generation
  - **Google Translate API**: Multilingual support (14+ languages)

## 3. Architecture & Logic

### Agentic Workflow (Backend)
The backend is structured around a **Multi-Agent System** managed by a `RootAgent`.

1.  **Root Agent (`agent.py`)**:
    - Acts as the central dispatcher.
    - Analyzes the user's intent.
    - Routes queries to specialized sub-agents.

2.  **Specialized Agents**:
    - **`rag_agent_ncert` / `rag_agent_kts`**: Uses **RAG (Retrieval Augmented Generation)** to answer questions based strictly on NCERT/KTS textbooks. Useful for generating curriculum-aligned questions.
    - **`search_agent_tool`**: Performs real-time web searches for factual queries (e.g., "who is the CEO of Google").
    - **`imagen_agent_tool`**: Generates educational diagrams and images (e.g., "diagram of photosynthesis").

### Data Flow
1.  **User Input** (Text/Voice) → Frontend
2.  **API Call** → FastAPI Endpoint
3.  **Root Agent** Decides Tool → Invokes Tool (RAG/Search/Image)
4.  **Response Generation** → JSON Output
5.  **Frontend Render** → UI Display (with optional TTS playback)

## 4. Key Features Implemented
- **Smart Agent Routing**: Automatically distinguishes between "explain this concept" (RAG) and "who is..." (Search).
- **Multilingual Support**: Built-in translation layers for Indian languages.
- **Educational Content Generation**: Can generate specific MCQ questions from specific textbook chapters.

## 5. Directory Structure Summary
- **`Backend/agentic_ai/`**: Contains the FastAPI app and agent definitions.
  - `root_agent/`: Core agent logic.
- **`Frontend/sahayak/`**: React application source code.
  - `src/components/AI/`: Chat interfaces and agent interactions.
