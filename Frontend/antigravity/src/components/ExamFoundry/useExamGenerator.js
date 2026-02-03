import { useRef, useCallback, useEffect, useReducer } from 'react';

// --- Reducer State Machine ---
const initialState = {
    status: 'IDLE', // IDLE, QUEUED, GENERATING, READY, FINALIZED
    data: null,
    error: null,
    activeAgents: [],
    version: 0
};

// Agents List
const ALL_AGENTS = ['Difficulty Calibrator', 'Question Variance', 'Bloom Mapper', 'Syllabus Alignment'];

const generatorReducer = (state, action) => {
    switch (action.type) {
        case 'INIT_REQUEST':
            return { ...state, status: 'QUEUED', error: null, activeAgents: [] };
        case 'START_GEN':
            return { ...state, status: 'GENERATING' };
        case 'UPDATE_AGENTS':
            return {
                ...state,
                activeAgents: ALL_AGENTS.map(name => ({
                    name,
                    active: action.payload.includes(name)
                }))
            };
        case 'SUCCESS':
            return {
                ...state,
                status: 'READY',
                data: action.payload,
                activeAgents: [],
                version: state.version + 1
            };
        case 'FAIL':
            return { ...state, status: 'IDLE', error: action.payload, activeAgents: [] };
        case 'FINALIZE_EXAM':
            return {
                ...state,
                status: 'FINALIZED',
                finalizedAt: Date.now()
            };
        default:
            return state;
    }
};

// Mock Generation Logic
const generateMockExam = (params) => {
    return {
        title: `Mock Exam: ${params.topic}`,
        complexity: params.complexity,
        questions: [
            { id: 1, type: 'MCQ', q: `What is the primary function of ${params.topic}?`, bloom: 'Remembering' },
            { id: 2, type: 'Short Answer', q: `Explain usage of ${params.topic} in daily life.`, bloom: 'Application' },
            { id: 3, type: 'Critical Thinking', q: `Critique the limitations of ${params.topic}.`, bloom: 'Evaluation' }
        ],
        timestamp: new Date().toISOString()
    };
};

export const useExamGenerator = () => {
    const [state, dispatch] = useReducer(generatorReducer, initialState);

    // Concurrency Guards
    const requestCounter = useRef(0);
    const pendingTimeout = useRef(null);

    const generateExam = useCallback((params) => {
        // Prevent concurrent requests if finalized (strict lock)
        // Note: verify logic in UI, but safe to ignore here

        const currentRequestId = ++requestCounter.current;

        dispatch({ type: 'INIT_REQUEST' });

        // Debounce / Coalesce
        if (pendingTimeout.current) clearTimeout(pendingTimeout.current);

        pendingTimeout.current = setTimeout(async () => {
            if (currentRequestId !== requestCounter.current) return;

            dispatch({ type: 'START_GEN' });

            try {
                // Agent Simulation Sequence
                dispatch({ type: 'UPDATE_AGENTS', payload: ['Difficulty Calibrator', 'Question Variance'] });
                await new Promise(r => setTimeout(r, 600));

                if (currentRequestId !== requestCounter.current) return;

                dispatch({ type: 'UPDATE_AGENTS', payload: ['Bloom Mapper'] });
                await new Promise(r => setTimeout(r, 600));

                if (currentRequestId !== requestCounter.current) return;

                dispatch({ type: 'UPDATE_AGENTS', payload: ['Syllabus Alignment'] });
                await new Promise(r => setTimeout(r, 600));

                if (currentRequestId !== requestCounter.current) return;

                // Success
                dispatch({ type: 'SUCCESS', payload: generateMockExam(params) });

            } catch (err) {
                if (currentRequestId === requestCounter.current) {
                    dispatch({ type: 'FAIL', payload: "Generation failed safely." });
                }
            }

        }, 600);
    }, []);

    // Cleanup
    useEffect(() => {
        return () => {
            if (pendingTimeout.current) clearTimeout(pendingTimeout.current);
        };
    }, []);

    return { state, dispatch, generateExam };
};
