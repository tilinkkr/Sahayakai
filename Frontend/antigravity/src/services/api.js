import axios from 'axios';

// Base API URL - Update this based on your backend deployment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000, // 30 seconds
});

// API Service
const api = {
    // Health Check
    async checkHealth() {
        try {
            const response = await apiClient.get('/health');
            return response.data;
        } catch (error) {
            console.error('Health check failed:', error);
            return { status: 'offline', adk_available: false };
        }
    },

    // Concept Explanation (Concept Decoder)
    async explainConcept({ concept, grade, language = 'English', curriculumType = 'ncert' }) {
        try {
            // STEP 1: Validation & Normalization
            if (!concept || concept.trim().length < 2) {
                throw new Error("Concept is required (min 2 chars)");
            }

            // FORCE DEFAULTS (Bulletproof Logic)
            const payload = {
                concept: concept.trim(),
                grade: Number(grade) || 6,          // Default to 6 if missing/invalid
                language: language || 'English',    // Default to English
                curriculum_type: curriculumType || 'ncert' // Default to NCERT
            };

            // STEP 2: Prepare FormData
            const formData = new FormData();
            formData.append('concept', payload.concept);
            formData.append('grade', String(payload.grade)); // Backend expects string in Form, but derived from Number
            formData.append('language', payload.language.toLowerCase());
            formData.append('curriculum_type', payload.curriculum_type.toLowerCase());

            // ✅ STEP 1: LOG EXACT REQUEST PAYLOAD
            console.log("🚀 Sending API Request:", JSON.stringify(payload, null, 2));

            // STEP 3: Send Request
            // CRITICAL FIX: The apiClient has default 'Content-Type: application/json'.
            // We MUST unset it (set to null/undefined) so the browser can set 
            // 'multipart/form-data; boundary=...' automatically.
            const response = await apiClient.post('/learning/concept', formData, {
                headers: {
                    'Content-Type': undefined
                }
            });

            return {
                success: true,
                data: response.data,
            };
        } catch (error) {
            console.error('Concept explanation failed:', error);

            // Extract error message safely
            let errorMessage = 'Failed to explain concept';

            if (error.response?.data) {
                const errorData = error.response.data;

                // Handle FastAPI validation errors
                if (errorData.detail) {
                    if (Array.isArray(errorData.detail)) {
                        // Validation error array
                        errorMessage = errorData.detail.map(err => err.msg || JSON.stringify(err)).join(', ');
                    } else if (typeof errorData.detail === 'string') {
                        errorMessage = errorData.detail;
                    } else {
                        errorMessage = JSON.stringify(errorData.detail);
                    }
                } else if (typeof errorData === 'string') {
                    errorMessage = errorData;
                }
            } else if (error.message) {
                errorMessage = error.message;
            }

            return {
                success: false,
                error: errorMessage,
                offline: error.code === 'ERR_NETWORK',
            };
        }
    },

    // Refinement (God Mode)
    async refineLesson({ currentPlan, action, context }) {
        // MOCK IMPLEMENTATION FOR SPRINT 4
        // In production, this would hit /lesson/refine
        return new Promise((resolve) => {
            setTimeout(() => {
                let refinedText = currentPlan;
                const timestamp = new Date().toLocaleTimeString();

                switch (action) {
                    case 'SIMPLIFY':
                        refinedText = `[SIMPLIFIED at ${timestamp}]\n\n` + currentPlan.replace(/complex/g, 'simple').replace(/analyzing/g, 'looking at');
                        break;
                    case 'LOCALIZE':
                        refinedText = `[LOCALIZED at ${timestamp}]\n\n` + currentPlan + "\n\nLocal Examples: Use local market prices for math problems.";
                        break;
                    case 'EXAM_MODE':
                        refinedText = `[EXAM FOCUSED at ${timestamp}]\n\n` + currentPlan + "\n\nKey Exam Questions:\n1. Define the core concept.\n2. Explain the process in 3 steps.";
                        break;
                    case 'SHORTEN':
                        refinedText = `[SHORTENED at ${timestamp}]\n\n` + currentPlan.split('\n').slice(0, 10).join('\n') + "\n...[Lesson truncated for brevity]";
                        break;
                    default:
                        refinedText = currentPlan;
                }
                resolve({ success: true, data: { response: refinedText } });
            }, 1200); // 1.2s delay to show optimistic UI State
        });
    },

    // Lesson Planning (Lesson Architect)
    async prepareLesson({ subject, topic, grade, duration, language = 'English' }) {
        try {
            const formData = new FormData();
            formData.append('topic', topic);
            formData.append('subject', subject);
            formData.append('grade', grade);
            formData.append('duration', duration);
            formData.append('lesson_type', 'comprehensive');
            formData.append('language', language.toLowerCase());

            const response = await apiClient.post('/lesson/prepare', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return {
                success: true,
                data: response.data,
            };
        } catch (error) {
            console.error('Lesson preparation failed:', error);
            return {
                success: false,
                error: error.response?.data?.detail || 'Failed to prepare lesson',
            };
        }
    },

    // Assessment Generation (Exam Foundry)
    async generateAssessment({ topic, grade, questionType, count, difficulty, language = 'English' }) {
        try {
            const formData = new FormData();
            formData.append('topic', topic);
            formData.append('grade', grade);
            formData.append('question_type', questionType);
            formData.append('count', count);
            formData.append('difficulty', difficulty);
            formData.append('language', language.toLowerCase());

            const response = await apiClient.post('/assessment/generate', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return {
                success: true,
                data: response.data,
            };
        } catch (error) {
            console.error('Assessment generation failed:', error);
            return {
                success: false,
                error: error.response?.data?.detail || 'Failed to generate assessment',
            };
        }
    },

    // Multi-Grade Strategies (Tri-View)
    async getMultiGradeStrategies({ grades, subject, language = 'English' }) {
        try {
            const formData = new FormData();
            formData.append('grades', JSON.stringify(grades));
            formData.append('subject', subject);
            formData.append('language', language.toLowerCase());

            const response = await apiClient.post('/teacher/multi-grade-strategies', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return {
                success: true,
                data: response.data,
            };
        } catch (error) {
            console.error('Multi-grade strategies failed:', error);
            return {
                success: false,
                error: error.response?.data?.detail || 'Failed to get strategies',
            };
        }
    },

    // Translation
    async translateText({ text, targetLanguage, sourceLanguage = 'en' }) {
        try {
            const response = await apiClient.post('/api/translate-text', {
                text,
                target_language: targetLanguage,
                source_language: sourceLanguage,
            });

            return response.data.translated_text;
        } catch (error) {
            console.error('Translation failed:', error);
            return text; // Fallback to original text
        }
    },

    // Batch Translation
    async translateBatch({ texts, targetLanguage, sourceLanguage = 'en' }) {
        try {
            const response = await apiClient.post('/api/translate-batch', {
                texts,
                target_language: targetLanguage,
                source_language: sourceLanguage,
            });

            return response.data.translated_texts;
        } catch (error) {
            console.error('Batch translation failed:', error);
            return texts; // Fallback to original texts
        }
    },
};

export default api;
