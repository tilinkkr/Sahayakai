# Sahayak AI Project Timeline (Dec 2025 - Mar 2026)

This document outlines the project timeline for Sahayak AI, specifically focusing on **Frontend Development** and **Backend RAG Implementation**.

```mermaid
gantt
    title Sahayak AI Project Schedule
    dateFormat  YYYY-MM-DD
    axisFormat  %b %Y
    section Frontend Development
    Project Init & Setup          :done,    des1, 2025-12-01, 2025-12-10
    Core UI Layout (App.js)       :active,  des2, 2025-12-11, 2025-12-25
    Voice & Chat Components       :         des3, 2026-01-01, 2026-01-20
    API Integration (Services)    :         des4, 2026-01-21, 2026-02-10
    State Management (Context)    :         des5, 2026-02-11, 2026-02-25
    UI Polish & Animations        :         des6, 2026-02-26, 2026-03-10
    Final Testing & Deployment    :         des7, 2026-03-11, 2026-03-31

    section Backend RAG Implementation
    Env & Google Cloud Setup      :done,    rag1, 2025-12-01, 2025-12-15
    Data Ingestion Scripts        :active,  rag2, 2025-12-16, 2025-12-30
    Vector DB (Chroma) Setup      :         rag3, 2026-01-01, 2026-01-15
    RAG Agent Logic (rag_agent.py):         rag4, 2026-01-16, 2026-02-05
    FastAPI Endpoints             :         rag5, 2026-02-06, 2026-02-20
    RAG Optimization & Tuning     :         rag6, 2026-02-21, 2026-03-05
    System Integration Testing    :         rag7, 2026-03-06, 2026-03-31
```

## Detailed Task Breakdown

### Phase 1: Foundation (December 2025)
*   **Frontend**: Initialize React project, configure Tailwind CSS, create basic file structure (`components`, `utils`).
*   **Backend**: Set up virtual environment, install requirements (`requirements.txt`), configure Google Cloud credentials (`service_account.json`), create Project skeleton.

### Phase 2: Core Implementation (January 2026)
*   **Frontend**: 
    *   Develop `ChatComponent` and `VoiceInput` modules.
    *   Implement `Text-to-Speech` interface.
*   **Backend (RAG)**:
    *   Finalize `prepare_corpus_and_data.py` to process PDFs/Textbooks.
    *   Configure `chromadb` for vector storage.
    *   Develop `rag_agent.py` using LlamaIndex/LangChain to query the vector store.

### Phase 3: Integration & Optimization (February 2026)
*   **Frontend**:
    *   Connect frontend to backend via `services/api.js`.
    *   Implement loading states and error handling.
    *   Refine `App.css` and `index.css` for better aesthetics.
*   **Backend (RAG)**:
    *   Expose RAG capabilities via `fastapi_endpoint.py`.
    *   Tune embedding models and chunking strategies for better retrieval accuracy.
    *   Implement caching if necessary.

### Phase 4: Finalization (March 2026)
*   **Frontend**: Responsive design checks, cross-browser testing, final build optimization.
*   **Backend**: comprehensive test suite (`test_comprehensive_suite.py`), load testing, final deployment configuration.
