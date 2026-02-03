import React from 'react';
import { useAgents } from '../context/AgentContext';
import { Activity, Circle, CheckCircle2, Clock } from 'lucide-react';

const AgentStatusPanel = ({ isCollapsed }) => {
    const { agents } = useAgents();

    // Helper to get status icon/color
    const getStatusVisuals = (status) => {
        switch (status) {
            case 'working':
                return { color: 'text-brand-400', icon: Activity, animate: 'animate-pulse' };
            case 'done':
                return { color: 'text-emerald-400', icon: CheckCircle2, animate: '' };
            case 'error':
                return { color: 'text-red-400', icon: Circle, animate: '' };
            default: // idle
                return { color: 'text-slate-600', icon: Circle, animate: '' };
        }
    };

    return (
        <div className={`mt-auto border-t border-slate-800 p-4 ${isCollapsed ? 'items-center flex flex-col' : ''}`}>
            {!isCollapsed && (
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                    Active Agents
                </h3>
            )}

            <div className="space-y-3">
                {Object.entries(agents).map(([key, agent]) => {
                    const { color, icon: Icon, animate } = getStatusVisuals(agent.status);

                    if (isCollapsed) {
                        // In collapsed mode, only show working agents to reduce noise, or a summary dot
                        if (agent.status === 'idle') return null;
                        return (
                            <div key={key} title={agent.label} className="relative">
                                <Icon size={16} className={`${color} ${animate}`} />
                            </div>
                        );
                    }

                    return (
                        <div key={key} className="flex items-center justify-between text-sm">
                            <div className="flex items-center text-slate-300">
                                <Icon size={14} className={`mr-2 ${color} ${animate}`} />
                                <span className={agent.status === 'working' ? 'font-medium text-white' : ''}>
                                    {agent.label}
                                </span>
                            </div>
                            {agent.status === 'working' && (
                                <span className="text-[10px] text-brand-400 font-mono">Running...</span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AgentStatusPanel;
