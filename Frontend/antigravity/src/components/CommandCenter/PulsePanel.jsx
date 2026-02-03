import React, { useState, useEffect } from 'react';
import { Sparkles, BrainCircuit, BookOpen, Clock } from 'lucide-react';

/**
 * Mock Data for Agent Suggestions
 */
const MOCK_SUGGESTIONS = [
    {
        id: 's1',
        type: 'optimization',
        title: 'Schedule Optimization',
        description: 'Grade 4 finished Math early. Suggest moving Recess forward by 10 mins?',
        timestamp: '2m ago',
        icon: Clock,
        isNew: false
    },
    {
        id: 's2',
        type: 'resource',
        title: 'Content Ready',
        description: 'NCERT diagrams for Grade 5 Science are cached and ready.',
        timestamp: '5m ago',
        icon: BookOpen,
        isNew: false
    }
];

const NEW_SUGGESTION = {
    id: 's3',
    type: 'insight',
    title: 'Agent Insight',
    description: '3 students in Grade 3 nicely completed the quiz. Recommend bonus activity.',
    timestamp: 'Just now',
    icon: Sparkles,
    isNew: true
};

/**
 * SuggestionCard Component
 * Displays individual agent insights.
 * Handles the "Electric Blue" pulse animation for new items.
 */
const SuggestionCard = ({ suggestion }) => {
    // Pulse Effect State: Only active if suggestion.isNew is true initially
    const [isPulsing, setIsPulsing] = useState(suggestion.isNew);

    useEffect(() => {
        if (suggestion.isNew) {
            // Stop pulsing after 5 seconds to avoid distraction
            const timer = setTimeout(() => setIsPulsing(false), 5000);
            return () => clearTimeout(timer);
        }
    }, [suggestion.isNew]);

    const Icon = suggestion.icon;

    return (
        <div
            className={`
                mb-4 p-4 rounded-xl border transition-all duration-700 ease-out
                ${isPulsing
                    ? 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)] bg-blue-50/10 scale-[1.02]'
                    : 'border-slate-200 bg-white shadow-sm hover:border-slate-300'
                }
            `}
        >
            <div className="flex items-start gap-3">
                <div className={`mt-0.5 p-1.5 rounded-md ${isPulsing ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                    <Icon size={16} />
                </div>
                <div>
                    <h4 className={`text-sm font-bold ${isPulsing ? 'text-blue-900' : 'text-slate-800'}`}>
                        {suggestion.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {suggestion.description}
                    </p>
                    <span className="text-[10px] text-slate-400 mt-2 block font-medium uppercase tracking-wide">
                        {suggestion.timestamp}
                    </span>
                </div>
            </div>
        </div>
    );
};

/**
 * PulsePanel Component
 * Main container for Sahayak Intelligence stream.
 */
const PulsePanel = () => {
    const [suggestions, setSuggestions] = useState(MOCK_SUGGESTIONS);

    // Simulate a new agent suggestion arriving after 2 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            setSuggestions(prev => [NEW_SUGGESTION, ...prev]);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="h-full flex flex-col bg-slate-50 overflow-hidden font-sans">
            {/* Panel Header */}
            <div className="p-4 border-b border-black bg-white flex items-center justify-between shadow-sm z-10">
                <div className="flex items-center gap-2 text-slate-700">
                    <BrainCircuit size={18} className="text-blue-600" />
                    <h3 className="font-bold text-sm tracking-wide uppercase">
                        Sahayak Pulse
                    </h3>
                </div>
                {/* Live Indicator */}
                <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500"></span>
                </span>
            </div>

            {/* Suggestions Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {/* Intro/Empty State contextual hint */}
                <p className="text-[10px] text-center text-slate-400 uppercase tracking-widest mb-4">
                    Live Agent Stream
                </p>

                {suggestions.map((suggestion) => (
                    <SuggestionCard key={suggestion.id} suggestion={suggestion} />
                ))}
            </div>
        </div>
    );
};

export default PulsePanel;
