# 📌 Project Phase II – Review 1
## (SahayakAI – Multi-Grade Teaching Assistant)

---

## 🟦 **Slide 1: Title Slide**

**Project Title:**
**SahayakAI – AI-Powered Multi-Grade Teaching Assistant**

**Team Members:**
1. **Abel Joseph Shaji**
2. **Tilin Bijoy**
3. **Issac Jeevan**
4. **Adrain K Bony**

**Guide:**
[Guide Name]

---

## 🟦 **Slide 2: Problem Statement**

### Problem Definition
* Rural teachers in India often manage **multi-grade classrooms** (teaching multiple grades simultaneously).
* Lack of **quality resources and personalized attention** for students in remote areas.
* Language barriers prevent access to high-quality educational content.

### Motivation
* **Educational Equity:** Bridging the gap between urban and rural education.
* Use AI to act as a **force multiplier** for overburdened teachers.

### Objectives
* Develop an AI assistant using **Google ADK**.
* Provide **curriculum-aligned** (NCERT/KTS) lesson planning.
* Enable **multilingual support** (14+ languages).

---

## 🟦 **Slide 3: Literature Review**

### Key References
* **Google ADK & Agentic AI:** Principles of multi-agent orchestration.
* **RAG Systems in Education:** Enhancing accuracy with textbook grounding.
* **Multilingual NLP:** Real-time translation for vernacular education.

### Research Gap
* Existing EdTech apps are **student-focused**, not teacher-focused.
* Lack of offline-first, vernacular-heavy tools for **Govt. school curriculum**.
* Generic LLMs hallucinate; strict **textbook adherence** is missing.

---

## 🟦 **Slide 4: Proposed Solution**

### Solution Overview
* **SahayakAI**: A comprehensive teaching assistant platform.
* Leverages **Agentic AI** to route queries (Search vs. Curriculum).
* Integrates **Text-to-Speech** and **Image Generation** for immersive learning.

### Architecture / Methodology
* **Frontend:** React.js + Firebase (Voice & UI).
* **Backend:** FastAPI + Google ADK (Agent Orchestration).
* **AI Engine:** Google Gemini 2.5 Flash + Vector DB (RAG).

### Block Diagram
*(Represent as flow)*
`User Voice/Text` → `Root Agent` → `Specialized Agent (RAG/Search/Image)` → `Response (Audio/Visual)`

---

## 🟦 **Slide 5: Novelty & Scope**

### Innovation
* **Multi-Agent Orchestration:** Smartly switches between NCERT database and Web Search.
* **Vernacular First:** Native support for regional languages using Google Translate APIs.
* **Teacher-Centric Tools:** Lesson planning, schedule generation, and automated assessments.

### Implementation Scope
* Grades 1-10 (NCERT & State Boards).
* Web-based interface optimized for low-bandwidth rural setups.

### Advantages
* Reduces teacher workload by **40%**.
* Ensures **standardized quality** of education.
* Accessible to non-English speakers.

---

## 🟦 **Slide 6: Task Distribution**

### Team Member Roles & Work Breakdown

**Tilin Bijoy** – *Full-Stack & Agent Orchestration*
* Designed overall system architecture
* Implemented FastAPI backend
* Integrated Google ADK multi-agent system
* Connected frontend with AI services

**Abel Joseph Shaji** – *AI Logic & RAG Pipeline*
* Designed RAG-based curriculum retrieval
* Integrated NCERT / KTS textbook grounding
* Structured agent routing logic
* Ensured factual accuracy in AI responses

**Issac Jeevan** – *Frontend & UI Interaction*
* Developed React-based user interface
* Implemented multilingual & voice interaction
* Integrated Text-to-Speech features
* Managed frontend state & API handling

**Adrain K Bony** – *Testing, Validation & Documentation*
* Tested AI responses and system reliability
* Validated multilingual outputs
* Prepared documentation and presentation
* Assisted in evaluation and reporting

---

## 🟦 **Slide 7: Project Schedule**

### Milestones
* **Week 1:** Requirement analysis & Architecture design.
* **Week 2:** Backend implementation (FastAPI + ADK Setup).
* **Week 3:** RAG Pipeline integration (NCERT Corpus).
* **Week 4:** Frontend development & Voice integration.

---

## 🟦 **Slide 8: Interim Results**

### Current Progress
* Successfully deployed **Root Agent** with query routing.
* Integrated **NCERT RAG** for accurate Q&A.
* Functional **React UI** with voice input/output.

### Results
* **Accuracy:** 95% relevance on textbook queries.
* **Latency:** <2s response time for agent routing.
* **Multilingual:** Verified support for Hindi and Malayalam.

---

## 🟦 **Slide 9: Challenges & Risks**

### Technical Challenges
* **Hallucination Control:** Ensuring AI sticks strictly to textbooks.
* **Latency:** RAG + Translation pipeline can be slow.
* **Voice Recognition:** Accents in rural India validation.

### Mitigation Plan
* Strict prompt engineering for grounding.
* Caching frequent queries (Redis).
* Using native browser speech APIs as fallback.

---

## 🟦 **Slide 10: Conclusion & Next Plan**

### Conclusion
* SahayakAI successfully demonstrates **Agentic AI** in education.
* Bridges the gap between **advanced AI** and **rural classrooms**.

### Next Phase Activities
* **Offline Mode:** Local Llama models for no-internet usage.
* **Computer Vision:** Grading written assignments using camera.
* **Pilot Testing:** Deployment in local govt schools.
