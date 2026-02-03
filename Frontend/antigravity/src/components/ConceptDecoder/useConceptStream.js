import { useState, useCallback } from 'react';

// Initial state for Concept Decoder agents
const INITIAL_AGENTS = [
    { name: 'Textbook RAG', active: false },
    { name: 'Analogy Synthesizer', active: false },
    { name: 'Translator', active: false },
    { name: 'Visual Prompt', active: false },
];

export const useConceptStream = (dispatch) => {
    const [activeAgents, setActiveAgents] = useState(INITIAL_AGENTS);

    // Helper to activate a specific agent (or multiple)
    const setAgentState = (name, isActive) => {
        setActiveAgents(prev => prev.map(a =>
            a.name === name ? { ...a, active: isActive } : a
        ));
    };

    // Helper to activate only specific agents and deactivate others
    const activateOnly = (names) => {
        setActiveAgents(prev => prev.map(a => ({
            ...a,
            active: names.includes(a.name)
        })));
    };

    const streamAnalogy = useCallback(async (concept) => {
        // Clear previous state first
        dispatch({ type: 'RESET' });
        dispatch({ type: 'SET_CONCEPT', payload: concept });

        // 1. Start: Textbook RAG (Fetching Definition)
        activateOnly(['Textbook RAG']);
        dispatch({ type: 'SET_LOADING', payload: true });

        // Simulate initial "RAG fetching" delay
        await new Promise(r => setTimeout(r, 1000));

        dispatch({
            type: 'SET_DEFINITION',
            payload: `Definition: ${concept} is a process used by plants and other organisms to convert light energy into chemical energy.`
        });

        // 2. Stream: Analogy Synthesizer (Streaming Q2)
        activateOnly(['Analogy Synthesizer']);
        dispatch({ type: 'SET_LOADING', payload: false });

        const chunks = [
            "Imagine a farmer (the plant) preparing a meal.",
            "Sunlight works like the wood for the farmer's stove, providing the energy needed to cook.",
            "Carbon Dioxide is like the raw ingredients (vegetables) brought from the air.",
            "Water is the soup base absorped from the soil.",
            "Over time, these combine to create Glucose (the meal) which feeds the farmer!"
        ];

        for (const chunk of chunks) {
            // Simulate token/chunk network latency
            await new Promise(r => setTimeout(r, 600));
            dispatch({
                type: 'APPEND_ANALOGY',
                payload: chunk
            });
        }

        // 3. Post-Stream: Translator & Visual Prompt (Parallel)
        activateOnly(['Translator', 'Visual Prompt']);

        // Small delay for "processing"
        await new Promise(r => setTimeout(r, 800));

        dispatch({
            type: 'SET_VERNACULAR',
            payload: "In Hindi: 'Prakash Sanshleshan' (प्रकाश संश्लेषण)"
        });

        dispatch({
            type: 'SET_VISUAL_PROMPT',
            payload: "A diagram showing a happy sun beaming connection rays onto a green leaf factory."
        });

        // 4. Complete: All Idle
        setTimeout(() => {
            activateOnly([]);
        }, 1000);

    }, [dispatch]);

    return { streamAnalogy, activeAgents };
};
