import React from 'react';
import { BookOpen, BrainCircuit, Languages, Image as ImageIcon } from 'lucide-react';

const AgentStatusStrip = ({ agents }) => {
    const getIcon = (name) => {
        switch (name) {
            case 'Textbook RAG': return <BookOpen size={12} />;
            case 'Analogy Synthesizer': return <BrainCircuit size={12} />;
            case 'Translator': return <Languages size={12} />;
            case 'Visual Prompt': return <ImageIcon size={12} />;
            default: return <BrainCircuit size={12} />;
        }
    };

    return (
        <div className="flex gap-2 mb-4 flex-wrap">
            {agents.map((agent) => (
                <div
                    key={agent.name}
                    className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono transition-all duration-300 border
            ${agent.active
                            ? 'border-blue-400 bg-blue-50 text-blue-700 shadow-sm scale-105'
                            : 'border-slate-200 text-slate-400 bg-white'
                        }
          `}
                >
                    <span className={agent.active ? 'animate-pulse' : ''}>
                        {getIcon(agent.name)}
                    </span>
                    {agent.name}
                    {agent.active && (
                        <span className="flex h-1.5 w-1.5 relative ml-1">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
};

export default AgentStatusStrip;
