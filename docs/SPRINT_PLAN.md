# 🚀 SahayakAI Sprint Plan: Phase III Readiness

**Goal**: Seamless transition from Phase II (Architecture) to Phase III (Live AI).
**Strategy**: "Sprint 0" - Freeze current stability before introducing live Cloud integrations.

## 🧊 Phase II Freeze (Current State)
*   **Status**: ✅ Frozen
*   **Artifacts**: `docs/index.html` (Presentation), `docs/slide.html`.
*   **Rule**: NO changes to `Backend/` logic or `Frontend/` UI until Phase III kickoff.
*   **Objective**: Ensure the demo works reliably *exactly as it is right now* for the review.

## 📅 Phase III Roadmap (Live Integration)

### Sprint 1: The "Heartbeat" (Credentials)
*   **Goal**: Enable real AI responses.
*   **Task 1**: Generate `service_account.json` from Google Cloud Console.
*   **Task 2**: Add `GOOGLE_APPLICATION_CREDENTIALS` to `.env`.
*   **Task 3**: Verify `RootAgent` responds to "Hello" without fallback.

### Sprint 2: The "Brain" (RAG Wiring)
*   **Goal**: Connect RAG to real data.
*   **Task 1**: Create/Verify Vertex AI Agent Builder Data Stores.
*   **Task 2**: Update `rag_agent.py` with *your* GCP Project ID.
*   **Task 3**: Test "Explain Photosynthesis" with NCERT retrieval.

### Sprint 3: The "Face" (Frontend Auth)
*   **Goal**: accurate user profiles.
*   **Task 1**: Replace `MockLogin` with `firebase.js` auth listener.
*   **Task 2**: Persist user `grade` and `language` preferences.

## 🛡️ Risk Mitigation
*   **Runtime Safety**: We have already implemented `ADK_AVAILABLE` checks. If Phase III config fails, the app safely degrades back to Phase II "Restricted Mode". **The demo is safe.**

---
**Signed off by**: *Architecture Tea*
**Next Action**: await Phase II Review completion.
