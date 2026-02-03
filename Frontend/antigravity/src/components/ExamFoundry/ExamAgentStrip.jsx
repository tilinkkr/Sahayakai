import React from 'react';
import { Settings, Shuffle, Flower, CheckSquare } from 'lucide-react';

const ExamAgentStrip = ({ agents }) => {
    const getIcon = (name) => {
        switch (name) {
            case 'Difficulty Calibrator': return <Settings size={12} />;
            case 'Question Variance': return <Shuffle size={12} />;
            case 'Bloom Mapper': return <Flower size={12} />;
            case 'Syllabus Alignment': return <CheckSquare size={12} />;
            default: return <Settings size={12} />;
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
                    <span className={agent.active ? 'animate-spin-slow' : ''}>
                        {getIcon(agent.name)}
                    </span>
                    {agent.name}
                </div>
            ))}
        </div>
    );
};

export default ExamAgentStrip;
