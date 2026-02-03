import { useReducer, useCallback } from 'react';

// Initial State
const INITIAL_STATE = {
    status: 'IDLE', // 'IDLE' | 'RUNNING' | 'COMPLETE' | 'ERROR'
    logs: [],
    confidence: 0,
    sources: [],
    startTime: null,
    endTime: null,
};

// Action Types
const ACTIONS = {
    START: 'START',
    ADD_LOG: 'ADD_LOG',
    UPDATE_CONFIDENCE: 'UPDATE_CONFIDENCE',
    ADD_SOURCE: 'ADD_SOURCE',
    FINISH: 'FINISH',
    ERROR: 'ERROR',
    RESET: 'RESET',
};

// Reducer (Pure State Transitions)
const agentStreamReducer = (state, action) => {
    switch (action.type) {
        case ACTIONS.START:
            return {
                ...INITIAL_STATE,
                status: 'RUNNING',
                startTime: Date.now(),
                logs: [{
                    id: `log-${Date.now()}-0`,
                    text: action.payload?.message || 'Agent stream started',
                    timestamp: Date.now(),
                    type: 'info',
                }],
            };

        case ACTIONS.ADD_LOG:
            return {
                ...state,
                logs: [
                    ...state.logs,
                    {
                        id: `log-${Date.now()}-${state.logs.length}`,
                        text: action.payload.text,
                        timestamp: Date.now(),
                        type: action.payload.type || 'info', // 'info' | 'success' | 'error' | 'warning'
                    },
                ],
            };

        case ACTIONS.UPDATE_CONFIDENCE:
            return {
                ...state,
                confidence: Math.min(100, Math.max(0, action.payload.score)),
            };

        case ACTIONS.ADD_SOURCE:
            return {
                ...state,
                sources: [
                    ...state.sources,
                    {
                        id: `source-${Date.now()}-${state.sources.length}`,
                        title: action.payload.title,
                        url: action.payload.url || null,
                        timestamp: Date.now(),
                    },
                ],
            };

        case ACTIONS.FINISH:
            return {
                ...state,
                status: 'COMPLETE',
                endTime: Date.now(),
                confidence: action.payload?.finalConfidence ?? state.confidence,
                logs: [
                    ...state.logs,
                    {
                        id: `log-${Date.now()}-${state.logs.length}`,
                        text: action.payload?.message || 'Agent stream completed',
                        timestamp: Date.now(),
                        type: 'success',
                    },
                ],
            };

        case ACTIONS.ERROR:
            return {
                ...state,
                status: 'ERROR',
                endTime: Date.now(),
                logs: [
                    ...state.logs,
                    {
                        id: `log-${Date.now()}-${state.logs.length}`,
                        text: action.payload?.message || 'Agent stream encountered an error',
                        timestamp: Date.now(),
                        type: 'error',
                    },
                ],
            };

        case ACTIONS.RESET:
            return INITIAL_STATE;

        default:
            return state;
    }
};

// Hook
export const useAgentStream = () => {
    const [state, dispatch] = useReducer(agentStreamReducer, INITIAL_STATE);

    // Action Creators (Memoized)
    const start = useCallback((message) => {
        dispatch({ type: ACTIONS.START, payload: { message } });
    }, []);

    const addLog = useCallback((text, type = 'info') => {
        dispatch({ type: ACTIONS.ADD_LOG, payload: { text, type } });
    }, []);

    const updateConfidence = useCallback((score) => {
        dispatch({ type: ACTIONS.UPDATE_CONFIDENCE, payload: { score } });
    }, []);

    const addSource = useCallback((title, url) => {
        dispatch({ type: ACTIONS.ADD_SOURCE, payload: { title, url } });
    }, []);

    const finish = useCallback((message, finalConfidence) => {
        dispatch({ type: ACTIONS.FINISH, payload: { message, finalConfidence } });
    }, []);

    const error = useCallback((message) => {
        dispatch({ type: ACTIONS.ERROR, payload: { message } });
    }, []);

    const reset = useCallback(() => {
        dispatch({ type: ACTIONS.RESET });
    }, []);

    return {
        // State
        status: state.status,
        logs: state.logs,
        confidence: state.confidence,
        sources: state.sources,
        startTime: state.startTime,
        endTime: state.endTime,
        duration: state.endTime && state.startTime ? state.endTime - state.startTime : null,

        // Actions
        start,
        addLog,
        updateConfidence,
        addSource,
        finish,
        error,
        reset,
    };
};

export default useAgentStream;
