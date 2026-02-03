import React, { createContext, useContext, useState } from 'react';

const AgentContext = createContext();

export const AgentProvider = ({ children }) => {
    const [agents, setAgents] = useState({
        planner: { status: 'idle', label: 'Planner Agent' },
        search: { status: 'idle', label: 'Web Search' },
        rag_ncert: { status: 'idle', label: 'RAG (NCERT)' },
        rag_kts: { status: 'idle', label: 'RAG (KTS)' },
        image: { status: 'idle', label: 'Image Gen' },
        critic: { status: 'idle', label: 'Critic Agent' },
        offline: { status: 'idle', label: 'Offline Cache' },
    });

    const [networkStatus, setNetworkStatus] = useState('online'); // online, limited, offline

    const updateAgentStatus = (agentKey, status) => {
        setAgents(prev => ({
            ...prev,
            [agentKey]: { ...prev[agentKey], status }
        }));
    };

    const resetAgents = () => {
        const reset = {};
        Object.keys(agents).forEach(key => {
            reset[key] = { ...agents[key], status: 'idle' };
        });
        setAgents(reset);
    };

    const toggleNetwork = () => {
        setNetworkStatus(prev => prev === 'online' ? 'offline' : 'online');
    };

    return (
        <AgentContext.Provider value={{ agents, updateAgentStatus, resetAgents, networkStatus, toggleNetwork }}>
            {children}
        </AgentContext.Provider>
    );
};

export const useAgents = () => useContext(AgentContext);
