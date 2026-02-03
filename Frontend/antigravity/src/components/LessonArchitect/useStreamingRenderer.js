import { useState, useCallback } from 'react';

// Initial state for all agents
const INITIAL_AGENTS = [
    { name: 'Planner', active: false },
    { name: 'NCERT RAG', active: false },
    { name: 'Local Context', active: false },
    { name: 'Simplifier', active: false },
];

export const useStreamingRenderer = () => {
    const [chunks, setChunks] = useState([]);
    const [status, setStatus] = useState('idle');
    const [activeAgents, setActiveAgents] = useState(INITIAL_AGENTS);

    // Helper to activate a specific agent
    const activateAgent = (name) => {
        setActiveAgents(prev => prev.map(a => ({
            ...a,
            active: a.name === name
        })));
    };

    // Helper to reset all agents
    const resetAgents = () => {
        setActiveAgents(INITIAL_AGENTS.map(a => ({ ...a, active: false })));
    };

    const startStream = useCallback(async () => {
        setChunks([]);
        setStatus('streaming');
        // Step 1: Planner activates immediately
        activateAgent('Planner');

        try {
            const simulatedChunks = [
                "## Lesson Plan: The Water Cycle",
                "**Introduction (5 mins)**: Begin by asking students where rain comes from. Write their answers on the board.",
                "**Core Concept (15 mins)**: Explain evaporation using a damp cloth. Show how it dries up.",
                "**Activity (20 mins)**: Create a mini-water cycle in a bag. Tape ziplock bags with water to the window.",
                "**Assessment (10 mins)**: Have students draw and label the three stages: Evaporation, Condensation, Precipitation.",
                "**Homework**: Observation journal for rainfall this week."
            ];

            // Initial planning delay
            await new Promise(r => setTimeout(r, 1000));

            for (let i = 0; i < simulatedChunks.length; i++) {
                const chunk = simulatedChunks[i];

                // Dynamic Agent Switching Logic
                if (i === 1) activateAgent('NCERT RAG'); // Fetching intro/concept
                if (i === 3) activateAgent('Local Context'); // Contextualizing activity
                if (i === 5) activateAgent('Simplifier'); // Final polish

                await new Promise(r => setTimeout(r, 800));
                setChunks(prev => [...prev, chunk]);
            }

            setStatus('complete');
            resetAgents();

        } catch (err) {
            console.error("Stream failed", err);
            setStatus('error');
            resetAgents();
        }
    }, []);

    return { chunks, status, startStream, activeAgents };
};
